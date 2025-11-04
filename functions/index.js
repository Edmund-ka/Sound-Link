require('dotenv').config();
const functions = require('firebase-functions');
const admin = require('firebase-admin');
const axios = require('axios');

admin.initializeApp();
const db = admin.firestore();

// Helper: exchange code for token
async function exchangeCodeForTokens({ code, clientId, clientSecret, redirectUri, codeVerifier }) {
  const params = new URLSearchParams();
  params.append('grant_type', 'authorization_code');
  params.append('code', code);
  params.append('redirect_uri', redirectUri);
  params.append('client_id', clientId);
  params.append('client_secret', clientSecret);
  
  // Add code_verifier if provided (for PKCE flow)
  if (codeVerifier) {
    params.append('code_verifier', codeVerifier);
  }

  const resp = await axios.post('https://accounts.spotify.com/api/token', params, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  });
  return resp.data;
}

// Helper: refresh token
async function refreshAccessToken({ refreshToken, clientId, clientSecret }) {
  const params = new URLSearchParams();
  params.append('grant_type', 'refresh_token');
  params.append('refresh_token', refreshToken);
  params.append('client_id', clientId);
  params.append('client_secret', clientSecret);
  const resp = await axios.post('https://accounts.spotify.com/api/token', params, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  });
  return resp.data;
}

// Helper: Spotify API GET
async function spotifyGet(url, accessToken) {
  const resp = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  return resp.data;
}

// HTTPS endpoint: POST /exchangeAndSetup
exports.exchangeAndSetup = functions.https.onRequest(async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).send('Method Not Allowed');
  }

  try {
    const { uid, code, redirectUri, codeVerifier } = req.body || {};
    if (!uid || !code || !redirectUri) {
      return res.status(400).json({ error: 'Missing uid, code, or redirectUri' });
    }

    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return res.status(500).json({ error: 'Spotify environment not configured' });
    }

    // Exchange code for tokens (with code_verifier for PKCE if provided)
    const tokenData = await exchangeCodeForTokens({ code, clientId, clientSecret, redirectUri, codeVerifier });
    const accessToken = tokenData.access_token;
    const refreshToken = tokenData.refresh_token;
    const expiresIn = tokenData.expires_in;
    const scope = tokenData.scope || '';
    const expiresAt = Date.now() + (expiresIn * 1000);

    // Fetch minimal profile + preview data
    const me = await spotifyGet('https://api.spotify.com/v1/me', accessToken);

    // Optional preview fetches (short_term, small limits)
    let topArtists = [];
    let topTracks = [];
    let spotifyGenres = [];
    
    try {
      const topArtistsResp = await spotifyGet('https://api.spotify.com/v1/me/top/artists?limit=10&time_range=short_term', accessToken);
      topArtists = (topArtistsResp.items || []).map(a => ({
        id: a.id,
        name: a.name,
        images: a.images,
        genres: a.genres,
        popularity: a.popularity,
        externalUrls: a.external_urls,
      }));
      
      // Extract genres from top artists
      const genreSet = new Set();
      topArtists.forEach(artist => {
        if (artist.genres && Array.isArray(artist.genres)) {
          artist.genres.forEach(genre => genreSet.add(genre));
        }
      });
      spotifyGenres = Array.from(genreSet);
    } catch (_) {}
    
    try {
      const topTracksResp = await spotifyGet('https://api.spotify.com/v1/me/top/tracks?limit=10&time_range=short_term', accessToken);
      topTracks = (topTracksResp.items || []).map(t => ({
        id: t.id,
        name: t.name,
        artistIds: (t.artists || []).map(ar => ar.id),
        artistNames: (t.artists || []).map(ar => ar.name),
        popularity: t.popularity,
        album: t.album ? { id: t.album.id, name: t.album.name, images: t.album.images } : null,
        previewUrl: t.preview_url,
        externalUrls: t.external_urls,
      }));
    } catch (_) {}

    // Firestore writes
    const userRef = db.collection('users').doc(uid);
    const tokenRef = db.collection('serviceUsers').doc(uid).collection('secrets').doc('tokens');

    await db.runTransaction(async (tx) => {
      tx.set(userRef, {
        linked: {
          spotify: {
            connected: true,
            spotifyUserId: me.id,
            scopes: scope.split(' ').filter(Boolean),
            connectedAt: admin.firestore.FieldValue.serverTimestamp(),
            expiresAt: new Date(expiresAt),
          },
        },
        spotify: {
          spotifyUserId: me.id,
          displayName: me.display_name || null,
          imageUrl: (me.images && me.images[0] && me.images[0].url) || null,
          country: me.country || null,
          email: me.email || null,
          product: me.product || null,
          followersTotal: me.followers ? me.followers.total : null,
        },
        spotifyGenres: spotifyGenres,
        homeSnapshot: {
          topArtists,
          topTracks,
        },
        status: {
          syncState: 'running',
          firstSyncStartedAt: admin.firestore.FieldValue.serverTimestamp(),
          lastSyncAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });

      tx.set(tokenRef, {
        accessToken,
        refreshToken,
        scope,
        expiresAt,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('exchangeAndSetup error', err?.response?.data || err);
    return res.status(500).json({ error: 'Internal error' });
  }
});

// Optional: small endpoint to refresh tokens (for background jobs)
exports.refreshSpotifyToken = functions.https.onRequest(async (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
  try {
    const { uid } = req.body || {};
    if (!uid) return res.status(400).json({ error: 'Missing uid' });

    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
    if (!clientId || !clientSecret) return res.status(500).json({ error: 'Spotify not configured' });

    const tokenRef = db.collection('serviceUsers').doc(uid).collection('secrets').doc('tokens');
    const snap = await tokenRef.get();
    if (!snap.exists) return res.status(404).json({ error: 'Tokens not found' });
    const { refreshToken } = snap.data();
    if (!refreshToken) return res.status(400).json({ error: 'No refresh token' });

    const refreshed = await refreshAccessToken({ refreshToken, clientId, clientSecret });
    const accessToken = refreshed.access_token;
    const expiresIn = refreshed.expires_in;
    const newExpiresAt = Date.now() + (expiresIn * 1000);
    await tokenRef.set({ accessToken, expiresAt: newExpiresAt, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    return res.json({ ok: true });
  } catch (err) {
    console.error('refreshSpotifyToken error', err?.response?.data || err);
    return res.status(500).json({ error: 'Internal error' });
  }
});


