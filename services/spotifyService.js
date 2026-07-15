const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

/**
 * Fetch Spotify user profile information
 * @param {string} accessToken - Spotify access token
 * @returns {Promise<Object>} User profile data
 */
export const fetchSpotifyUserProfile = async (accessToken) => {
  try {
    const response = await fetch(`${SPOTIFY_API_BASE}/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(`Spotify API error: ${response.status}${body ? ` — ${body}` : ''}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching Spotify user profile:', error);
    throw error;
  }
};

/**
 * Fetch user's top artists
 * @param {string} accessToken - Spotify access token
 * @param {string} timeRange - Time range: 'short_term', 'medium_term', 'long_term'
 * @param {number} limit - Number of artists to fetch
 * @returns {Promise<Array>} Array of top artists
 */
export const fetchTopArtists = async (accessToken, timeRange = 'medium_term', limit = 20) => {
  try {
    const response = await fetch(
      `${SPOTIFY_API_BASE}/me/top/artists?time_range=${timeRange}&limit=${limit}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Spotify API error: ${response.status}`);
    }

    const data = await response.json();
    return data.items.map(artist => ({
      id: artist.id,
      name: artist.name,
      popularity: artist.popularity,
      genres: artist.genres,
      images: artist.images,
      externalUrls: artist.external_urls,
    }));
  } catch (error) {
    console.error('Error fetching top artists:', error);
    throw error;
  }
};

/**
 * Fetch user's top tracks
 * @param {string} accessToken - Spotify access token
 * @param {string} timeRange - Time range: 'short_term', 'medium_term', 'long_term'
 * @param {number} limit - Number of tracks to fetch
 * @returns {Promise<Array>} Array of top tracks
 */
export const fetchTopTracks = async (accessToken, timeRange = 'medium_term', limit = 20) => {
  try {
    const response = await fetch(
      `${SPOTIFY_API_BASE}/me/top/tracks?time_range=${timeRange}&limit=${limit}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Spotify API error: ${response.status}`);
    }

    const data = await response.json();
    return data.items.map(track => ({
      id: track.id,
      name: track.name,
      artistIds: track.artists.map(artist => artist.id),
      artistNames: track.artists.map(artist => artist.name),
      popularity: track.popularity,
      album: {
        id: track.album.id,
        name: track.album.name,
        images: track.album.images,
      },
      previewUrl: track.preview_url,
      externalUrls: track.external_urls,
    }));
  } catch (error) {
    console.error('Error fetching top tracks:', error);
    throw error;
  }
};

/**
 * Extract unique genres from top artists
 * @param {Array} topArtists - Array of top artists
 * @returns {Array<string>} Array of unique genres
 */
export const extractGenres = (topArtists) => {
  const genreSet = new Set();
  topArtists.forEach(artist => {
    artist.genres.forEach(genre => {
      genreSet.add(genre);
    });
  });
  return Array.from(genreSet).slice(0, 10); // Limit to top 10 genres
};

// Configure your deployed Cloud Functions base URL in env
// Falls back to constructing from Firebase project ID if env var not set
const getFunctionsBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_FUNCTIONS_BASE_URL) {
    return process.env.EXPO_PUBLIC_FUNCTIONS_BASE_URL;
  }
  
  // Fallback: construct from Firebase project ID
  const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
  if (projectId) {
    // Default to us-central1 region (most common)
    return `https://us-central1-${projectId}.cloudfunctions.net`;
  }
  
  // Last resort: use the known project URL from setup guide
  return 'https://us-central1-sound-link-6c14a.cloudfunctions.net';
};

const FUNCTIONS_BASE_URL = getFunctionsBaseUrl();

// Log the base URL for debugging (remove in production)
if (__DEV__) {
  console.log('Cloud Functions Base URL:', FUNCTIONS_BASE_URL);
}

/**
 * Fetch Spotify artist by ID via Cloud Function
 * @param {string} uid - Current user ID
 * @param {string} artistId - Spotify artist ID
 * @returns {Promise<Object>} Artist data
 */
export const fetchArtistById = async (uid, artistId) => {
  const url = `${FUNCTIONS_BASE_URL}/fetchSpotifyArtist`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid, artistId })
    });
    if (!resp.ok) {
      const text = await resp.text();
      // Provide helpful error message for 404
      if (resp.status === 404) {
        throw new Error(`Cloud Function not found. Please deploy the functions with: firebase deploy --only functions`);
      }
      throw new Error(`fetchSpotifyArtist failed: ${resp.status} ${text.substring(0, 200)}`);
    }
    return resp.json();
  } catch (error) {
    if (error.message.includes('fetchSpotifyArtist')) {
      throw error;
    }
    throw new Error(`Failed to fetch artist: ${error.message}`);
  }
};

/**
 * Fetch Spotify track by ID via Cloud Function
 * @param {string} uid - Current user ID
 * @param {string} trackId - Spotify track ID
 * @returns {Promise<Object>} Track data
 */
