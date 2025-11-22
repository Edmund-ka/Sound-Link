import {
    addDoc,
    arrayRemove,
    arrayUnion,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    limit,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
    where,
    increment
} from 'firebase/firestore';
import { db } from '../utils/firebase';

/**
 * Create or update user profile
 * @param {string} uid - User ID
 * @param {Object} userData - User profile data
 * @param {string} userData.displayName - Display name
 * @param {string} userData.photoURL - Profile photo URL
 * @param {string} userData.favoriteGenre - Favorite music genre
 * @param {string} userData.campus - Campus location
 */
export const createUserProfile = async (uid, userData) => {
  try {
    const userRef = doc(db, 'users', uid);
    await setDoc(userRef, {
      ...userData,
      linked: {
        spotify: {
          connected: false,
        },
      },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }, { merge: true });
    console.log('User profile created:', uid);
  } catch (error) {
    console.error('Error creating user profile:', error);
    throw error;
  }
};

/**
 * Link Spotify account to user
 * @param {string} uid - User ID
 * @param {Object} spotifyData - Spotify connection data
 * @param {string} spotifyData.spotifyUserId - Spotify user ID
 * @param {string[]} spotifyData.scopes - Granted scopes
 * @param {string} spotifyData.accessToken - Access token (stored securely)
 * @param {string} spotifyData.refreshToken - Refresh token (stored securely)
 * @param {number} spotifyData.expiresIn - Token expiration time
 */
export const linkSpotifyAccount = async (uid, spotifyData) => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      'linked.spotify': {
        connected: true,
        spotifyUserId: spotifyData.spotifyUserId,
        scopes: spotifyData.scopes,
        connectedAt: serverTimestamp(),
        expiresAt: new Date(Date.now() + spotifyData.expiresIn * 1000),
      },
      updatedAt: serverTimestamp(),
    });
    console.log('Spotify account linked:', uid);
  } catch (error) {
    console.error('Error linking Spotify account:', error);
    throw error;
  }
};

/**
 * Unlink Spotify account from user
 * @param {string} uid - User ID
 */
export const unlinkSpotifyAccount = async (uid) => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      'linked.spotify': {
        connected: false,
        spotifyUserId: null,
        scopes: [],
        disconnectedAt: serverTimestamp(),
      },
      updatedAt: serverTimestamp(),
    });
    console.log('Spotify account unlinked:', uid);
  } catch (error) {
    console.error('Error unlinking Spotify account:', error);
    throw error;
  }
};

/**
 * Create or update music profile for user
 * @param {string} uid - User ID
 * @param {Object} musicData - Music profile data
 * @param {Array} musicData.topArtists - Top artists array
 * @param {Array} musicData.topTracks - Top tracks array
 * @param {string[]} musicData.genres - Favorite genres
 */
export const updateMusicProfile = async (uid, musicData) => {
  try {
    const profileRef = doc(db, 'users', uid, 'musicProfile', 'profile');
    await setDoc(profileRef, {
      ...musicData,
      lastSync: serverTimestamp(),
    }, { merge: true });
    console.log('Music profile updated:', uid);
  } catch (error) {
    console.error('Error updating music profile:', error);
    throw error;
  }
};

/**
 * Get user profile
 * @param {string} uid - User ID
 * @returns {Promise<Object>} User profile data
 */
export const getUserProfile = async (uid) => {
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      return userSnap.data();
    } else {
      console.log('User not found:', uid);
      return null;
    }
  } catch (error) {
    console.error('Error getting user profile:', error);
    throw error;
  }
};

/**
 * Get music profile for user
 * @param {string} uid - User ID
 * @returns {Promise<Object>} Music profile data
 */
export const getMusicProfile = async (uid) => {
  try {
    const profileRef = doc(db, 'users', uid, 'musicProfile', 'profile');
    const profileSnap = await getDoc(profileRef);
    
    if (profileSnap.exists()) {
      return profileSnap.data();
    } else {
      console.log('Music profile not found for user:', uid);
      return null;
    }
  } catch (error) {
    console.error('Error getting music profile:', error);
    throw error;
  }
};

/**
 * Create a new chat between two users
 * @param {string} userA - First user ID
 * @param {string} userB - Second user ID
 * @returns {Promise<string>} Chat ID
 */
