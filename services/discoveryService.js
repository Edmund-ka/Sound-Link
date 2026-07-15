// Logic for recommending friends — no UI here, just functions

import { getAllUsers, getUserProfile, getExcludedUsers } from './firestoreService.js';
import { extractNormalizedGenres } from '../constants/Genres.js';

// Returns popular genres if the user has none saved
export const getDefaultGenres = () => {
  return ['pop', 'hip-hop', 'rock', 'r&b', 'electronic', 'indie', 'latin', 'dance'];
};

// Combines Spotify genres + signup genres into one ranked list
// Spotify counts more (70%), signup genres less (30%)
export const getUserWeightedGenres = (userData) => {
  const spotifyGenres = userData.spotifyGenres || [];
  const favoriteGenres = userData.favoriteGenres || [];
  
  // Clean up Spotify genre names so they match our list
  const normalizedSpotifyGenres = extractNormalizedGenres(spotifyGenres);
  
  // Map stores: genre name → score
  const genreWeights = new Map();
  
  // Add Spotify genres (worth 0.7 each)
  normalizedSpotifyGenres.forEach(genre => {
    genreWeights.set(genre, (genreWeights.get(genre) || 0) + 0.7);
  });
  
  // Add signup genres (worth 0.3 each)
  favoriteGenres.forEach(genre => {
    genreWeights.set(genre, (genreWeights.get(genre) || 0) + 0.3);
  });
  
  // Sort highest score first, keep just the genre names
  const sortedGenres = Array.from(genreWeights.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([genre]) => genre);
  
  // Return top 10, or defaults if empty
  const result = sortedGenres.slice(0, 10);
  return result.length > 0 ? result : getDefaultGenres();
};

// Scores how similar two users' music taste is (0–100)
export const calculateSimilarityScore = (userA, userB) => {
  let score = 0;
  let maxScore = 0;

  const userAGenres = {
    signup: userA.favoriteGenres || [],
    spotify: userA.spotifyGenres || [],
  };
  
  const userBGenres = {
    signup: userB.favoriteGenres || [],
    spotify: userB.spotifyGenres || [],
  };

  // Compare Spotify genres (70% of score)
  if (userAGenres.spotify.length > 0 && userBGenres.spotify.length > 0) {
    // Count how many genres both users share
    const spotifyMatches = userAGenres.spotify.filter(genre => 
      userBGenres.spotify.includes(genre)
    ).length;
    const spotifyTotal = Math.max(userAGenres.spotify.length, userBGenres.spotify.length);
    const spotifySimilarity = spotifyTotal > 0 ? (spotifyMatches / spotifyTotal) * 100 : 0;
    score += spotifySimilarity * 0.7;
    maxScore += 100 * 0.7;
  } else if (userAGenres.spotify.length === 0 && userBGenres.spotify.length === 0) {
    maxScore += 100 * 0.7;
  }

  // Compare signup genres (30% of score)
  if (userAGenres.signup.length > 0 && userBGenres.signup.length > 0) {
    const signupMatches = userAGenres.signup.filter(genre => 
      userBGenres.signup.includes(genre)
    ).length;
    const signupTotal = Math.max(userAGenres.signup.length, userBGenres.signup.length);
    const signupSimilarity = signupTotal > 0 ? (signupMatches / signupTotal) * 100 : 0;
    score += signupSimilarity * 0.3;
    maxScore += 100 * 0.3;
  } else if (userAGenres.signup.length === 0 && userBGenres.signup.length === 0) {
    maxScore += 100 * 0.3;
  }

  // Bonus points if they like the same top artists
  const userATopArtists = userA.homeSnapshot?.topArtists || [];
  const userBTopArtists = userB.homeSnapshot?.topArtists || [];
  
  if (userATopArtists.length > 0 && userBTopArtists.length > 0) {
    // Set makes looking up IDs faster
    const userAArtistIds = new Set(userATopArtists.map(artist => artist.id));
    const matchingArtists = userBTopArtists.filter(artist => 
      userAArtistIds.has(artist.id)
    ).length;
    const maxArtists = Math.min(userATopArtists.length, userBTopArtists.length);
    if (maxArtists > 0) {
      const artistBonus = (matchingArtists / maxArtists) * 15;
      score += artistBonus;
    }
  }

  // Scale score to 0–100
  if (maxScore > 0) {
    score = Math.min(100, (score / maxScore) * 100);
  }

  // Round to 2 decimals
  return Math.round(score * 100) / 100;
};

// Main function: get top recommended friends for the current user
export const getRecommendedUsers = async (currentUserId, limit = 10) => {
  try {
    // Get the current user's profile
    const currentUserProfile = await getUserProfile(currentUserId);
    if (!currentUserProfile) {
      console.log('Current user profile not found');
      return [];
    }

    // Get everyone else
    const allUsers = await getAllUsers(currentUserId);

    if (allUsers.length === 0) {
      return [];
    }

    // Don't recommend people who are already friends
    const excludedUsers = await getExcludedUsers(currentUserId);
    const excludedUserIds = new Set(excludedUsers.map(excluded => excluded.id));

    // Remove excluded users
    const usersToRecommend = allUsers.filter(user => !excludedUserIds.has(user.id));

    if (usersToRecommend.length === 0) {
      return [];
    }

    // Add a similarity score to each user
    const usersWithScores = usersToRecommend.map(user => {
      const similarityScore = calculateSimilarityScore(currentUserProfile, user);
      return {
        ...user, // copy all user fields
        similarityScore,
      };
    });

    // Sort: Spotify users first, then highest score first
    usersWithScores.sort((a, b) => {
      const aHasSpotify = a.linked?.spotify?.connected || false;
      const bHasSpotify = b.linked?.spotify?.connected || false;

      if (aHasSpotify && !bHasSpotify) return -1;
      if (!aHasSpotify && bHasSpotify) return 1;

      return b.similarityScore - a.similarityScore;
    });

    // Return only the top N people
    return usersWithScores.slice(0, limit);
  } catch (error) {
    console.error('Error getting recommended users:', error);
    throw error;
  }
};
