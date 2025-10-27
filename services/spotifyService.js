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
      throw new Error(`Spotify API error: ${response.status}`);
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
