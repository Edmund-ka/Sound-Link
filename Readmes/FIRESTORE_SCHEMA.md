# Firebase Firestore Schema - Sound-Link

## Overview

This document describes the complete Firestore database schema for the Sound-Link application.

---

## Collections

### 1. `users` Collection

**Path:** `/users/{userId}`

Main collection storing user profiles and authentication data.

#### Document Structure:

```javascript
{
  // Basic Profile
  displayName: string,              // User's display name
  email: string,                    // User's email address
  photoURL: string | null,          // Firebase Auth photo URL (legacy)

  // Profile Setup (New Feature)
  profileSetupCompleted: boolean,   // Whether user completed profile setup
  profileSetupSkipped: boolean,     // Whether user skipped profile setup
  profilePicture: string | null,    // Profile picture URL from Storage
  favoriteGenres: string[],         // User-selected genre IDs ["pop", "hip-hop", ...]
  spotifyGenres: string[],          // Raw Spotify genres ["indie rock", "pop rap", ...]
  profileSetupCompletedAt: timestamp | null,  // When profile setup was completed
  profileSetupSkippedAt: timestamp | null,    // When profile setup was skipped

  // Legacy Fields
  favoriteGenre: string | null,     // Legacy single genre (deprecated)
  campus: string | null,            // Campus location

  // Spotify Integration
  linked: {
    spotify: {
      connected: boolean,           // Whether Spotify is linked
      spotifyUserId: string | null, // Spotify user ID
      scopes: string[],             // OAuth scopes granted
      connectedAt: timestamp,       // When Spotify was connected
      expiresAt: Date,              // When token expires
      disconnectedAt: timestamp     // When Spotify was disconnected (if applicable)
    }
  },

  // Spotify User Data
  spotify: {
    spotifyUserId: string,          // Spotify user ID
    displayName: string | null,     // Spotify display name
    imageUrl: string | null,        // Spotify profile image URL
    country: string | null,         // User's country
    email: string | null,           // Spotify email
    product: string | null,         // Spotify subscription type (premium, free)
    followersTotal: number | null   // Number of Spotify followers
  },

  // Music Data Snapshot (for quick access)
  homeSnapshot: {
    topArtists: [
      {
        id: string,                 // Spotify artist ID
        name: string,               // Artist name
        images: Array<{             // Artist images
          url: string,
          height: number,
          width: number
        }>,
        genres: string[],           // Artist genres
        popularity: number,         // Popularity score (0-100)
        externalUrls: {             // External URLs
          spotify: string
        }
      }
    ],
    topTracks: [
      {
        id: string,                 // Spotify track ID
        name: string,               // Track name
        artistIds: string[],        // Array of artist IDs
        artistNames: string[],      // Array of artist names
        popularity: number,         // Popularity score (0-100)
        album: {
          id: string,               // Album ID
          name: string,             // Album name
          images: Array<{           // Album images
            url: string,
            height: number,
            width: number
          }>
        },
        previewUrl: string | null,  // 30s preview URL
        externalUrls: {             // External URLs
          spotify: string
        }
      }
    ]
  },

  // Sync Status
  status: {
    syncState: string,              // 'running' | 'completed' | 'error'
    firstSyncStartedAt: timestamp,  // When first sync started
    lastSyncAt: timestamp           // Last sync timestamp
  },

  // Timestamps
  createdAt: timestamp,             // Account creation timestamp
  updatedAt: timestamp              // Last update timestamp
}
```

#### Subcollections:

##### `users/{userId}/musicProfile` Subcollection

**Path:** `/users/{userId}/musicProfile/{document}`

Stores detailed music profile data.

```javascript
{
  // Music Profile Document
  topArtists: Array<Object>,        // Detailed top artists data
  topTracks: Array<Object>,         // Detailed top tracks data
  genres: string[],                 // Favorite genres
  lastSync: timestamp               // Last sync timestamp
}
```

---

### 2. `serviceUsers` Collection

**Path:** `/serviceUsers/{userId}`

Server-side only collection for storing sensitive tokens (not accessible from client).

#### Subcollections:

##### `serviceUsers/{userId}/secrets` Subcollection

**Path:** `/serviceUsers/{userId}/secrets/tokens`

```javascript
{
  // Spotify OAuth Tokens
  accessToken: string,              // Spotify access token
  refreshToken: string,             // Spotify refresh token
  scope: string,                    // Granted scopes (space-separated)
  expiresAt: number,                // Token expiration timestamp (ms)
  updatedAt: timestamp              // Last update timestamp
}
```

**Security:** Client access is completely blocked. Only Cloud Functions can read/write.

---

### 3. `chats` Collection

**Path:** `/chats/{chatId}`

Stores chat/conversation data between users.