export const createChat = async (userA, userB) => {
  try {
    // Check if chat already exists
    const chatsRef = collection(db, 'chats');
    const q = query(
      chatsRef,
      where('members', 'array-contains', userA)
    );
    const existingChats = await getDocs(q);
    
    // Check if a chat with both users already exists
    for (const chatDoc of existingChats.docs) {
      const chatData = chatDoc.data();
      if (chatData.members.includes(userB)) {
        return chatDoc.id; // Return existing chat ID
      }
    }
    
    // Create new chat
    const newChatRef = await addDoc(collection(db, 'chats'), {
      members: [userA, userB],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    
    console.log('Chat created:', newChatRef.id);
    return newChatRef.id;
  } catch (error) {
    console.error('Error creating chat:', error);
    throw error;
  }
};

/**
 * Send a message in a chat
 * @param {string} chatId - Chat ID
 * @param {string} from - Sender user ID
 * @param {string} text - Message text
 * @param {Object} trackShare - Optional track share data
 * @returns {Promise<string>} Message ID
 */
export const sendMessage = async (chatId, from, text, trackShare = null) => {
  try {
    const messagesRef = collection(db, 'chats', chatId, 'messages');
    const messageRef = await addDoc(messagesRef, {
      from,
      text,
      trackShare: trackShare || null,
      createdAt: serverTimestamp(),
    });
    
    // Update chat's updatedAt timestamp
    const chatRef = doc(db, 'chats', chatId);
    await updateDoc(chatRef, {
      updatedAt: serverTimestamp(),
    });
    
    console.log('Message sent:', messageRef.id);
    return messageRef.id;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

/**
 * Get chat messages
 * @param {string} chatId - Chat ID
 * @param {number} limit - Number of messages to retrieve
 * @returns {Promise<Array>} Array of messages
 */
export const getChatMessages = async (chatId, limit = 50) => {
  try {
    // This is a basic implementation. For production, consider:
    // - Using onSnapshot for real-time updates
    // - Implementing pagination
    // - Adding message ordering
    
    const messagesRef = collection(db, 'chats', chatId, 'messages');
    const messagesSnap = await getDocs(messagesRef);
    
    const messages = [];
    messagesSnap.forEach((doc) => {
      messages.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    
    // Sort by createdAt descending (most recent first)
    messages.sort((a, b) => {
      const aTime = a.createdAt?.toMillis() || 0;
      const bTime = b.createdAt?.toMillis() || 0;
      return bTime - aTime;
    });
    
    return messages.slice(0, limit);
  } catch (error) {
    console.error('Error getting chat messages:', error);
    throw error;
  }
};

/**
 * Get user's chats
 * @param {string} uid - User ID
 * @returns {Promise<Array>} Array of chats
 */
export const getUserChats = async (uid) => {
  try {
    const chatsRef = collection(db, 'chats');
    const q = query(
      chatsRef,
      where('members', 'array-contains', uid)
    );
    const chatsSnap = await getDocs(q);
    
    const chats = [];
    chatsSnap.forEach((doc) => {
      chats.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    
    // Sort by updatedAt descending (most recent first)
    chats.sort((a, b) => {
      const aTime = a.updatedAt?.toMillis() || 0;
      const bTime = b.updatedAt?.toMillis() || 0;
      return bTime - aTime;
    });
    
    return chats;
  } catch (error) {
    console.error('Error getting user chats:', error);
    throw error;
  }
};

/**
 * Complete user profile setup
 * @param {string} uid - User ID
 * @param {Object} profileData - Profile setup data
 * @param {string} profileData.profilePicture - Profile picture URL (optional)
 * @param {string[]} profileData.favoriteGenres - Selected favorite genres
 */
export const completeProfileSetup = async (uid, profileData) => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      profileSetupCompleted: true,
      profilePicture: profileData.profilePicture || null,
      favoriteGenres: profileData.favoriteGenres || [],
      profileSetupCompletedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    console.log('Profile setup completed:', uid);
  } catch (error) {
    console.error('Error completing profile setup:', error);
    throw error;
  }
};

/**
 * Skip profile setup
 * @param {string} uid - User ID
 */
export const skipProfileSetup = async (uid) => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      profileSetupCompleted: true,
      profileSetupSkipped: true,
      profileSetupSkippedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    console.log('Profile setup skipped:', uid);
  } catch (error) {
    console.error('Error skipping profile setup:', error);
    throw error;
  }
};

/**
 * Update user profile picture
 * @param {string} uid - User ID
 * @param {string} pictureUrl - Profile picture URL
 */
export const updateProfilePicture = async (uid, pictureUrl) => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      profilePicture: pictureUrl,
      updatedAt: serverTimestamp(),
    });
    console.log('Profile picture updated:', uid);
  } catch (error) {
    console.error('Error updating profile picture:', error);
    throw error;
  }
};

/**
 * Get all users except the current user (for discovery/recommendations)
 * Only fetches public profile fields as enforced by Firestore security rules
 * @param {string} currentUserId - Current user ID to exclude
 * @returns {Promise<Array>} Array of user profiles with public fields
 */
