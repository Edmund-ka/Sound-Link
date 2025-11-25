import { collection, onSnapshot, query, orderBy, limit, where, getDocs, doc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { getUserProfile } from './firestoreService';

/**
 * Subscribe to user's group chats with real-time updates
 * @param {string} userId - Current user ID
 * @param {Function} callback - Callback function to handle chat updates
 * @returns {Function} Unsubscribe function
 */
export const subscribeToUserGroupChats = (userId, callback) => {
  try {
    // Subscribe to both public and private chats
    const publicChatsRef = collection(db, 'publicChats');
    const privateChatsRef = collection(db, 'privateChats');
    
    // Simplified queries without orderBy to avoid index requirement
    const publicQuery = query(
      publicChatsRef,
      where('members', 'array-contains', userId)
    );
    
    const privateQuery = query(
      privateChatsRef,
      where('members', 'array-contains', userId)
    );
    
    let publicChats = [];
    let privateChats = [];
    let hasPublicError = false;
    let hasPrivateError = false;
    
    const sendUpdate = () => {
      // Combine and sort by updatedAt
      const allChats = [...publicChats, ...privateChats].sort((a, b) => {
        const aTime = a.updatedAt?.toMillis() || 0;
        const bTime = b.updatedAt?.toMillis() || 0;
        return bTime - aTime;
      });
      
      callback(allChats);
    };
    
    // Subscribe to public chats
    const unsubPublic = onSnapshot(publicQuery, async (snapshot) => {
      try {
        publicChats = [];
        hasPublicError = false;
        
        for (const chatDoc of snapshot.docs) {
          const chatData = chatDoc.data();
          
          // Get last message
          let lastMessage = null;
          try {
            const messagesRef = collection(db, 'publicChats', chatDoc.id, 'messages');
            const messagesQuery = query(messagesRef, orderBy('createdAt', 'desc'), limit(1));
            const messagesSnap = await getDocs(messagesQuery);
            
            if (!messagesSnap.empty) {
              const lastMessageDoc = messagesSnap.docs[0];
              lastMessage = {
                id: lastMessageDoc.id,
                ...lastMessageDoc.data(),
              };
            }
          } catch (msgError) {
            // Silently handle - likely no messages yet or permission timing issue
            // This is normal for newly created groups
          }
          
          publicChats.push({
            id: chatDoc.id,
            ...chatData,
            lastMessage,
            isPublic: true,
          });
        }
        
        sendUpdate();
      } catch (error) {
        console.error('Error processing public chats:', error);
        hasPublicError = true;
        sendUpdate();
      }
    }, (error) => {
      console.error('Error in public chats snapshot listener:', error);
      hasPublicError = true;
      sendUpdate();
    });
    
    // Subscribe to private chats
    const unsubPrivate = onSnapshot(privateQuery, async (snapshot) => {
      try {
        privateChats = [];
        hasPrivateError = false;
        
        for (const chatDoc of snapshot.docs) {
          const chatData = chatDoc.data();
          
          // Get last message
          let lastMessage = null;
          try {
            const messagesRef = collection(db, 'privateChats', chatDoc.id, 'messages');
            const messagesQuery = query(messagesRef, orderBy('createdAt', 'desc'), limit(1));
            const messagesSnap = await getDocs(messagesQuery);
            
            if (!messagesSnap.empty) {
              const lastMessageDoc = messagesSnap.docs[0];
              lastMessage = {
                id: lastMessageDoc.id,
                ...lastMessageDoc.data(),
              };
            }
          } catch (msgError) {
            // Silently handle - likely no messages yet or permission timing issue
            // This is normal for newly created groups
          }
          
          privateChats.push({
            id: chatDoc.id,
            ...chatData,
            lastMessage,
            isPublic: false,
          });
        }
        
        sendUpdate();
      } catch (error) {
        console.error('Error processing private chats:', error);
        hasPrivateError = true;
        sendUpdate();
      }
    }, (error) => {
      console.error('Error in private chats snapshot listener:', error);
      hasPrivateError = true;
      // Even on error, send empty result to stop loading
      sendUpdate();
    });
    
    // Return cleanup function
    return () => {
      unsubPublic();
      unsubPrivate();
    };
  } catch (error) {
    console.error('Error subscribing to user group chats:', error);
    callback([]); // Send empty array to stop loading
    return () => {}; // Return empty unsubscribe function
  }
};

/**
 * Subscribe to messages in a group chat
 * @param {string} chatId - Chat ID
 * @param {boolean} isPublic - Whether it's a public chat
 * @param {Function} callback - Callback function to handle message updates
 * @returns {Function} Unsubscribe function
 */
export const subscribeToGroupChatMessages = (chatId, isPublic, callback) => {
  try {
    const collectionName = isPublic ? 'publicChats' : 'privateChats';
    const messagesRef = collection(db, collectionName, chatId, 'messages');
    const q = query(messagesRef, orderBy('createdAt', 'asc'));
    
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      try {
        const messages = [];
        
        for (const messageDoc of snapshot.docs) {
          const messageData = messageDoc.data();
          
          // Get sender profile for display name
          const senderProfile = await getUserProfile(messageData.from);
          
          messages.push({
            id: messageDoc.id,
            ...messageData,
            senderName: senderProfile?.displayName || 'User',
            senderImage: senderProfile?.profilePicture || null,
          });
        }
        
        callback(messages);
      } catch (error) {
        console.error('Error processing messages:', error);
        callback([]);
      }
    }, (error) => {
      console.error('Error in messages snapshot listener:', error);
      callback([]);
    });
    
    return unsubscribe;
  } catch (error) {
    console.error('Error subscribing to group chat messages:', error);
    return () => {}; // Return empty unsubscribe function
  }
};

