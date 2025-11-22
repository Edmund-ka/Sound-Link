const functions = require('firebase-functions');
const admin = require('firebase-admin');
const axios = require('axios');

let db;

// Use onInit to defer initialization and avoid deployment timeouts
exports.onInit = functions.https.onRequest(() => {
  // This runs only when deployed, not during deployment
  if (!admin.apps.length) {
    admin.initializeApp();
  }
  db = admin.firestore();
});

// Initialize for actual function execution
function ensureInitialized() {
  if (!db) {
    if (!admin.apps.length) {
      admin.initializeApp();
    }
    db = admin.firestore();
  }
  return db;
}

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
exports.exchangeAndSetup = functions
  .runWith({
    secrets: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET']
  })
  .https.onRequest(async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).send('Method Not Allowed');
  }

  try {
    const { uid, code, redirectUri, codeVerifier } = req.body || {};
    if (!uid || !code || !redirectUri) {
      return res.status(400).json({ error: 'Missing uid, code, or redirectUri' });
    }

    // Try secrets first (process.env), then fall back to functions.config()
    const clientId = process.env.SPOTIFY_CLIENT_ID || functions.config().spotify?.client_id;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET || functions.config().spotify?.client_secret;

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

    // Fetch music data with fallback time ranges
    let topArtists = [];
    let topTracks = [];
    let spotifyGenres = [];
    
    // Try multiple time ranges to ensure we get data (short_term, medium_term, long_term)
    const timeRanges = ['short_term', 'medium_term', 'long_term'];
    
    // Fetch top artists with fallback
    for (const timeRange of timeRanges) {
      if (topArtists.length === 0) {
        try {
          console.log(`Fetching top artists with time_range=${timeRange}`);
          const topArtistsResp = await spotifyGet(`https://api.spotify.com/v1/me/top/artists?limit=20&time_range=${timeRange}`, accessToken);
          if (topArtistsResp.items && topArtistsResp.items.length > 0) {
            topArtists = topArtistsResp.items.map(a => ({
              id: a.id,
              name: a.name,
              images: a.images,
              genres: a.genres,
              popularity: a.popularity,
              externalUrls: a.external_urls,
            }));
            console.log(`Successfully fetched ${topArtists.length} artists with ${timeRange}`);
            
            // Extract genres from top artists
            const genreSet = new Set();
            topArtists.forEach(artist => {
              if (artist.genres && Array.isArray(artist.genres)) {
                artist.genres.forEach(genre => genreSet.add(genre));
              }
            });
            spotifyGenres = Array.from(genreSet);
            break;
          }
        } catch (err) {
          console.warn(`Failed to fetch artists with ${timeRange}:`, err.message);
        }
      }
    }
    
    // Fetch top tracks with fallback
    for (const timeRange of timeRanges) {
      if (topTracks.length === 0) {
        try {
          console.log(`Fetching top tracks with time_range=${timeRange}`);
          const topTracksResp = await spotifyGet(`https://api.spotify.com/v1/me/top/tracks?limit=20&time_range=${timeRange}`, accessToken);
          if (topTracksResp.items && topTracksResp.items.length > 0) {
            topTracks = topTracksResp.items.map(t => ({
              id: t.id,
              name: t.name,
              artistIds: (t.artists || []).map(ar => ar.id),
              artistNames: (t.artists || []).map(ar => ar.name),
              popularity: t.popularity,
              album: t.album ? { id: t.album.id, name: t.album.name, images: t.album.images } : null,
              previewUrl: t.preview_url,
              externalUrls: t.external_urls,
            }));
            console.log(`Successfully fetched ${topTracks.length} tracks with ${timeRange}`);
            break;
          }
        } catch (err) {
          console.warn(`Failed to fetch tracks with ${timeRange}:`, err.message);
        }
      }
    }
    
    // Log final results
    console.log(`Final data: ${topArtists.length} artists, ${topTracks.length} tracks, ${spotifyGenres.length} genres`);

    // Fetch Recently Played Tracks
    let recentlyPlayed = [];
    try {
      console.log('Fetching recently played tracks...');
      const recentlyPlayedResp = await spotifyGet('https://api.spotify.com/v1/me/player/recently-played?limit=50', accessToken);
      if (recentlyPlayedResp.items && recentlyPlayedResp.items.length > 0) {
        recentlyPlayed = recentlyPlayedResp.items.slice(0, 10).map(item => ({
          playedAt: item.played_at,
          track: {
            id: item.track.id,
            name: item.track.name,
            artistIds: (item.track.artists || []).map(ar => ar.id),
            artistNames: (item.track.artists || []).map(ar => ar.name),
            album: item.track.album ? { 
              id: item.track.album.id, 
              name: item.track.album.name, 
              images: item.track.album.images 
            } : null,
            previewUrl: item.track.preview_url,
            externalUrls: item.track.external_urls,
          }
        }));
        console.log(`Successfully fetched ${recentlyPlayed.length} recently played tracks`);
      }
    } catch (err) {
      console.warn('Failed to fetch recently played tracks:', err.message);
    }

    // Fetch Saved Tracks (Liked Songs)
    let savedTracks = [];
    try {
      console.log('Fetching saved tracks...');
      const savedTracksResp = await spotifyGet('https://api.spotify.com/v1/me/tracks?limit=50', accessToken);
      if (savedTracksResp.items && savedTracksResp.items.length > 0) {
        savedTracks = savedTracksResp.items.slice(0, 10).map(item => ({
          addedAt: item.added_at,
          track: {
            id: item.track.id,
            name: item.track.name,
            artistIds: (item.track.artists || []).map(ar => ar.id),
            artistNames: (item.track.artists || []).map(ar => ar.name),
            popularity: item.track.popularity,
            album: item.track.album ? { 
              id: item.track.album.id, 
              name: item.track.album.name, 
              images: item.track.album.images 
            } : null,
            previewUrl: item.track.preview_url,
            externalUrls: item.track.external_urls,
          }
        }));
        console.log(`Successfully fetched ${savedTracks.length} saved tracks`);
      }
    } catch (err) {
      console.warn('Failed to fetch saved tracks:', err.message);
    }

    // Fetch User Playlists
    let playlists = [];
    try {
      console.log('Fetching user playlists...');
      const playlistsResp = await spotifyGet('https://api.spotify.com/v1/me/playlists?limit=50', accessToken);
      if (playlistsResp.items && playlistsResp.items.length > 0) {
        playlists = playlistsResp.items.slice(0, 10).map(playlist => ({
          id: playlist.id,
          name: playlist.name,
          description: playlist.description,
          images: playlist.images,
          tracksTotal: playlist.tracks?.total || 0,
          owner: playlist.owner ? { id: playlist.owner.id, displayName: playlist.owner.display_name } : null,
          public: playlist.public,
          collaborative: playlist.collaborative,
          externalUrls: playlist.external_urls,
        }));
        console.log(`Successfully fetched ${playlists.length} playlists`);
      }
    } catch (err) {
      console.warn('Failed to fetch playlists:', err.message);
    }

    // Fetch Currently Playing
    let currentlyPlaying = null;
    try {
      console.log('Fetching currently playing...');
      const currentlyPlayingResp = await spotifyGet('https://api.spotify.com/v1/me/player/currently-playing', accessToken);
      if (currentlyPlayingResp && currentlyPlayingResp.item) {
        currentlyPlaying = {
          isPlaying: currentlyPlayingResp.is_playing,
          timestamp: currentlyPlayingResp.timestamp,
          progressMs: currentlyPlayingResp.progress_ms,
          track: {
            id: currentlyPlayingResp.item.id,
            name: currentlyPlayingResp.item.name,
            artistIds: (currentlyPlayingResp.item.artists || []).map(ar => ar.id),
            artistNames: (currentlyPlayingResp.item.artists || []).map(ar => ar.name),
            album: currentlyPlayingResp.item.album ? { 
              id: currentlyPlayingResp.item.album.id, 
              name: currentlyPlayingResp.item.album.name, 
              images: currentlyPlayingResp.item.album.images 
            } : null,
            durationMs: currentlyPlayingResp.item.duration_ms,
            previewUrl: currentlyPlayingResp.item.preview_url,
            externalUrls: currentlyPlayingResp.item.external_urls,
          }
        };
        console.log('Successfully fetched currently playing track');
      }
    } catch (err) {
      console.warn('Failed to fetch currently playing:', err.message);
    }

    // Fetch Followed Artists
    let followedArtists = [];
    try {
      console.log('Fetching followed artists...');
      const followedResp = await spotifyGet('https://api.spotify.com/v1/me/following?type=artist&limit=50', accessToken);
      if (followedResp.artists && followedResp.artists.items && followedResp.artists.items.length > 0) {
        followedArtists = followedResp.artists.items.slice(0, 10).map(artist => ({
          id: artist.id,
          name: artist.name,
          images: artist.images,
          genres: artist.genres,
          popularity: artist.popularity,
          followersTotal: artist.followers?.total || 0,
          externalUrls: artist.external_urls,
        }));
        console.log(`Successfully fetched ${followedArtists.length} followed artists`);
      }
    } catch (err) {
      console.warn('Failed to fetch followed artists:', err.message);
    }

    // Fetch Saved Albums
    let savedAlbums = [];
    try {
      console.log('Fetching saved albums...');
      const savedAlbumsResp = await spotifyGet('https://api.spotify.com/v1/me/albums?limit=50', accessToken);
      if (savedAlbumsResp.items && savedAlbumsResp.items.length > 0) {
        savedAlbums = savedAlbumsResp.items.slice(0, 10).map(item => ({
          addedAt: item.added_at,
          album: {
            id: item.album.id,
            name: item.album.name,
            images: item.album.images,
            artistIds: (item.album.artists || []).map(ar => ar.id),
            artistNames: (item.album.artists || []).map(ar => ar.name),
            releaseDate: item.album.release_date,
            totalTracks: item.album.total_tracks,
            externalUrls: item.album.external_urls,
          }
        }));
        console.log(`Successfully fetched ${savedAlbums.length} saved albums`);
      }
    } catch (err) {
      console.warn('Failed to fetch saved albums:', err.message);
    }

    // Fetch Recommendations based on top artists and tracks
    let recommendations = [];
    try {
      console.log('Fetching recommendations...');
      // Use up to 5 seed tracks and artists
      const seedArtists = topArtists.slice(0, 2).map(a => a.id).join(',');
      const seedTracks = topTracks.slice(0, 3).map(t => t.id).join(',');
      
      if (seedArtists || seedTracks) {
        const params = new URLSearchParams();
        if (seedArtists) params.append('seed_artists', seedArtists);
        if (seedTracks) params.append('seed_tracks', seedTracks);
        params.append('limit', '20');
        
        const recommendationsResp = await spotifyGet(
          `https://api.spotify.com/v1/recommendations?${params.toString()}`,
          accessToken
        );
        
        if (recommendationsResp.tracks && recommendationsResp.tracks.length > 0) {
          recommendations = recommendationsResp.tracks.slice(0, 10).map(track => ({
            id: track.id,
            name: track.name,
            artistIds: (track.artists || []).map(ar => ar.id),
            artistNames: (track.artists || []).map(ar => ar.name),
            popularity: track.popularity,
            album: track.album ? { 
              id: track.album.id, 
              name: track.album.name, 
              images: track.album.images 
            } : null,
            previewUrl: track.preview_url,
            externalUrls: track.external_urls,
          }));
          console.log(`Successfully fetched ${recommendations.length} recommendations`);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch recommendations:', err.message);
    }

    // Log all fetched data
    console.log(`Fetched all data: ${topArtists.length} top artists, ${topTracks.length} top tracks, ${recentlyPlayed.length} recently played, ${savedTracks.length} saved tracks, ${playlists.length} playlists, ${followedArtists.length} followed artists, ${savedAlbums.length} saved albums, ${recommendations.length} recommendations`);

    // Firestore writes
    const firestore = ensureInitialized();
    const userRef = firestore.collection('users').doc(uid);
    const tokenRef = firestore.collection('serviceUsers').doc(uid).collection('secrets').doc('tokens');

    await firestore.runTransaction(async (tx) => {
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
          recentlyPlayed,
          savedTracks,
          playlists,
          currentlyPlaying,
          followedArtists,
          savedAlbums,
          recommendations,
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
exports.refreshSpotifyToken = functions
  .runWith({
    secrets: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET']
  })
  .https.onRequest(async (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
  try {
    const { uid } = req.body || {};
    if (!uid) return res.status(400).json({ error: 'Missing uid' });

    // Try secrets first (process.env), then fall back to functions.config()
    const clientId = process.env.SPOTIFY_CLIENT_ID || functions.config().spotify?.client_id;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET || functions.config().spotify?.client_secret;
    if (!clientId || !clientSecret) return res.status(500).json({ error: 'Spotify not configured' });

    const firestore = ensureInitialized();
    const tokenRef = firestore.collection('serviceUsers').doc(uid).collection('secrets').doc('tokens');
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

// Helper: Get valid access token for user
async function getValidAccessToken(uid) {
  const firestore = ensureInitialized();
  const tokenRef = firestore.collection('serviceUsers').doc(uid).collection('secrets').doc('tokens');
  const snap = await tokenRef.get();
  
  if (!snap.exists) {
    throw new Error('Tokens not found');
  }
  
  const { accessToken, refreshToken, expiresAt } = snap.data();
  
  // Check if token is expired or about to expire (within 5 minutes)
  if (!expiresAt || Date.now() >= (expiresAt - 5 * 60 * 1000)) {
    // Refresh token
    const clientId = process.env.SPOTIFY_CLIENT_ID || functions.config().spotify?.client_id;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET || functions.config().spotify?.client_secret;
    
    if (!refreshToken || !clientId || !clientSecret) {
      throw new Error('Cannot refresh token');
    }
    
    const refreshed = await refreshAccessToken({ refreshToken, clientId, clientSecret });
    const newAccessToken = refreshed.access_token;
    const newExpiresIn = refreshed.expires_in;
    const newExpiresAt = Date.now() + (newExpiresIn * 1000);
    
    await tokenRef.set({
      accessToken: newAccessToken,
      expiresAt: newExpiresAt,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    
    return newAccessToken;
  }
  
  return accessToken;
}

// Fetch Spotify Artist by ID
exports.fetchSpotifyArtist = functions
  .runWith({
    secrets: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET']
  })
  .https.onRequest(async (req, res) => {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
    
    try {
      const { uid, artistId } = req.body || {};
      if (!uid || !artistId) return res.status(400).json({ error: 'Missing uid or artistId' });
      
      const accessToken = await getValidAccessToken(uid);
      const artistData = await spotifyGet(`https://api.spotify.com/v1/artists/${artistId}`, accessToken);
      
      // Fetch top tracks for the artist
      let topTracks = [];
      try {
        const tracksData = await spotifyGet(
          `https://api.spotify.com/v1/artists/${artistId}/top-tracks?market=US`,
          accessToken
        );
        topTracks = tracksData.tracks.slice(0, 10).map(track => ({
          id: track.id,
          name: track.name,
          artistIds: track.artists.map(a => a.id),
          artistNames: track.artists.map(a => a.name),
          album: track.album ? {
            id: track.album.id,
            name: track.album.name,
            images: track.album.images,
          } : null,
          previewUrl: track.preview_url,
          externalUrls: track.external_urls,
        }));
      } catch (err) {
        console.warn('Failed to fetch artist top tracks:', err.message);
      }
      
      // Fetch albums for the artist
      let albums = [];
      try {
        const albumsData = await spotifyGet(
          `https://api.spotify.com/v1/artists/${artistId}/albums?market=US&limit=10&include_groups=album,single`,
          accessToken
        );
        albums = albumsData.items.map(album => ({
          id: album.id,
          name: album.name,
          images: album.images,
          releaseDate: album.release_date,
          totalTracks: album.total_tracks,
          artistIds: album.artists.map(a => a.id),
          artistNames: album.artists.map(a => a.name),
          externalUrls: album.external_urls,
        }));
      } catch (err) {
        console.warn('Failed to fetch artist albums:', err.message);
      }
      
      return res.json({
        id: artistData.id,
        name: artistData.name,
        images: artistData.images,
        genres: artistData.genres,
        popularity: artistData.popularity,
        followers: artistData.followers?.total || 0,
        externalUrls: artistData.external_urls,
        topTracks,
        albums,
      });
    } catch (err) {
      console.error('fetchSpotifyArtist error', err?.response?.data || err);
      return res.status(500).json({ error: 'Internal error' });
    }
  });

// Fetch Spotify Track by ID
exports.fetchSpotifyTrack = functions
  .runWith({
    secrets: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET']
  })
  .https.onRequest(async (req, res) => {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
    
    try {
      const { uid, trackId } = req.body || {};
      if (!uid || !trackId) return res.status(400).json({ error: 'Missing uid or trackId' });
      
      const accessToken = await getValidAccessToken(uid);
      const trackData = await spotifyGet(`https://api.spotify.com/v1/tracks/${trackId}`, accessToken);
      
      // Fetch album tracks if this is part of an album
      let albumTracks = [];
      if (trackData.album && trackData.album.album_type === 'album') {
        try {
          const albumData = await spotifyGet(
            `https://api.spotify.com/v1/albums/${trackData.album.id}/tracks?limit=50`,
            accessToken
          );
          albumTracks = albumData.items.map(item => ({
            id: item.id,
            name: item.name,
            artistNames: item.artists.map(a => a.name),
            durationMs: item.duration_ms,
            trackNumber: item.track_number,
            previewUrl: null, // Will be filled when fetching full track data
          }));
          
          // Fetch full track data for preview URLs
          if (albumTracks.length > 0) {
            const trackIds = albumTracks.map(t => t.id).join(',');
            const fullTracksData = await spotifyGet(
              `https://api.spotify.com/v1/tracks?ids=${trackIds}`,
              accessToken
            );
            fullTracksData.tracks.forEach((fullTrack, index) => {
              if (albumTracks[index]) {
                albumTracks[index].previewUrl = fullTrack.preview_url;
              }
            });
          }
        } catch (err) {
          console.warn('Failed to fetch album tracks:', err.message);
        }
      }
      
      return res.json({
        id: trackData.id,
        name: trackData.name,
        artistIds: trackData.artists.map(a => a.id),
        artistNames: trackData.artists.map(a => a.name),
        album: trackData.album ? {
          id: trackData.album.id,
          name: trackData.album.name,
          images: trackData.album.images,
          releaseDate: trackData.album.release_date,
          totalTracks: trackData.album.total_tracks,
          albumType: trackData.album.album_type,
        } : null,
        durationMs: trackData.duration_ms,
        popularity: trackData.popularity,
        previewUrl: trackData.preview_url,
        externalUrls: trackData.external_urls,
        isSingle: !trackData.album || trackData.album.album_type === 'single',
        albumTracks: albumTracks.length > 0 ? albumTracks : null,
      });
    } catch (err) {
      console.error('fetchSpotifyTrack error', err?.response?.data || err);
      return res.status(500).json({ error: 'Internal error' });
    }
  });

// Fetch Spotify Playlist by ID
exports.fetchSpotifyPlaylist = functions
  .runWith({
    secrets: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET']
  })
  .https.onRequest(async (req, res) => {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
    
    try {
      const { uid, playlistId } = req.body || {};
      if (!uid || !playlistId) return res.status(400).json({ error: 'Missing uid or playlistId' });
      
      const accessToken = await getValidAccessToken(uid);
      const playlistData = await spotifyGet(`https://api.spotify.com/v1/playlists/${playlistId}`, accessToken);
      
      // Fetch all tracks (handle pagination)
      let allTracks = [];
      let nextUrl = playlistData.tracks.next;
      
      // Add initial tracks
      if (playlistData.tracks.items) {
        allTracks = playlistData.tracks.items.map(item => ({
          id: item.track?.id,
          name: item.track?.name,
          artistIds: item.track?.artists?.map(a => a.id) || [],
          artistNames: item.track?.artists?.map(a => a.name) || [],
          album: item.track?.album ? {
            id: item.track.album.id,
            name: item.track.album.name,
            images: item.track.album.images,
          } : null,
          previewUrl: item.track?.preview_url || null,
          externalUrls: item.track?.external_urls || {},
        })).filter(track => track.id); // Filter out null tracks
      }
      
      // Fetch remaining tracks (limit to first 100)
      let fetchCount = 0;
      while (nextUrl && allTracks.length < 100 && fetchCount < 5) {
        try {
          const nextData = await spotifyGet(nextUrl, accessToken);
          if (nextData.items) {
            const newTracks = nextData.items.map(item => ({
              id: item.track?.id,
              name: item.track?.name,
              artistIds: item.track?.artists?.map(a => a.id) || [],
              artistNames: item.track?.artists?.map(a => a.name) || [],
              album: item.track?.album ? {
                id: item.track.album.id,
                name: item.track.album.name,
                images: item.track.album.images,
              } : null,
              previewUrl: item.track?.preview_url || null,
              externalUrls: item.track?.external_urls || {},
            })).filter(track => track.id);
            allTracks = allTracks.concat(newTracks);
          }
          nextUrl = nextData.next;
          fetchCount++;
        } catch (err) {
          console.warn('Failed to fetch additional playlist tracks:', err.message);
          break;
        }
      }
      
      return res.json({
        id: playlistData.id,
        name: playlistData.name,
        description: playlistData.description,
        images: playlistData.images,
        owner: playlistData.owner ? {
          id: playlistData.owner.id,
          displayName: playlistData.owner.display_name,
        } : null,
        tracksTotal: playlistData.tracks.total,
        public: playlistData.public,
        collaborative: playlistData.collaborative,
        externalUrls: playlistData.external_urls,
        tracks: allTracks,
      });
    } catch (err) {
      console.error('fetchSpotifyPlaylist error', err?.response?.data || err);
      return res.status(500).json({ error: 'Internal error' });
    }
  });

// Fetch Spotify Album by ID
exports.fetchSpotifyAlbum = functions
  .runWith({
    secrets: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET']
  })
  .https.onRequest(async (req, res) => {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
    
    try {
      const { uid, albumId } = req.body || {};
      if (!uid || !albumId) return res.status(400).json({ error: 'Missing uid or albumId' });
      
      const accessToken = await getValidAccessToken(uid);
      const albumData = await spotifyGet(`https://api.spotify.com/v1/albums/${albumId}`, accessToken);
      
      // Fetch all tracks (handle pagination)
      let allTracks = [];
      let nextUrl = albumData.tracks.next;
      
      // Add initial tracks
      if (albumData.tracks.items) {
        allTracks = albumData.tracks.items.map(item => ({
          id: item.id,
          name: item.name,
          artistIds: item.artists.map(a => a.id),
          artistNames: item.artists.map(a => a.name),
          durationMs: item.duration_ms,
          trackNumber: item.track_number,
          previewUrl: null,
        }));
      }
      
      // Fetch remaining tracks and get preview URLs
      while (nextUrl) {
        try {
          const nextData = await spotifyGet(nextUrl, accessToken);
          if (nextData.items) {
            const newTracks = nextData.items.map(item => ({
              id: item.id,
              name: item.name,
              artistIds: item.artists.map(a => a.id),
              artistNames: item.artists.map(a => a.name),
              durationMs: item.duration_ms,
              trackNumber: item.track_number,
              previewUrl: null,
            }));
            allTracks = allTracks.concat(newTracks);
          }
          nextUrl = nextData.next;
        } catch (err) {
          console.warn('Failed to fetch additional album tracks:', err.message);
          break;
        }
      }
      
      // Fetch preview URLs for tracks
      if (allTracks.length > 0) {
        const trackIds = allTracks.map(t => t.id).join(',');
        try {
          const fullTracksData = await spotifyGet(
            `https://api.spotify.com/v1/tracks?ids=${trackIds}`,
            accessToken
          );
          fullTracksData.tracks.forEach((fullTrack, index) => {
            if (allTracks[index]) {
              allTracks[index].previewUrl = fullTrack.preview_url;
            }
          });
        } catch (err) {
          console.warn('Failed to fetch track preview URLs:', err.message);
        }
      }
      
      return res.json({
        id: albumData.id,
        name: albumData.name,
        images: albumData.images,
        artists: albumData.artists.map(a => ({
          id: a.id,
          name: a.name,
        })),
        releaseDate: albumData.release_date,
        totalTracks: albumData.total_tracks,
        albumType: albumData.album_type,
        popularity: albumData.popularity,
        externalUrls: albumData.external_urls,
        tracks: allTracks,
      });
    } catch (err) {
      console.error('fetchSpotifyAlbum error', err?.response?.data || err);
      return res.status(500).json({ error: 'Internal error' });
    }
  });

// Helper: Map our genre IDs to Spotify genre strings
const mapGenreToSpotify = (genreId) => {
  const mapping = {
    'pop': 'pop',
    'rock': 'rock',
    'hip-hop': 'hip hop',
    'r&b': 'r&b',
    'country': 'country',
    'jazz': 'jazz',
    'electronic': 'electronic',
    'dance': 'dance',
    'indie': 'indie',
    'alternative': 'alternative',
    'classical': 'classical',
    'metal': 'metal',
    'reggae': 'reggae',
    'latin': 'latin',
    'soul': 'soul',
    'funk': 'funk',
    'blues': 'blues',
    'folk': 'folk',
    'punk': 'punk',
    'disco': 'disco',
    'house': 'house',
    'techno': 'techno',
    'trap': 'trap',
    'dubstep': 'dubstep',
    'edm': 'edm',
    'k-pop': 'k-pop',
    'afrobeats': 'afrobeats',
    'gospel': 'gospel',
    'opera': 'opera',
    'ambient': 'ambient',
  };
  return mapping[genreId] || genreId;
};

// Helper: Shuffle array using Fisher-Yates algorithm
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Fetch top artists by genres
exports.fetchTopArtistsByGenres = functions
  .runWith({
    secrets: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET']
  })
  .https.onRequest(async (req, res) => {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
    
    try {
      const { genres } = req.body || {};
      if (!genres || !Array.isArray(genres) || genres.length === 0) {
        return res.status(400).json({ error: 'Missing genres array' });
      }
      
      const accessToken = await getAppAccessToken();
      const allArtists = [];
      const seenArtistIds = new Set();
      
      // Shuffle genres to get different results each time
      const shuffledGenres = shuffleArray(genres.slice(0, 5));
      
      // Random offset to get different pages of results
      const randomOffset = Math.floor(Math.random() * 5) * 20; // 0, 20, 40, 60, or 80
      
      for (const genreId of shuffledGenres) {
        try {
          const spotifyGenre = mapGenreToSpotify(genreId);
          
          // Try multiple search variations to get more diverse results
          const searchVariations = [
            `genre:"${encodeURIComponent(spotifyGenre)}"`,
            `${encodeURIComponent(spotifyGenre)}`,
            `genre:"${encodeURIComponent(spotifyGenre)}" year:2020-2024`,
          ];
          
          // Pick a random variation
          const searchQuery = searchVariations[Math.floor(Math.random() * searchVariations.length)];
          
          // Search with random offset for pagination
          const searchResp = await spotifyGet(
            `https://api.spotify.com/v1/search?q=${searchQuery}&type=artist&limit=50&offset=${randomOffset}&market=US`,
            accessToken
          );
          
          if (searchResp.artists && searchResp.artists.items) {
            // Shuffle the results from this genre before adding
            const shuffledItems = shuffleArray(searchResp.artists.items);
            for (const artist of shuffledItems) {
              if (!seenArtistIds.has(artist.id)) {
                seenArtistIds.add(artist.id);
                allArtists.push({
                  id: artist.id,
                  name: artist.name,
                  images: artist.images,
                  genres: artist.genres,
                  popularity: artist.popularity,
                  followers: artist.followers?.total || 0,
                  externalUrls: artist.external_urls,
                });
              }
            }
          }
        } catch (err) {
          console.warn(`Failed to fetch artists for genre ${genreId}:`, err.message);
        }
      }
      
      // Shuffle all artists, then sort by popularity with some randomness
      const shuffled = shuffleArray(allArtists);
      // Sort by popularity but add some randomness to the ranking
      shuffled.sort((a, b) => {
        const aScore = a.popularity + (Math.random() * 20 - 10); // Add random -10 to +10
        const bScore = b.popularity + (Math.random() * 20 - 10);
        return bScore - aScore;
      });
      
      return res.json({
        artists: shuffled.slice(0, 20),
      });
    } catch (err) {
      console.error('fetchTopArtistsByGenres error', err?.response?.data || err);
      return res.status(500).json({ error: 'Internal error', details: err.message });
    }
  });

// Fetch top tracks by genres
exports.fetchTopTracksByGenres = functions
  .runWith({
    secrets: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET']
  })
  .https.onRequest(async (req, res) => {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
    
    try {
      const { genres } = req.body || {};
      if (!genres || !Array.isArray(genres) || genres.length === 0) {
        return res.status(400).json({ error: 'Missing genres array' });
      }
      
      const accessToken = await getAppAccessToken();
      const allTracks = [];
      const seenTrackIds = new Set();
      
      // Shuffle genres to get different results each time
      const shuffledGenres = shuffleArray(genres.slice(0, 5));
      
      // Random offset to get different pages of results
      const randomOffset = Math.floor(Math.random() * 5) * 20; // 0, 20, 40, 60, or 80
      
      for (const genreId of shuffledGenres) {
        try {
          const spotifyGenre = mapGenreToSpotify(genreId);
          
          // Try multiple search variations to get more diverse results
          const searchVariations = [
            `genre:"${encodeURIComponent(spotifyGenre)}"`,
            `${encodeURIComponent(spotifyGenre)}`,
            `genre:"${encodeURIComponent(spotifyGenre)}" year:2020-2024`,
          ];
          
          // Pick a random variation
          const searchQuery = searchVariations[Math.floor(Math.random() * searchVariations.length)];
          
          // Search with random offset for pagination
          const searchResp = await spotifyGet(
            `https://api.spotify.com/v1/search?q=${searchQuery}&type=track&limit=50&offset=${randomOffset}&market=US`,
            accessToken
          );
          
          if (searchResp.tracks && searchResp.tracks.items) {
            // Shuffle the results from this genre before adding
            const shuffledItems = shuffleArray(searchResp.tracks.items);
            for (const track of shuffledItems) {
              if (!seenTrackIds.has(track.id)) {
                seenTrackIds.add(track.id);
                allTracks.push({
                  id: track.id,
                  name: track.name,
                  artistIds: track.artists.map(a => a.id),
                  artistNames: track.artists.map(a => a.name),
                  popularity: track.popularity,
                  album: track.album ? {
                    id: track.album.id,
                    name: track.album.name,
                    images: track.album.images,
                  } : null,
                  previewUrl: track.preview_url,
                  externalUrls: track.external_urls,
                });
              }
            }
          }
        } catch (err) {
          console.warn(`Failed to fetch tracks for genre ${genreId}:`, err.message);
        }
      }
      
      // Shuffle all tracks, then sort by popularity with some randomness
      const shuffled = shuffleArray(allTracks);
      // Sort by popularity but add some randomness to the ranking
      shuffled.sort((a, b) => {
        const aScore = a.popularity + (Math.random() * 20 - 10); // Add random -10 to +10
        const bScore = b.popularity + (Math.random() * 20 - 10);
        return bScore - aScore;
      });
      
      return res.json({
        tracks: shuffled.slice(0, 20),
      });
    } catch (err) {
      console.error('fetchTopTracksByGenres error', err?.response?.data || err);
      return res.status(500).json({ error: 'Internal error', details: err.message });
    }
  });

// Helper: Map genre to Spotify category ID (for Browse API)
const mapGenreToCategory = (genreId) => {
  const mapping = {
    'pop': 'pop',
    'rock': 'rock',
    'hip-hop': 'hiphop',
    'r&b': 'rnb',
    'country': 'country',
    'jazz': 'jazz',
    'electronic': 'electronic',
    'dance': 'dance',
    'indie': 'indie_alt',
    'alternative': 'indie_alt',
    'classical': 'classical',
    'metal': 'metal',
    'reggae': 'reggae',
    'latin': 'latin',
    'soul': 'soul',
    'funk': 'funk',
    'blues': 'blues',
    'folk': 'folk',
    'punk': 'punk',
    'disco': 'disco',
    'house': 'house',
    'techno': 'techno',
    'trap': 'trap',
    'dubstep': 'dubstep',
    'edm': 'edm',
    'k-pop': 'kpop',
    'afrobeats': 'afro',
    'gospel': 'gospel',
    'opera': 'opera',
    'ambient': 'ambient',
  };
  return mapping[genreId] || null;
};

// Helper: Get app access token (client credentials flow)
async function getAppAccessToken() {
  const clientId = process.env.SPOTIFY_CLIENT_ID || functions.config().spotify?.client_id;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET || functions.config().spotify?.client_secret;
  
  if (!clientId || !clientSecret) {
    throw new Error('Spotify credentials not configured');
  }
  
  const params = new URLSearchParams();
  params.append('grant_type', 'client_credentials');
  
  const resp = await axios.post('https://accounts.spotify.com/api/token', params, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': 'Basic ' + Buffer.from(clientId + ':' + clientSecret).toString('base64')
    }
  });
  
  return resp.data.access_token;
}

// Fetch featured playlists (no user auth needed - using search for popular playlists)
exports.fetchFeaturedPlaylists = functions
  .runWith({
    secrets: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET']
  })
  .https.onRequest(async (req, res) => {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
    
    try {
      const { limit = 20, offset = 0 } = req.body || {};
      
      const accessToken = await getAppAccessToken();
      const randomOffset = Math.floor(Math.random() * 3) * 20;
      
      // Use search API to find popular playlists
      // Rotate through popular search terms for variety
      const searchTerms = [
        'Top Hits',
        'Best of',
        'Today\'s',
        'Hot',
        'Popular',
        'Chart',
        'Essential'
      ];
      const randomTerm = searchTerms[Math.floor(Math.random() * searchTerms.length)];
      
      const data = await spotifyGet(
        `https://api.spotify.com/v1/search?q=${encodeURIComponent(randomTerm)}&type=playlist&limit=${limit}&offset=${offset || randomOffset}`,
        accessToken
      );
      
      // Filter out null items and map to playlist objects
      const playlists = (data.playlists?.items || [])
        .filter(playlist => playlist && playlist.id) // Filter out null/invalid playlists
        .map(playlist => ({
          id: playlist.id,
          name: playlist.name || 'Untitled Playlist',
          description: playlist.description || '',
          images: playlist.images || [],
          tracksTotal: playlist.tracks?.total || 0,
          owner: playlist.owner ? {
            id: playlist.owner.id,
            displayName: playlist.owner.display_name || 'Unknown',
          } : null,
          public: playlist.public !== undefined ? playlist.public : true,
          collaborative: playlist.collaborative || false,
          externalUrls: playlist.external_urls || {},
        }));
      
      return res.json({ playlists });
    } catch (err) {
      console.error('fetchFeaturedPlaylists error', err?.response?.data || err);
      return res.status(500).json({ error: 'Internal error', details: err.message });
    }
  });

// Fetch new releases (no user auth needed)
exports.fetchNewReleases = functions
  .runWith({
    secrets: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET']
  })
  .https.onRequest(async (req, res) => {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
    
    try {
      const { limit = 20, offset = 0 } = req.body || {};
      
      const accessToken = await getAppAccessToken();
      const randomOffset = Math.floor(Math.random() * 3) * 20;
      
      const data = await spotifyGet(
        `https://api.spotify.com/v1/browse/new-releases?limit=${limit}&offset=${offset || randomOffset}&country=US`,
        accessToken
      );
      
      const albums = data.albums?.items?.map(album => ({
        id: album.id,
        name: album.name,
        images: album.images,
        artistIds: album.artists?.map(a => a.id) || [],
        artistNames: album.artists?.map(a => a.name) || [],
        releaseDate: album.release_date,
        totalTracks: album.total_tracks,
        albumType: album.album_type,
        externalUrls: album.external_urls,
      })) || [];
      
      return res.json({ albums });
    } catch (err) {
      console.error('fetchNewReleases error', err?.response?.data || err);
      return res.status(500).json({ error: 'Internal error', details: err.message });
    }
  });

// Fetch trending tracks (no user auth needed - using search for popular tracks)
exports.fetchTrendingTracks = functions
  .runWith({
    secrets: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET']
  })
  .https.onRequest(async (req, res) => {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
    
    try {
      const { limit = 20 } = req.body || {};
      
      const accessToken = await getAppAccessToken();
      
      // Use search API to find popular tracks from current year
      // Rotate through popular genres for variety
      const popularGenres = ['pop', 'hip hop', 'rock', 'r&b', 'electronic'];
      const randomGenre = popularGenres[Math.floor(Math.random() * popularGenres.length)];
      const currentYear = new Date().getFullYear();
      const randomOffset = Math.floor(Math.random() * 3) * 20;
      
      // Search for popular tracks from this year in the selected genre
      const searchQuery = `genre:"${randomGenre}" year:${currentYear}`;
      
      const data = await spotifyGet(
        `https://api.spotify.com/v1/search?q=${encodeURIComponent(searchQuery)}&type=track&limit=${limit}&offset=${randomOffset}`,
        accessToken
      );
      
      let tracks = data.tracks?.items?.map(track => ({
        id: track.id,
        name: track.name,
        artistIds: track.artists?.map(a => a.id) || [],
        artistNames: track.artists?.map(a => a.name) || [],
        popularity: track.popularity,
        album: track.album ? {
          id: track.album.id,
          name: track.album.name,
          images: track.album.images,
        } : null,
        previewUrl: track.preview_url,
        externalUrls: track.external_urls,
      })) || [];
      
      // Sort by popularity (descending)
      tracks.sort((a, b) => b.popularity - a.popularity);
      
      return res.json({ tracks: tracks.slice(0, limit) });
    } catch (err) {
      console.error('fetchTrendingTracks error', err?.response?.data || err);
      return res.status(500).json({ error: 'Internal error', details: err.message });
    }
  });

// Fetch trending artists (no user auth needed)
exports.fetchTrendingArtists = functions
  .runWith({
    secrets: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET']
  })
  .https.onRequest(async (req, res) => {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
    
    try {
      const { limit = 20 } = req.body || {};
      
      const accessToken = await getAppAccessToken();
      
      // Search for popular artists by using broad genre searches
      const popularGenres = ['pop', 'hip hop', 'rock', 'r&b'];
      const randomGenre = popularGenres[Math.floor(Math.random() * popularGenres.length)];
      const randomOffset = Math.floor(Math.random() * 5) * 20;
      
      const data = await spotifyGet(
        `https://api.spotify.com/v1/search?q=genre:${encodeURIComponent(randomGenre)}&type=artist&limit=${limit}&offset=${randomOffset}&market=US`,
        accessToken
      );
      
      const artists = data.artists?.items?.map(artist => ({
        id: artist.id,
        name: artist.name,
        images: artist.images,
        genres: artist.genres,
        popularity: artist.popularity,
        followers: artist.followers?.total || 0,
        externalUrls: artist.external_urls,
      })) || [];
      
      // Sort by popularity
      artists.sort((a, b) => b.popularity - a.popularity);
      
      return res.json({ artists });
    } catch (err) {
      console.error('fetchTrendingArtists error', err?.response?.data || err);
      return res.status(500).json({ error: 'Internal error', details: err.message });
    }
  });

// Search Spotify for artists, tracks, and playlists
exports.searchSpotify = functions
  .runWith({
    secrets: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET']
  })
  .https.onRequest(async (req, res) => {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
    
    try {
      const { query, types = ['artist', 'track', 'playlist'], limit = 10 } = req.body || {};
      
      if (!query || typeof query !== 'string' || query.trim().length === 0) {
        return res.status(400).json({ error: 'Missing or invalid query' });
      }
      
      const accessToken = await getAppAccessToken();
      const typeString = types.join(',');
      
      const data = await spotifyGet(
        `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=${typeString}&limit=${limit}&market=US`,
        accessToken
      );
      
      const results = {
        artists: [],
        tracks: [],
        playlists: [],
      };
      
      // Parse artists
      if (data.artists?.items) {
        results.artists = data.artists.items.map(artist => ({
          id: artist.id,
          name: artist.name,
          images: artist.images,
          genres: artist.genres,
          popularity: artist.popularity,
          followers: artist.followers?.total || 0,
          externalUrls: artist.external_urls,
        }));
      }
      
      // Parse tracks
      if (data.tracks?.items) {
        results.tracks = data.tracks.items.map(track => ({
          id: track.id,
          name: track.name,
          artistIds: track.artists?.map(a => a.id) || [],
          artistNames: track.artists?.map(a => a.name) || [],
          popularity: track.popularity,
          album: track.album ? {
            id: track.album.id,
            name: track.album.name,
            images: track.album.images,
          } : null,
          previewUrl: track.preview_url,
          externalUrls: track.external_urls,
        }));
      }
      
      // Parse playlists
      if (data.playlists?.items) {
        results.playlists = data.playlists.items.map(playlist => ({
          id: playlist.id,
          name: playlist.name,
          description: playlist.description,
          images: playlist.images,
          tracksTotal: playlist.tracks?.total || 0,
          owner: playlist.owner ? {
            id: playlist.owner.id,
            displayName: playlist.owner.display_name,
          } : null,
          public: playlist.public,
          collaborative: playlist.collaborative,
          externalUrls: playlist.external_urls,
        }));
      }
      
      return res.json(results);
    } catch (err) {
      console.error('searchSpotify error', err?.response?.data || err);
      return res.status(500).json({ error: 'Internal error', details: err.message });
    }
  });

// Fetch top playlists by genres
exports.fetchTopPlaylistsByGenres = functions
  .runWith({
    secrets: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET']
  })
  .https.onRequest(async (req, res) => {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
    
    try {
      const { genres } = req.body || {};
      if (!genres || !Array.isArray(genres) || genres.length === 0) {
        return res.status(400).json({ error: 'Missing genres array' });
      }
      
      const accessToken = await getAppAccessToken();
      const allPlaylists = [];
      const seenPlaylistIds = new Set();
      
      // Shuffle genres to get different results each time
      const shuffledGenres = shuffleArray(genres.slice(0, 5));
      
      // Random offset for pagination
      const randomOffset = Math.floor(Math.random() * 3) * 20; // 0, 20, or 40
      
      for (const genreId of shuffledGenres) {
        try {
          const categoryId = mapGenreToCategory(genreId);
          const spotifyGenre = mapGenreToSpotify(genreId);
          
          // First, try to get playlists from Browse categories
          if (categoryId) {
            try {
              const categoryResp = await spotifyGet(
                `https://api.spotify.com/v1/browse/categories/${categoryId}/playlists?limit=50&offset=${randomOffset}&country=US`,
                accessToken
              );
              
              if (categoryResp.playlists && categoryResp.playlists.items) {
                // Shuffle category playlists before adding
                const shuffledCategoryPlaylists = shuffleArray(categoryResp.playlists.items);
                for (const playlist of shuffledCategoryPlaylists) {
                  if (!seenPlaylistIds.has(playlist.id)) {
                    seenPlaylistIds.add(playlist.id);
                    allPlaylists.push({
                      id: playlist.id,
                      name: playlist.name,
                      description: playlist.description,
                      images: playlist.images,
                      tracksTotal: playlist.tracks?.total || 0,
                      owner: playlist.owner ? {
                        id: playlist.owner.id,
                        displayName: playlist.owner.display_name,
                      } : null,
                      public: playlist.public,
                      collaborative: playlist.collaborative,
                      externalUrls: playlist.external_urls,
                    });
                  }
                }
                continue; // Skip search if category worked
              }
            } catch (categoryErr) {
              console.warn(`Category ${categoryId} not found, trying search:`, categoryErr.message);
            }
          }
          
          // Fallback to search if category didn't work
          const searchVariations = [
            `${encodeURIComponent(spotifyGenre)}`,
            `${encodeURIComponent(spotifyGenre)} playlist`,
            `best ${encodeURIComponent(spotifyGenre)}`,
          ];
          
          const searchQuery = searchVariations[Math.floor(Math.random() * searchVariations.length)];
          const searchResp = await spotifyGet(
            `https://api.spotify.com/v1/search?q=${searchQuery}&type=playlist&limit=50&offset=${randomOffset}&market=US`,
            accessToken
          );
          
          if (searchResp.playlists && searchResp.playlists.items) {
            // Shuffle search results before adding
            const shuffledSearchPlaylists = shuffleArray(searchResp.playlists.items);
            for (const playlist of shuffledSearchPlaylists) {
              if (!seenPlaylistIds.has(playlist.id)) {
                seenPlaylistIds.add(playlist.id);
                allPlaylists.push({
                  id: playlist.id,
                  name: playlist.name,
                  description: playlist.description,
                  images: playlist.images,
                  tracksTotal: playlist.tracks?.total || 0,
                  owner: playlist.owner ? {
                    id: playlist.owner.id,
                    displayName: playlist.owner.display_name,
                  } : null,
                  public: playlist.public,
                  collaborative: playlist.collaborative,
                  externalUrls: playlist.external_urls,
                });
              }
            }
          }
        } catch (err) {
          console.warn(`Failed to fetch playlists for genre ${genreId}:`, err.message);
        }
      }
      
      // If we still don't have enough playlists, try featured playlists
      if (allPlaylists.length < 10) {
        try {
          const featuredResp = await spotifyGet(
            `https://api.spotify.com/v1/browse/featured-playlists?limit=50&offset=${randomOffset}&country=US`,
            accessToken
          );
          
          if (featuredResp.playlists && featuredResp.playlists.items) {
            const shuffledFeatured = shuffleArray(featuredResp.playlists.items);
            for (const playlist of shuffledFeatured) {
              if (!seenPlaylistIds.has(playlist.id)) {
                seenPlaylistIds.add(playlist.id);
                allPlaylists.push({
                  id: playlist.id,
                  name: playlist.name,
                  description: playlist.description,
                  images: playlist.images,
                  tracksTotal: playlist.tracks?.total || 0,
                  owner: playlist.owner ? {
                    id: playlist.owner.id,
                    displayName: playlist.owner.display_name,
                  } : null,
                  public: playlist.public,
                  collaborative: playlist.collaborative,
                  externalUrls: playlist.external_urls,
                });
              }
            }
          }
        } catch (err) {
          console.warn('Failed to fetch featured playlists:', err.message);
        }
      }
      
      // Shuffle all playlists, then sort with some randomness
      const shuffled = shuffleArray(allPlaylists);
      shuffled.sort((a, b) => {
        const aScore = a.tracksTotal + (Math.random() * 50 - 25); // Add random variation
        const bScore = b.tracksTotal + (Math.random() * 50 - 25);
        return bScore - aScore;
      });
      
      console.log(`Fetched ${shuffled.length} playlists for genres: ${genres.join(', ')}`);
      
      return res.json({
        playlists: shuffled.slice(0, 20),
      });
    } catch (err) {
      console.error('fetchTopPlaylistsByGenres error', err?.response?.data || err);
      return res.status(500).json({ error: 'Internal error', details: err.message });
    }
  });