export const getAllUsers = async (currentUserId) => {
  try {
    const usersRef = collection(db, 'users');
    const usersSnap = await getDocs(usersRef);
    
    const users = [];
    usersSnap.forEach((doc) => {
      // Filter out current user
      if (doc.id !== currentUserId) {
        const data = doc.data();
        users.push({
          id: doc.id,
          displayName: data.displayName || null,
          profilePicture: data.profilePicture || null,
          favoriteGenres: data.favoriteGenres || [],
          spotifyGenres: data.spotifyGenres || [],
          linked: {
            spotify: {
              connected: data.linked?.spotify?.connected || false,
            },
          },
          homeSnapshot: {
            topArtists: data.homeSnapshot?.topArtists?.slice(0, 10) || [], // Limit to 10 for comparison
          },
        });
      }
    });
    
    return users;
  } catch (error) {
    console.error('Error getting all users:', error);
    throw error;
  }
};

/**
 * Get users with Spotify connected
 * @param {string} currentUserId - Current user ID to exclude
 * @returns {Promise<Array>} Array of users with Spotify connected
 */
export const getUsersWithSpotify = async (currentUserId) => {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('linked.spotify.connected', '==', true));
    const usersSnap = await getDocs(q);
    
    const users = [];
    usersSnap.forEach((doc) => {
      // Filter out current user
      if (doc.id !== currentUserId) {
        const data = doc.data();
        users.push({
          id: doc.id,
          displayName: data.displayName || null,
          profilePicture: data.profilePicture || null,
          favoriteGenres: data.favoriteGenres || [],
          spotifyGenres: data.spotifyGenres || [],
          linked: {
            spotify: {
              connected: true,
            },
          },
          homeSnapshot: {
            topArtists: data.homeSnapshot?.topArtists?.slice(0, 10) || [],
          },
        });
      }
    });
    
    return users;
  } catch (error) {
    console.error('Error getting users with Spotify:', error);
    throw error;
  }
};

/**
 * Add a friend relationship
 * Also adds the user to excludedUsers to permanently exclude them from recommendations
 * @param {string} currentUserId - Current user ID
 * @param {string} friendUserId - User ID to add as friend
 */
export const addFriend = async (currentUserId, friendUserId) => {
  try {
    const friendRef = doc(db, 'users', currentUserId, 'friends', friendUserId);
    await setDoc(friendRef, {
      friendId: friendUserId,
      addedAt: serverTimestamp(),
    });
    
    // Also add to excludedUsers to permanently exclude from recommendations
    const excludedUserRef = doc(db, 'users', currentUserId, 'excludedUsers', friendUserId);
    await setDoc(excludedUserRef, {
      userId: friendUserId,
      excludedAt: serverTimestamp(),
    });
    
    console.log('Friend added:', friendUserId);
  } catch (error) {
    console.error('Error adding friend:', error);
    throw error;
  }
};

/**
 * Remove a friend relationship
 * @param {string} currentUserId - Current user ID
 * @param {string} friendUserId - User ID to remove as friend
 */
export const removeFriend = async (currentUserId, friendUserId) => {
  try {
    const friendRef = doc(db, 'users', currentUserId, 'friends', friendUserId);
    await deleteDoc(friendRef);
    console.log('Friend removed:', friendUserId);
  } catch (error) {
    console.error('Error removing friend:', error);
    throw error;
  }
};

/**
 * Check if two users are friends
 * @param {string} currentUserId - Current user ID
 * @param {string} friendUserId - User ID to check
 * @returns {Promise<boolean>} True if friends, false otherwise
 */
export const isFriend = async (currentUserId, friendUserId) => {
  try {
    const friendRef = doc(db, 'users', currentUserId, 'friends', friendUserId);
    const friendSnap = await getDoc(friendRef);
    return friendSnap.exists();
  } catch (error) {
    console.error('Error checking friend status:', error);
    throw error;
  }
};

/**
 * Get user's friends list
 * @param {string} uid - User ID
 * @returns {Promise<Array>} Array of friend user IDs
 */
