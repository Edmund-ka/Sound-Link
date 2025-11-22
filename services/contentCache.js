import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Simple caching service for Spotify content
 * Helps reduce API calls and improve performance
 */

const CACHE_PREFIX = 'content_cache_';
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

/**
 * Get cached data if it exists and is not expired
 * @param {string} key - Cache key
 * @returns {Promise<any|null>} Cached data or null
 */
export const getCachedData = async (key) => {
  try {
    const cacheKey = CACHE_PREFIX + key;
    const cached = await AsyncStorage.getItem(cacheKey);
    
    if (!cached) {
      return null;
    }
    
    const { data, timestamp } = JSON.parse(cached);
    const now = Date.now();
    
    // Check if cache is expired
    if (now - timestamp > CACHE_DURATION) {
      // Remove expired cache
      await AsyncStorage.removeItem(cacheKey);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error('Error getting cached data:', error);
    return null;
  }
};

/**
 * Set cached data with timestamp
 * @param {string} key - Cache key
 * @param {any} data - Data to cache
 * @returns {Promise<void>}
 */
export const setCachedData = async (key, data) => {
  try {
    const cacheKey = CACHE_PREFIX + key;
    const cacheData = {
      data,
      timestamp: Date.now(),
    };
    
    await AsyncStorage.setItem(cacheKey, JSON.stringify(cacheData));
  } catch (error) {
    console.error('Error setting cached data:', error);
  }
};

/**
 * Clear specific cache entry
 * @param {string} key - Cache key
 * @returns {Promise<void>}
 */
export const clearCachedData = async (key) => {
  try {
    const cacheKey = CACHE_PREFIX + key;
    await AsyncStorage.removeItem(cacheKey);
  } catch (error) {
    console.error('Error clearing cached data:', error);
  }
};

/**
 * Clear all cached content
 * @returns {Promise<void>}
 */
export const clearAllCache = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const cacheKeys = keys.filter(key => key.startsWith(CACHE_PREFIX));
    await AsyncStorage.multiRemove(cacheKeys);
    console.log('All cache cleared');
  } catch (error) {
    console.error('Error clearing all cache:', error);
  }
};

/**
 * Fetch data with caching
 * @param {string} cacheKey - Cache key
 * @param {Function} fetchFunction - Function that fetches the data
 * @returns {Promise<any>} Data (from cache or fresh)
 */
export const fetchWithCache = async (cacheKey, fetchFunction) => {
  // Try to get from cache first
  const cached = await getCachedData(cacheKey);
  if (cached) {
    console.log(`Cache hit for: ${cacheKey}`);
    return cached;
  }
  
  // Cache miss, fetch fresh data
  console.log(`Cache miss for: ${cacheKey}, fetching...`);
  const data = await fetchFunction();
  
  // Cache the data
  await setCachedData(cacheKey, data);
  
  return data;
};

