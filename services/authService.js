import AsyncStorage from '@react-native-async-storage/async-storage';

const SPOTIFY_TOKEN_KEY = 'spotify_access_token';
const SPOTIFY_REFRESH_TOKEN_KEY = 'spotify_refresh_token';
const SPOTIFY_EXPIRES_AT_KEY = 'spotify_expires_at';
const SPOTIFY_USER_ID_KEY = 'spotify_user_id';

/**
 * Store Spotify access token securely
 * @param {string} accessToken - Spotify access token
 * @param {string} refreshToken - Spotify refresh token
 * @param {number} expiresIn - Token expiration time in seconds
 * @param {string} userId - Spotify user ID
 */
export const storeSpotifyTokens = async (accessToken, refreshToken, expiresIn, userId) => {
  try {
    const expiresAt = Date.now() + (expiresIn * 1000); // Convert to milliseconds
    
    await AsyncStorage.multiSet([
      [SPOTIFY_TOKEN_KEY, accessToken],
      [SPOTIFY_REFRESH_TOKEN_KEY, refreshToken],
      [SPOTIFY_EXPIRES_AT_KEY, expiresAt.toString()],
      [SPOTIFY_USER_ID_KEY, userId],
    ]);
    
    console.log('Spotify tokens stored securely');
  } catch (error) {
    console.error('Error storing Spotify tokens:', error);
    throw error;
  }
};

/**
 * Get Spotify access token from secure storage
 * @returns {Promise<string|null>} Access token or null
 */
export const getSpotifyAccessToken = async () => {
  try {
    const token = await AsyncStorage.getItem(SPOTIFY_TOKEN_KEY);
    const expiresAt = await AsyncStorage.getItem(SPOTIFY_EXPIRES_AT_KEY);
    
    // Check if token is expired
    if (token && expiresAt) {
      const expirationTime = parseInt(expiresAt, 10);
      if (Date.now() < expirationTime) {
        return token;
      } else {
        console.log('Spotify token expired');
        // Optionally clear expired tokens
        await clearSpotifyTokens();
        return null;
      }
    }
    
    return token;
  } catch (error) {
    console.error('Error getting Spotify token:', error);
    return null;
  }
};

/**
 * Get Spotify refresh token from secure storage
 * @returns {Promise<string|null>} Refresh token or null
 */
export const getSpotifyRefreshToken = async () => {
  try {
    return await AsyncStorage.getItem(SPOTIFY_REFRESH_TOKEN_KEY);
  } catch (error) {
    console.error('Error getting Spotify refresh token:', error);
    return null;
  }
};

/**
 * Get Spotify user ID from secure storage
 * @returns {Promise<string|null>} Spotify user ID or null
 */
export const getSpotifyUserId = async () => {
  try {
    return await AsyncStorage.getItem(SPOTIFY_USER_ID_KEY);
  } catch (error) {
    console.error('Error getting Spotify user ID:', error);
    return null;
  }
};

/**
 * Clear all Spotify tokens from secure storage
 */
export const clearSpotifyTokens = async () => {
  try {
    await AsyncStorage.multiRemove([
      SPOTIFY_TOKEN_KEY,
      SPOTIFY_REFRESH_TOKEN_KEY,
      SPOTIFY_EXPIRES_AT_KEY,
      SPOTIFY_USER_ID_KEY,
    ]);
    console.log('Spotify tokens cleared');
  } catch (error) {
    console.error('Error clearing Spotify tokens:', error);
    throw error;
  }
};
