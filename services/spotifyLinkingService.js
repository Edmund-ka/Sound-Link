import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { storeSpotifyTokens } from './authService';
import {
  extractGenres,
  fetchSpotifyUserProfile,
  fetchTopArtists,
  fetchTopTracks,
} from './spotifyService';
import { db } from '../utils/firebase';

const CLIENT_ID = process.env.EXPO_PUBLIC_SPOTIFY_CLIENT_ID;

/**
 * Exchange auth code for tokens via Spotify PKCE (client-side, no secret).
 */
export const exchangeCodeForTokens = async ({ code, redirectUri, codeVerifier }) => {
  if (!CLIENT_ID) throw new Error('Missing EXPO_PUBLIC_SPOTIFY_CLIENT_ID');
  if (!codeVerifier) throw new Error('Missing PKCE code verifier');

  const body = new URLSearchParams({
    client_id: CLIENT_ID,
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
    code_verifier: codeVerifier,
  });

  const resp = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(
      data.error_description || data.error || `Token exchange failed (${resp.status})`
    );
  }

  return data;
};

/**
 * Exchange code and set up Spotify data client-side.
 * Do NOT call the Cloud Function first — it can consume the one-time auth code
 * and then 500, leaving the client with "Invalid authorization code".
 */
export const exchangeCodeAndSetup = async ({ uid, code, redirectUri, codeVerifier }) => {
  return completeSpotifyLinkingClientSide({ uid, code, redirectUri, codeVerifier });
};

/**
 * Full Spotify link flow without Cloud Functions:
 * exchange tokens → fetch profile/music → write users/{uid} → store tokens locally.
 */
export const completeSpotifyLinkingClientSide = async ({
  uid,
  code,
  redirectUri,
  codeVerifier,
}) => {
  console.log('Completing Spotify linking client-side...');

  const tokenData = await exchangeCodeForTokens({ code, redirectUri, codeVerifier });
  const accessToken = tokenData.access_token;
  const refreshToken = tokenData.refresh_token;
  const expiresIn = tokenData.expires_in || 3600;
  const scope = tokenData.scope || '';

  console.log('Spotify token scopes:', scope);

  let me;
  try {
    me = await fetchSpotifyUserProfile(accessToken);
  } catch (err) {
    const msg = String(err.message || '');
    if (msg.includes('403')) {
      throw new Error(
        'Spotify blocked /me (403). Development Mode requires:\n' +
          '1) App owner has Spotify Premium\n' +
          '2) The exact login email is under User Management for THIS Client ID\n' +
          `(${CLIENT_ID || 'unknown'})\n` +
          '3) Re-authorize after adding the user (Spotify → Account → Apps → Remove access, then connect again)\n\n' +
          msg
      );
    }
    throw err;
  }

  let topArtists = [];
  let topTracks = [];
  for (const timeRange of ['medium_term', 'short_term', 'long_term']) {
    if (topArtists.length === 0) {
      try {
        topArtists = await fetchTopArtists(accessToken, timeRange, 20);
      } catch (err) {
        console.warn(`Top artists (${timeRange}) failed:`, err.message);
      }
    }
    if (topTracks.length === 0) {
      try {
        topTracks = await fetchTopTracks(accessToken, timeRange, 20);
      } catch (err) {
        console.warn(`Top tracks (${timeRange}) failed:`, err.message);
      }
    }
    if (topArtists.length && topTracks.length) break;
  }

  const spotifyGenres = extractGenres(topArtists);
  const expiresAt = Date.now() + expiresIn * 1000;

  const userRef = doc(db, 'users', uid);
  await setDoc(
    userRef,
    {
      linked: {
        spotify: {
          connected: true,
          spotifyUserId: me.id,
          scopes: scope.split(' ').filter(Boolean),
          connectedAt: serverTimestamp(),
          expiresAt: new Date(expiresAt),
        },
      },
      spotify: {
        spotifyUserId: me.id,
        displayName: me.display_name || null,
        imageUrl: me.images?.[0]?.url || null,
        country: me.country || null,
        email: me.email || null,
        product: me.product || null,
        followersTotal: me.followers?.total ?? null,
      },
      spotifyGenres,
      homeSnapshot: {
        topArtists,
        topTracks,
      },
      status: {
        syncState: 'complete',
        lastSyncAt: serverTimestamp(),
      },
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  await storeSpotifyTokens(accessToken, refreshToken || '', expiresIn, me.id);

  console.log('Client-side Spotify linking complete');
  return { ok: true, clientSide: true };
};

export const waitForHomeSnapshot = ({ uid, timeoutMs = 15000 }) => {
  return new Promise((resolve, reject) => {
    const userRef = doc(db, 'users', uid);
    const timeout = setTimeout(() => {
      unsub();
      reject(new Error('Timed out waiting for homeSnapshot'));
    }, timeoutMs);

    const unsub = onSnapshot(
      userRef,
      (snap) => {
        const data = snap.data();
        if (data?.homeSnapshot && data?.spotify) {
          clearTimeout(timeout);
          unsub();
          resolve(data);
        }
      },
      (err) => {
        clearTimeout(timeout);
        unsub();
        reject(err);
      }
    );
  });
};