export const getFriends = async (uid) => {
  try {
    const friendsRef = collection(db, 'users', uid, 'friends');
    const friendsSnap = await getDocs(friendsRef);
    
    const friends = [];
    friendsSnap.forEach((doc) => {
      friends.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    
    return friends;
  } catch (error) {
    console.error('Error getting friends:', error);
    throw error;
  }
};

/**
 * Get user's excluded users list (users permanently excluded from recommendations)
 * This includes both current friends and users who were previously added as friends
 * @param {string} uid - User ID
 * @returns {Promise<Array>} Array of excluded user IDs
 */
export const getExcludedUsers = async (uid) => {
  try {
    const excludedUsersRef = collection(db, 'users', uid, 'excludedUsers');
    const excludedUsersSnap = await getDocs(excludedUsersRef);
    
    const excludedUsers = [];
    excludedUsersSnap.forEach((doc) => {
      excludedUsers.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    
    return excludedUsers;
  } catch (error) {
    console.error('Error getting excluded users:', error);
    throw error;
  }
};

/**
 * PUBLIC GROUP CHATS
 */

/**
 * Create a new public group chat
 * @param {Object} chatData - Chat data
 * @param {string} chatData.name - Chat name
 * @param {string} chatData.description - Chat description
 * @param {string} chatData.genre - Primary genre for the chat
 * @param {string} chatData.createdBy - User ID of creator
 * @param {string} chatData.image - Optional image URL
 * @returns {Promise<string>} Chat ID
 */
export const createPublicChat = async (chatData) => {
  try {
    const newChatRef = await addDoc(collection(db, 'publicChats'), {
      name: chatData.name,
      description: chatData.description || '',
      genre: chatData.genre || 'general',
      memberCount: 1,
      createdBy: chatData.createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      isPublic: true,
      image: chatData.image || null,
      members: [chatData.createdBy],
    });
    
    console.log('Public chat created:', newChatRef.id);
    return newChatRef.id;
  } catch (error) {
    console.error('Error creating public chat:', error);
    throw error;
  }
};

/**
 * Get public group chats
 * @param {number} limitCount - Maximum number of chats to fetch
 * @returns {Promise<Array>} Array of public chats
 */
export const getPublicChats = async (limitCount = 20) => {
  try {
    const publicChatsRef = collection(db, 'publicChats');
    const q = query(
      publicChatsRef,
      where('isPublic', '==', true),
      orderBy('memberCount', 'desc'),
      limit(limitCount)
    );
    
    const snapshot = await getDocs(q);
    const chats = [];
    
    snapshot.forEach((doc) => {
      chats.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    
    return chats;
  } catch (error) {
    console.error('Error getting public chats:', error);
    throw error;
  }
};

/**
 * Get public chats by genre
 * @param {string} genre - Genre to filter by
 * @param {number} limitCount - Maximum number of chats to fetch
 * @returns {Promise<Array>} Array of public chats
 */
export const getPublicChatsByGenre = async (genre, limitCount = 20) => {
  try {
    const publicChatsRef = collection(db, 'publicChats');
    const q = query(
      publicChatsRef,
      where('isPublic', '==', true),
      where('genre', '==', genre),
      orderBy('memberCount', 'desc'),
      limit(limitCount)
    );
    
    const snapshot = await getDocs(q);
    const chats = [];
    
    snapshot.forEach((doc) => {
      chats.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    
    return chats;
  } catch (error) {
    console.error('Error getting public chats by genre:', error);
    throw error;
  }
};

/**
 * Join a public group chat
 * @param {string} userId - User ID
 * @param {string} chatId - Chat ID
 * @returns {Promise<void>}
 */
export const joinPublicChat = async (userId, chatId) => {
  try {
    const chatRef = doc(db, 'publicChats', chatId);
    
    await updateDoc(chatRef, {
      members: arrayUnion(userId),
      memberCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    
    console.log('User joined public chat:', chatId);
  } catch (error) {
    console.error('Error joining public chat:', error);
    throw error;
  }
};

/**
 * Leave a public group chat
 * @param {string} userId - User ID
 * @param {string} chatId - Chat ID
 * @returns {Promise<void>}
 */
export const leavePublicChat = async (userId, chatId) => {
  try {
    const chatRef = doc(db, 'publicChats', chatId);
    
    await updateDoc(chatRef, {
      members: arrayRemove(userId),
      memberCount: increment(-1),
      updatedAt: serverTimestamp(),
    });
    
    console.log('User left public chat:', chatId);
  } catch (error) {
    console.error('Error leaving public chat:', error);
    throw error;
  }
};

/**
 * Check if user is member of a public chat
 * @param {string} userId - User ID
 * @param {string} chatId - Chat ID
 * @returns {Promise<boolean>} True if user is member
 */
export const isPublicChatMember = async (userId, chatId) => {
  try {
    const chatRef = doc(db, 'publicChats', chatId);
    const chatSnap = await getDoc(chatRef);
    
    if (!chatSnap.exists()) {
      return false;
    }
    
    const chatData = chatSnap.data();
    return chatData.members?.includes(userId) || false;
  } catch (error) {
    console.error('Error checking public chat membership:', error);
    throw error;
  }
};
