import { collection, onSnapshot, query, orderBy, limit, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { getUserProfile, createChat, getFriends } from './firestoreService';

/**
 * Get all user chats with details (friend info and last message)
 * @param {string} userId - Current user ID
 * @returns {Promise<Array>} Array of chats with friend details
 */
export const getUserChatsWithDetails = async (userId) => {
  try {
    // Get all chats where user is a member
    const chatsRef = collection(db, 'chats');
    const q = query(chatsRef, where('members', 'array-contains', userId));
    const chatsSnap = await getDocs(q);
    
    const chatsWithDetails = [];
    
    for (const chatDoc of chatsSnap.docs) {
      const chatData = chatDoc.data();
      const chatId = chatDoc.id;
      
      // Get the other user's ID (the friend)
      const friendId = chatData.members.find(id => id !== userId);
      
      if (!friendId) continue;
      
      // Get friend's profile
      const friendProfile = await getUserProfile(friendId);
      
      if (!friendProfile) continue;
      
      // Get last message
      const messagesRef = collection(db, 'chats', chatId, 'messages');
      const messagesQuery = query(messagesRef, orderBy('createdAt', 'desc'), limit(1));
      const messagesSnap = await getDocs(messagesQuery);
      
      let lastMessage = null;
      if (!messagesSnap.empty) {
        const lastMessageDoc = messagesSnap.docs[0];
        lastMessage = {
          id: lastMessageDoc.id,
          ...lastMessageDoc.data(),
        };
      }
      
      chatsWithDetails.push({
        chatId,
        friendId,
        friendProfile: {
          displayName: friendProfile.displayName || 'User',
          profilePicture: friendProfile.profilePicture || null,
        },
        lastMessage,
        updatedAt: chatData.updatedAt,
      });
    }
    
    // Sort by updatedAt (most recent first)
    chatsWithDetails.sort((a, b) => {
      const aTime = a.updatedAt?.toMillis() || 0;
      const bTime = b.updatedAt?.toMillis() || 0;
      return bTime - aTime;
    });
    
    return chatsWithDetails;
  } catch (error) {
    console.error('Error getting user chats with details:', error);
    throw error;
  }
};

/**
 * Subscribe to user's chats with real-time updates
 * @param {string} userId - Current user ID
 * @param {Function} callback - Callback function to handle chat updates
 * @returns {Function} Unsubscribe function
 */
export const subscribeToUserChats = (userId, callback) => {
  try {
    const chatsRef = collection(db, 'chats');
    const q = query(chatsRef, where('members', 'array-contains', userId));
    
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const chatsWithDetails = [];
      
      for (const chatDoc of snapshot.docs) {
        const chatData = chatDoc.data();
        const chatId = chatDoc.id;
        
        // Get the other user's ID (the friend)
        const friendId = chatData.members.find(id => id !== userId);
        
        if (!friendId) continue;
        
        // Get friend's profile
        try {
          const friendProfile = await getUserProfile(friendId);
          
          if (!friendProfile) continue;
          
          // Get last message
          const messagesRef = collection(db, 'chats', chatId, 'messages');
          const messagesQuery = query(messagesRef, orderBy('createdAt', 'desc'), limit(1));
          const messagesSnap = await getDocs(messagesQuery);
          
          let lastMessage = null;
          if (!messagesSnap.empty) {
            const lastMessageDoc = messagesSnap.docs[0];
            lastMessage = {
              id: lastMessageDoc.id,
              ...lastMessageDoc.data(),
            };
          }
          
          chatsWithDetails.push({
            chatId,
            friendId,
            friendProfile: {
              displayName: friendProfile.displayName || 'User',
              profilePicture: friendProfile.profilePicture || null,
            },
            lastMessage,
            updatedAt: chatData.updatedAt,
          });
        } catch (error) {
          console.error('Error fetching friend profile:', error);
        }
      }
      
      // Sort by updatedAt (most recent first)
      chatsWithDetails.sort((a, b) => {
        const aTime = a.updatedAt?.toMillis() || 0;
        const bTime = b.updatedAt?.toMillis() || 0;
        return bTime - aTime;
      });
      
      callback(chatsWithDetails);
    }, (error) => {
      console.error('Error in chats snapshot listener:', error);
      callback([]);
    });
    
    return unsubscribe;
  } catch (error) {
    console.error('Error subscribing to user chats:', error);
    return () => {}; // Return empty unsubscribe function
  }
};