/**
 * Subscribe to group chat details (for settings/management screens)
 * @param {string} chatId - Chat ID
 * @param {boolean} isPublic - Whether it's a public chat
 * @param {Function} callback - Callback function to handle chat updates
 * @returns {Function} Unsubscribe function
 */
export const subscribeToGroupChatDetails = (chatId, isPublic, callback) => {
  try {
    const collectionName = isPublic ? 'publicChats' : 'privateChats';
    const chatRef = doc(db, collectionName, chatId);
    
    const unsubscribe = onSnapshot(chatRef, async (snapshot) => {
      try {
        if (!snapshot.exists()) {
          callback(null);
          return;
        }
        
        const chatData = snapshot.data();
        
        // Get member profiles
        const memberProfiles = [];
        for (const memberId of chatData.members || []) {
          const profile = await getUserProfile(memberId);
          if (profile) {
            memberProfiles.push({
              id: memberId,
              displayName: profile.displayName || 'User',
              profilePicture: profile.profilePicture || null,
              isAdmin: chatData.admins?.includes(memberId) || false,
              isCreator: chatData.createdBy === memberId,
            });
          }
        }
        
        callback({
          id: snapshot.id,
          ...chatData,
          memberProfiles,
        });
      } catch (error) {
        console.error('Error processing group chat details:', error);
        callback(null);
      }
    }, (error) => {
      console.error('Error in group chat details snapshot listener:', error);
      callback(null);
    });
    
    return unsubscribe;
  } catch (error) {
    console.error('Error subscribing to group chat details:', error);
    return () => {}; // Return empty unsubscribe function
  }
};

/**
 * Get group member profiles
 * @param {Array} memberIds - Array of member user IDs
 * @param {string} createdBy - Creator user ID
 * @param {Array} admins - Array of admin user IDs
 * @returns {Promise<Array>} Array of member profiles with roles
 */
export const getGroupMemberProfiles = async (memberIds, createdBy, admins = []) => {
  try {
    const memberProfiles = [];
    
    for (const memberId of memberIds) {
      const profile = await getUserProfile(memberId);
      if (profile) {
        memberProfiles.push({
          id: memberId,
          displayName: profile.displayName || 'User',
          profilePicture: profile.profilePicture || null,
          isAdmin: admins.includes(memberId),
          isCreator: createdBy === memberId,
        });
      }
    }
    
    return memberProfiles;
  } catch (error) {
    console.error('Error getting group member profiles:', error);
    throw error;
  }
};

/**
 * Format timestamp for display
 * @param {Object} timestamp - Firestore timestamp
 * @returns {string} Formatted time string
 */
export const formatGroupMessageTime = (timestamp) => {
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
export const formatGroupMessageDetailTime = (timestamp) => {
  if (!timestamp) return '';
  
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