export const fetchTrackById = async (uid, trackId) => {
  const url = `${FUNCTIONS_BASE_URL}/fetchSpotifyTrack`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid, trackId })
    });
    if (!resp.ok) {
      const text = await resp.text();
      if (resp.status === 404) {
        throw new Error(`Cloud Function not found. Please deploy the functions with: firebase deploy --only functions`);
      }
      throw new Error(`fetchSpotifyTrack failed: ${resp.status} ${text.substring(0, 200)}`);
    }
    return resp.json();
  } catch (error) {
    if (error.message.includes('fetchSpotifyTrack')) {
      throw error;
    }
    throw new Error(`Failed to fetch track: ${error.message}`);
  }
};

/**
 * Fetch Spotify playlist by ID via Cloud Function
 * @param {string} uid - Current user ID
 * @param {string} playlistId - Spotify playlist ID
 * @returns {Promise<Object>} Playlist data
 */
export const fetchPlaylistById = async (uid, playlistId) => {
  const url = `${FUNCTIONS_BASE_URL}/fetchSpotifyPlaylist`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid, playlistId })
    });
    if (!resp.ok) {
      const text = await resp.text();
      if (resp.status === 404) {
        throw new Error(`Cloud Function not found. Please deploy the functions with: firebase deploy --only functions`);
      }
      throw new Error(`fetchSpotifyPlaylist failed: ${resp.status} ${text.substring(0, 200)}`);
    }
    return resp.json();
  } catch (error) {
    if (error.message.includes('fetchSpotifyPlaylist')) {
      throw error;
    }
    throw new Error(`Failed to fetch playlist: ${error.message}`);
  }
};

/**
 * Fetch Spotify album by ID via Cloud Function
 * @param {string} uid - Current user ID
 * @param {string} albumId - Spotify album ID
 * @returns {Promise<Object>} Album data
 */
export const fetchAlbumById = async (uid, albumId) => {
  const url = `${FUNCTIONS_BASE_URL}/fetchSpotifyAlbum`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid, albumId })
    });
    if (!resp.ok) {
      const text = await resp.text();
      if (resp.status === 404) {
        throw new Error(`Cloud Function not found. Please deploy the functions with: firebase deploy --only functions`);
      }
      throw new Error(`fetchSpotifyAlbum failed: ${resp.status} ${text.substring(0, 200)}`);
    }
    return resp.json();
  } catch (error) {
    if (error.message.includes('fetchSpotifyAlbum')) {
      throw error;
    }
    throw new Error(`Failed to fetch album: ${error.message}`);
  }
};

/**
 * Fetch top artists by genres via Cloud Function
 * @param {Array<string>} genres - Array of genre IDs
 * @returns {Promise<Array>} Array of top artists
 */
export const fetchTopArtistsByGenres = async (genres) => {
  const url = `${FUNCTIONS_BASE_URL}/fetchTopArtistsByGenres`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ genres })
    });
    if (!resp.ok) {
      const text = await resp.text();
      if (resp.status === 404) {
        throw new Error(`Cloud Function not found. Please deploy the functions with: firebase deploy --only functions`);
      }
      throw new Error(`fetchTopArtistsByGenres failed: ${resp.status} ${text.substring(0, 200)}`);
    }
    const data = await resp.json();
    return data.artists || [];
  } catch (error) {
    if (error.message.includes('fetchTopArtistsByGenres')) {
      throw error;
    }
    throw new Error(`Failed to fetch top artists by genres: ${error.message}`);
  }
};

/**
 * Fetch top tracks by genres via Cloud Function
 * @param {Array<string>} genres - Array of genre IDs
 * @returns {Promise<Array>} Array of top tracks
 */
export const fetchTopTracksByGenres = async (genres) => {
  const url = `${FUNCTIONS_BASE_URL}/fetchTopTracksByGenres`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ genres })
    });
    if (!resp.ok) {
      const text = await resp.text();
      if (resp.status === 404) {
        throw new Error(`Cloud Function not found. Please deploy the functions with: firebase deploy --only functions`);
      }
      throw new Error(`fetchTopTracksByGenres failed: ${resp.status} ${text.substring(0, 200)}`);
    }
    const data = await resp.json();
    return data.tracks || [];
  } catch (error) {
    if (error.message.includes('fetchTopTracksByGenres')) {
      throw error;
    }
    throw new Error(`Failed to fetch top tracks by genres: ${error.message}`);
  }
};

/**
 * Fetch featured playlists from Spotify (no user auth needed)
 * @param {number} limit - Number of playlists to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of featured playlists
 */
export const fetchFeaturedPlaylists = async (limit = 20, offset = 0) => {
  const url = `${FUNCTIONS_BASE_URL}/fetchFeaturedPlaylists`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ limit, offset })
    });
    if (!resp.ok) {
      const text = await resp.text();
      if (resp.status === 404) {
        throw new Error(`Cloud Function not found. Please deploy the functions with: firebase deploy --only functions`);
      }
      throw new Error(`fetchFeaturedPlaylists failed: ${resp.status} ${text.substring(0, 200)}`);
    }
    const data = await resp.json();
    return data.playlists || [];
  } catch (error) {
    if (error.message.includes('fetchFeaturedPlaylists')) {
      throw error;
    }
    throw new Error(`Failed to fetch featured playlists: ${error.message}`);
  }
};