#### Document Structure:

```javascript
{
  members: string[],                // Array of user IDs in the chat [userA, userB]
  createdAt: timestamp,             // Chat creation timestamp
  updatedAt: timestamp              // Last message timestamp
}
```

#### Subcollections:

##### `chats/{chatId}/messages` Subcollection

**Path:** `/chats/{chatId}/messages/{messageId}`

Stores individual messages within a chat.

```javascript
{
  from: string,                     // Sender user ID
  text: string,                     // Message text content
  trackShare: {                     // Optional: Shared track data
    trackId: string,                // Spotify track ID
    trackName: string,              // Track name
    artistName: string,             // Artist name
    albumArt: string,               // Album art URL
    previewUrl: string              // 30s preview URL
  } | null,
  createdAt: timestamp              // Message creation timestamp
}
```

---

## Indexes

### Recommended Composite Indexes:

1. **Chats by Member:**

    - Collection: `chats`
    - Fields: `members` (Array), `updatedAt` (Descending)
    - Used for: Fetching user's chats sorted by most recent

2. **Messages by Timestamp:**
    - Collection: `chats/{chatId}/messages`
    - Fields: `createdAt` (Descending)
    - Used for: Fetching messages in chronological order

---

## Storage Structure

### Profile Pictures

**Path:** `profile_pictures/{userId}/{timestamp}.jpg`

```
profile_pictures/
  ├── {userId1}/
  │   ├── 1698765432000.jpg
  │   └── 1698765433000.jpg
  └── {userId2}/
      └── 1698765434000.jpg
```

**Access Rules:**

-   Authenticated users can read any profile picture
-   Users can only write to their own folder
-   Max file size: 5MB
-   File types: Images only

---

## Security Rules Summary

### Users Collection

-   **Read:** User can only read their own document
-   **Write:** User can only write to their own document
-   **Music Profile:** User can only read/write their own music profile

### Service Users Collection

-   **Read/Write:** Completely blocked from client (server-only)

### Chats Collection

-   **Read/Write:** Only chat members can access
-   **Messages:** All authenticated users can read/write messages in chats they're members of

---

## Data Flow

### User Registration Flow:

```
1. Firebase Auth creates user
2. Create /users/{uid} document with initial data
3. Set profileSetupCompleted: false
4. User links Spotify → Cloud Function updates user document
5. User completes profile setup → Update user document
```

### Spotify Integration Flow:

```
1. User authorizes Spotify
2. Cloud Function exchanges code for tokens
3. Store tokens in /serviceUsers/{uid}/secrets/tokens
4. Fetch Spotify data (profile, top artists, top tracks)
5. Extract genres from top artists
6. Store data in /users/{uid} document
7. Create homeSnapshot with top artists/tracks
```

### Chat Flow:

```
1. User A initiates chat with User B
2. Check if chat exists between them
3. If not, create new /chats/{chatId} document
4. Add both user IDs to members array
5. Send message → Create /chats/{chatId}/messages/{messageId}
6. Update chat's updatedAt timestamp
```

---

## Field Types Reference

-   `string` - Text data
-   `number` - Numeric data
-   `boolean` - true/false
-   `timestamp` - Firestore server timestamp
-   `Date` - JavaScript Date object
-   `Array<T>` - Array of type T
-   `Object` - Nested object/map
-   `null` - Explicitly null value

---

## Migration Notes

### Recent Schema Changes:

1. **Profile Setup Feature (Nov 2025):**

    - Added: `profileSetupCompleted`, `profileSetupSkipped`
    - Added: `profilePicture`, `favoriteGenres`
    - Added: `spotifyGenres` (extracted from Spotify)
    - Added: `profileSetupCompletedAt`, `profileSetupSkippedAt`

2. **Deprecated Fields:**
    - `favoriteGenre` - Single genre (replaced by `favoriteGenres` array)
    - `photoURL` - Firebase Auth photo (replaced by `profilePicture` from Storage)

---

## Queries Used in App

### Get User Profile:

```javascript
db.collection('users').doc(userId).get();
```

### Get User's Chats:

```javascript
db.collection('chats')
    .where('members', 'array-contains', userId)
    .orderBy('updatedAt', 'desc');
```

### Get Chat Messages:

```javascript
db.collection('chats')
    .doc(chatId)
    .collection('messages')
    .orderBy('createdAt', 'desc')
    .limit(50);
```

### Real-time Listeners:

```javascript
// Listen to user data
db.collection('users').doc(userId).onSnapshot();

// Listen to chat messages
db.collection('chats').doc(chatId).collection('messages').onSnapshot();
```

---

**Last Updated:** November 1, 2025  
**Version:** 1.0  
**App Version:** Sound-Link v1.0
