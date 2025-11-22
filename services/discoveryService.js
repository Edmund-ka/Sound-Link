import { getAllUsers, getUserProfile, getExcludedUsers } from './firestoreService.js';
import { extractNormalizedGenres } from '../constants/Genres.js';

/**
 * Get default popular genres when user has no genres selected
 * @returns {Array<string>} Array of popular genre IDs
 */
export const getDefaultGenres = () => {
  return ['pop', 'hip-hop', 'rock', 'r&b', 'electronic', 'indie', 'latin', 'dance'];
};

/**
 * Get user's weighted genres (70% Spotify, 30% signup)
 * Normalizes Spotify genres to match our genre list
 * Falls back to default genres if user has none
 * @param {Object} userData - User profile data
 * @returns {Array<string>} Array of weighted genre IDs
 */
export const getUserWeightedGenres = (userData) => {
  const spotifyGenres = userData.spotifyGenres || [];
  const favoriteGenres = userData.favoriteGenres || [];
  
  // Normalize Spotify genres to match our genre list
  const normalizedSpotifyGenres = extractNormalizedGenres(spotifyGenres);
  
  // Weight: 70% Spotify, 30% signup
  // Create a map to count occurrences with weights
  const genreWeights = new Map();
  
  // Add Spotify genres with 0.7 weight
  normalizedSpotifyGenres.forEach(genre => {
    genreWeights.set(genre, (genreWeights.get(genre) || 0) + 0.7);
  });
  
  // Add signup genres with 0.3 weight
  favoriteGenres.forEach(genre => {
    genreWeights.set(genre, (genreWeights.get(genre) || 0) + 0.3);
  });
  
  // Sort by weight (descending) and return genre IDs
  const sortedGenres = Array.from(genreWeights.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([genre]) => genre);
  
  // Return top 10 genres, or default genres if none available
  const result = sortedGenres.slice(0, 10);
  return result.length > 0 ? result : getDefaultGenres();
};

/**
 * Calculate similarity score between two users based on their music preferences
 * Uses both favoriteGenres (signup) and spotifyGenres (Spotify data)
 * Weight: Spotify genres 70%, signup genres 30%
 * Bonus points for matching top artists if both have Spotify
 * @param {Object} userA - Current user profile
 * @param {Object} userB - Other user profile to compare
 * @returns {number} Similarity score (0-100)
 */
export const calculateSimilarityScore = (userA, userB) => {
  let score = 0;
  let maxScore = 0;

  // Get genres from both sources
  const userAGenres = {
    signup: userA.favoriteGenres || [],
    spotify: userA.spotifyGenres || [],
  };
  
  const userBGenres = {
    signup: userB.favoriteGenres || [],
    spotify: userB.spotifyGenres || [],
  };

  // Calculate Spotify genre similarity (70% weight)
  if (userAGenres.spotify.length > 0 && userBGenres.spotify.length > 0) {
    const spotifyMatches = userAGenres.spotify.filter(genre => 
      userBGenres.spotify.includes(genre)
    ).length;
    const spotifyTotal = Math.max(userAGenres.spotify.length, userBGenres.spotify.length);
    const spotifySimilarity = spotifyTotal > 0 ? (spotifyMatches / spotifyTotal) * 100 : 0;
    score += spotifySimilarity * 0.7;
    maxScore += 100 * 0.7;
  } else if (userAGenres.spotify.length === 0 && userBGenres.spotify.length === 0) {
    // Neither has Spotify genres, so no Spotify genre score
    maxScore += 100 * 0.7; // Still count towards max for normalization
  }

  // Calculate signup genre similarity (30% weight)
  if (userAGenres.signup.length > 0 && userBGenres.signup.length > 0) {
    const signupMatches = userAGenres.signup.filter(genre => 
      userBGenres.signup.includes(genre)
    ).length;
    const signupTotal = Math.max(userAGenres.signup.length, userBGenres.signup.length);
    const signupSimilarity = signupTotal > 0 ? (signupMatches / signupTotal) * 100 : 0;
    score += signupSimilarity * 0.3;
    maxScore += 100 * 0.3;
  } else if (userAGenres.signup.length === 0 && userBGenres.signup.length === 0) {
    // Neither has signup genres
    maxScore += 100 * 0.3;
  }

  // Bonus: Matching top artists (if both have Spotify data)
  const userATopArtists = userA.homeSnapshot?.topArtists || [];
  const userBTopArtists = userB.homeSnapshot?.topArtists || [];
  
  if (userATopArtists.length > 0 && userBTopArtists.length > 0) {
    const userAArtistIds = new Set(userATopArtists.map(artist => artist.id));
    const matchingArtists = userBTopArtists.filter(artist => 
      userAArtistIds.has(artist.id)
    ).length;
    const maxArtists = Math.min(userATopArtists.length, userBTopArtists.length);
    if (maxArtists > 0) {
      const artistBonus = (matchingArtists / maxArtists) * 15; // Up to 15 bonus points
      score += artistBonus;
    }
  }

  // Normalize to 0-100 range
  if (maxScore > 0) {
    score = Math.min(100, (score / maxScore) * 100);
  }

  // Round to 2 decimal places
  return Math.round(score * 100) / 100;
};

/**
 * Get recommended users based on similarity scores
 * Prioritizes Spotify-connected users, then sorts by similarity score
 * @param {string} currentUserId - Current user ID
 * @param {number} limit - Maximum number of users to return (default: 10)
 * @returns {Promise<Array>} Array of recommended users with similarity scores
 */
export const getRecommendedUsers = async (currentUserId, limit = 10) => {
  try {
    // Get current user profile for comparison
    const currentUserProfile = await getUserProfile(currentUserId);
    if (!currentUserProfile) {
      console.log('Current user profile not found');
      return [];
    }

    // Get all other users
    const allUsers = await getAllUsers(currentUserId);

    if (allUsers.length === 0) {
      return [];
    }

    // Get current user's excluded users list (permanently excluded from recommendations)
    // This includes both current friends and users who were previously added as friends
    const excludedUsers = await getExcludedUsers(currentUserId);
    const excludedUserIds = new Set(excludedUsers.map(excluded => excluded.id));

    // Filter out excluded users from recommendations
    const usersToRecommend = allUsers.filter(user => !excludedUserIds.has(user.id));

    if (usersToRecommend.length === 0) {
      return [];
    }

    // Calculate similarity scores for each user
    const usersWithScores = usersToRecommend.map(user => {
      const similarityScore = calculateSimilarityScore(currentUserProfile, user);
      return {
        ...user,
        similarityScore,
      };
    });

    // Sort: Spotify-connected first, then by similarity score (descending)
    usersWithScores.sort((a, b) => {
      const aHasSpotify = a.linked?.spotify?.connected || false;
      const bHasSpotify = b.linked?.spotify?.connected || false;

      // If one has Spotify and the other doesn't, prioritize Spotify
      if (aHasSpotify && !bHasSpotify) return -1;
      if (!aHasSpotify && bHasSpotify) return 1;

      // If both have same Spotify status, sort by similarity score
      return b.similarityScore - a.similarityScore;
    });

    // Return top N users
    return usersWithScores.slice(0, limit);
  } catch (error) {
    console.error('Error getting recommended users:', error);
    throw error;
  }
};