/**
 * Fetch new releases from Spotify (no user auth needed)
 * @param {number} limit - Number of albums to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of new release albums
 */
export const fetchNewReleases = async (limit = 20, offset = 0) => {
  const url = `${FUNCTIONS_BASE_URL}/fetchNewReleases`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ limit, offset })
    });
    if (!resp.ok) {
      const text = await resp.text();
      if (resp.status === 404) {
        throw new Error(`Cloud Function not found. Please deploy the functions with: firebase deploy --only functions`);
      }
      throw new Error(`fetchNewReleases failed: ${resp.status} ${text.substring(0, 200)}`);
    }
    const data = await resp.json();
    return data.albums || [];
  } catch (error) {
    if (error.message.includes('fetchNewReleases')) {
      throw error;
    }
    throw new Error(`Failed to fetch new releases: ${error.message}`);
  }
};

/**
 * Fetch trending tracks from Spotify (no user auth needed)
 * @param {number} limit - Number of tracks to fetch
 * @returns {Promise<Array>} Array of trending tracks
 */
export const fetchTrendingTracks = async (limit = 20) => {
  const url = `${FUNCTIONS_BASE_URL}/fetchTrendingTracks`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ limit })
    });
    if (!resp.ok) {
      const text = await resp.text();
      if (resp.status === 404) {
        throw new Error(`Cloud Function not found. Please deploy the functions with: firebase deploy --only functions`);
      }
      throw new Error(`fetchTrendingTracks failed: ${resp.status} ${text.substring(0, 200)}`);
    }
    const data = await resp.json();
    return data.tracks || [];
  } catch (error) {
    if (error.message.includes('fetchTrendingTracks')) {
      throw error;
    }
    throw new Error(`Failed to fetch trending tracks: ${error.message}`);
  }
};

/**
 * Fetch trending artists from Spotify (no user auth needed)
 * @param {number} limit - Number of artists to fetch
 * @returns {Promise<Array>} Array of trending artists
 */
export const fetchTrendingArtists = async (limit = 20) => {
  const url = `${FUNCTIONS_BASE_URL}/fetchTrendingArtists`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ limit })
    });
    if (!resp.ok) {
      const text = await resp.text();
      if (resp.status === 404) {
        throw new Error(`Cloud Function not found. Please deploy the functions with: firebase deploy --only functions`);
      }
      throw new Error(`fetchTrendingArtists failed: ${resp.status} ${text.substring(0, 200)}`);
    }
    const data = await resp.json();
    return data.artists || [];
  } catch (error) {
    if (error.message.includes('fetchTrendingArtists')) {
      throw error;
    }
    throw new Error(`Failed to fetch trending artists: ${error.message}`);
  }
};

/**
 * Search Spotify for artists, tracks, and playlists
 * @param {string} query - Search query
 * @param {Array<string>} types - Types to search for (artist, track, playlist)
 * @param {number} limit - Number of results per type
 * @returns {Promise<Object>} Object with artists, tracks, and playlists arrays
 */
export const searchSpotify = async (query, types = ['artist', 'track', 'playlist'], limit = 10) => {
  const url = `${FUNCTIONS_BASE_URL}/searchSpotify`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, types, limit })
    });
    if (!resp.ok) {
      const text = await resp.text();
      if (resp.status === 404) {
        throw new Error(`Cloud Function not found. Please deploy the functions with: firebase deploy --only functions`);
      }
      throw new Error(`searchSpotify failed: ${resp.status} ${text.substring(0, 200)}`);
    }
    const data = await resp.json();
    return {
      artists: data.artists || [],
      tracks: data.tracks || [],
      playlists: data.playlists || [],
    };
  } catch (error) {
    if (error.message.includes('searchSpotify')) {
      throw error;
    }
    throw new Error(`Failed to search Spotify: ${error.message}`);
  }
};

/**
 * Fetch top playlists by genres via Cloud Function
 * @param {Array<string>} genres - Array of genre IDs
 * @returns {Promise<Array>} Array of top playlists
 */
export const fetchTopPlaylistsByGenres = async (genres) => {
  const url = `${FUNCTIONS_BASE_URL}/fetchTopPlaylistsByGenres`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ genres })
    });
    if (!resp.ok) {
      const text = await resp.text();
      if (resp.status === 404) {
        throw new Error(`Cloud Function not found. Please deploy the functions with: firebase deploy --only functions`);
      }
      throw new Error(`fetchTopPlaylistsByGenres failed: ${resp.status} ${text.substring(0, 200)}`);
    }
    const data = await resp.json();
    return data.playlists || [];
  } catch (error) {
    if (error.message.includes('fetchTopPlaylistsByGenres')) {
      throw error;
    }
    throw new Error(`Failed to fetch top playlists by genres: ${error.message}`);
  }
};