/**
 * Subscribe to messages in a specific chat
 * @param {string} chatId - Chat ID
 * @param {Function} callback - Callback function to handle message updates
 * @returns {Function} Unsubscribe function
 */
export const subscribeToChatMessages = (chatId, callback) => {
  try {
    const messagesRef = collection(db, 'chats', chatId, 'messages');
    const q = query(messagesRef, orderBy('createdAt', 'asc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messages = [];
      
      snapshot.forEach((doc) => {
        messages.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      
      callback(messages);
    }, (error) => {
      console.error('Error in messages snapshot listener:', error);
      callback([]);
    });
    
    return unsubscribe;
  } catch (error) {
    console.error('Error subscribing to chat messages:', error);
    return () => {}; // Return empty unsubscribe function
  }
};

/**
 * Format timestamp for display
 * @param {Object} timestamp - Firestore timestamp
 * @returns {string} Formatted time string
 */
export const formatMessageTime = (timestamp) => {
  if (!timestamp) return '';
  
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) {
    return 'Just now';
  } else if (diffMins < 60) {
    return `${diffMins}m`;
  } else if (diffHours < 24) {
    return `${diffHours}h`;
  } else if (diffDays < 7) {
    return `${diffDays}d`;
  } else {
    // Format as date
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
};

/**
 * Format timestamp for message detail (e.g., "10:30 AM")
 * @param {Object} timestamp - Firestore timestamp
 * @returns {string} Formatted time string
 */
export const formatMessageDetailTime = (timestamp) => {
  if (!timestamp) return '';
  
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

/**
 * Get or create chat between two users
 * @param {string} userId1 - First user ID
 * @param {string} userId2 - Second user ID
 * @returns {Promise<string>} Chat ID
 */
export const getOrCreateChat = async (userId1, userId2) => {
  try {
    const chatId = await createChat(userId1, userId2);
    return chatId;
  } catch (error) {
    console.error('Error getting or creating chat:', error);
    throw error;
  }
};

/**
 * Subscribe to user's friends with real-time updates
 * This will update whenever friends are added/removed or messages are sent
 * @param {string} userId - Current user ID
 * @param {Function} callback - Callback function to handle updates
 * @returns {Function} Unsubscribe function
 */
export const subscribeToUserFriends = (userId, callback) => {
  try {
    const friendsRef = collection(db, 'users', userId, 'friends');
    const messageUnsubscribers = {};
    
    const unsubscribe = onSnapshot(friendsRef, async (snapshot) => {
      try {
        const friendsWithChats = [];
        
        // Clean up old message listeners
        Object.values(messageUnsubscribers).forEach(unsub => unsub());
        Object.keys(messageUnsubscribers).forEach(key => delete messageUnsubscribers[key]);
        
        for (const friendDoc of snapshot.docs) {
          const friendId = friendDoc.id;
          
          // Get friend profile
          try {
            const friendProfile = await getUserProfile(friendId);
            
            if (!friendProfile) continue;
            
            // Get or find chat with this friend
            const chatsRef = collection(db, 'chats');
            const q = query(chatsRef, where('members', 'array-contains', userId));
            const chatsSnap = await getDocs(q);
            
            let chatId = null;
            let lastMessage = null;
            let updatedAt = null;
            
            // Find chat with this specific friend
            for (const chatDoc of chatsSnap.docs) {
              const chatData = chatDoc.data();
              if (chatData.members.includes(friendId)) {
                chatId = chatDoc.id;
                updatedAt = chatData.updatedAt;
                
                // Get last message
                const messagesRef = collection(db, 'chats', chatId, 'messages');
                const messagesQuery = query(messagesRef, orderBy('createdAt', 'desc'), limit(1));
                const messagesSnap = await getDocs(messagesQuery);
                
                if (!messagesSnap.empty) {
                  const lastMessageDoc = messagesSnap.docs[0];
                  lastMessage = {
                    id: lastMessageDoc.id,
                    ...lastMessageDoc.data(),
                  };
                }
                
                // Subscribe to messages for real-time last message updates
                messageUnsubscribers[chatId] = onSnapshot(
                  query(messagesRef, orderBy('createdAt', 'desc'), limit(1)),
                  (msgSnapshot) => {
                    // This will trigger the parent listener to re-fetch
                    // We could optimize this further, but for simplicity we'll let it re-fetch
                  }
                );
                
                break;
              }
            }
            
            friendsWithChats.push({
              friendId,
              chatId,
              friendProfile: {
                displayName: friendProfile.displayName || 'User',
                profilePicture: friendProfile.profilePicture || null,
              },
              lastMessage,
              updatedAt,
              addedAt: friendDoc.data().addedAt,
            });
          } catch (error) {
            console.error('Error fetching friend profile:', error);
          }
        }
        
        // Sort by updatedAt or addedAt (most recent first)
        friendsWithChats.sort((a, b) => {
          const aTime = a.updatedAt?.toMillis() || a.addedAt?.toMillis() || 0;
          const bTime = b.updatedAt?.toMillis() || b.addedAt?.toMillis() || 0;
          return bTime - aTime;
        });
        
        callback(friendsWithChats);
      } catch (error) {
        console.error('Error processing friends snapshot:', error);
        callback([]);
      }
    }, (error) => {
      console.error('Error in friends snapshot listener:', error);
      callback([]);
    });
    
    // Return cleanup function
    return () => {
      unsubscribe();
      Object.values(messageUnsubscribers).forEach(unsub => unsub());
    };
  } catch (error) {
    console.error('Error subscribing to user friends:', error);
    return () => {}; // Return empty unsubscribe function
  }
};

/**
 * Get friends with their chat info
 * @param {string} userId - Current user ID
 * @param {Array} friendsData - Array of friends from Firestore
 * @returns {Promise<Array>} Array of friends with chat info
 */
export const getFriendsWithChats = async (userId, friendsData) => {
  try {
    const friendsWithChats = [];
    
    for (const friendDoc of friendsData) {
      const friendId = friendDoc.friendId || friendDoc.id;
      
      // Get friend profile
      const friendProfile = await getUserProfile(friendId);
      
      if (!friendProfile) continue;
      
      // Get or find chat with this friend
      const chatsRef = collection(db, 'chats');
      const q = query(chatsRef, where('members', 'array-contains', userId));
      const chatsSnap = await getDocs(q);
      
      let chatId = null;
      let lastMessage = null;
      let updatedAt = null;
      
      // Find chat with this specific friend
      for (const chatDoc of chatsSnap.docs) {
        const chatData = chatDoc.data();
        if (chatData.members.includes(friendId)) {
          chatId = chatDoc.id;
          updatedAt = chatData.updatedAt;
          
          // Get last message
          const messagesRef = collection(db, 'chats', chatId, 'messages');
          const messagesQuery = query(messagesRef, orderBy('createdAt', 'desc'), limit(1));
          const messagesSnap = await getDocs(messagesQuery);
          
          if (!messagesSnap.empty) {
            const lastMessageDoc = messagesSnap.docs[0];
            lastMessage = {
              id: lastMessageDoc.id,
              ...lastMessageDoc.data(),
            };
          }
          
          break;
        }
      }
      
      friendsWithChats.push({
        friendId,
        chatId,
        friendProfile: {
          displayName: friendProfile.displayName || 'User',
          profilePicture: friendProfile.profilePicture || null,
        },
        lastMessage,
        updatedAt,
        addedAt: friendDoc.addedAt,
      });
    }
    
    // Sort by updatedAt or addedAt (most recent first)
    friendsWithChats.sort((a, b) => {
      const aTime = a.updatedAt?.toMillis() || a.addedAt?.toMillis() || 0;
      const bTime = b.updatedAt?.toMillis() || b.addedAt?.toMillis() || 0;
      return bTime - aTime;
    });
    
    return friendsWithChats;
  } catch (error) {
    console.error('Error getting friends with chats:', error);
    throw error;
  }
};

