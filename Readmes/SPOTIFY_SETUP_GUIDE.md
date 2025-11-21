# Spotify Integration Setup Guide

## ✅ What's Been Completed

1. **Firebase Cloud Functions deployed** at `https://us-central1-sound-link-6c14a.cloudfunctions.net`
2. **Firestore Security Rules deployed** to protect server-only token storage
3. **Client code updated** to use the new Cloud Function flow
4. **Home screen updated** to display Spotify data from Firestore

## 🔧 Final Setup Steps

### Step 1: Create `.env.local` file

Create a file named `.env.local` in your project root with:

```env
# Cloud Functions Base URL (REQUIRED)
EXPO_PUBLIC_FUNCTIONS_BASE_URL=https://us-central1-sound-link-6c14a.cloudfunctions.net

# Spotify Configuration
EXPO_PUBLIC_SPOTIFY_CLIENT_ID=e8b0d2047e044ca386e303c484a727c4
EXPO_PUBLIC_SPOTIFY_REDIRECT_URI=soundlink://auth/callback

# Firebase Configuration (if not already set elsewhere)
EXPO_PUBLIC_FIREBASE_PROJECT_ID=sound-link-6c14a
```

### Step 2: Update Spotify Developer Dashboard

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Select your app
3. Click **"Edit Settings"**
4. Under **"Redirect URIs"**, add:
    - `soundlink://auth/callback` (for mobile OAuth)
    - Optionally: `https://us-central1-sound-link-6c14a.cloudfunctions.net/exchangeAndSetup` (if using server redirect)
5. Click **"Save"**

### Step 3: Test the Flow

1. Start your Expo app:

    ```bash
    npx expo start
    ```

2. Complete the following flow:
    - Sign up / Log in with Firebase Auth
    - Navigate to "Connect Your Music"
    - Click "Connect your Spotify account"
    - Authorize Spotify
    - Wait for data to sync (should see "Setting up Spotify data...")
    - Get redirected to Home screen with your top artists and tracks

## 📊 What Data Gets Saved

### In Firestore: `users/{uid}`

```javascript
{
  linked: {
    spotify: {
      connected: true,
      spotifyUserId: "...",
      scopes: ["user-read-email", "user-read-private", "user-top-read"],
      connectedAt: timestamp,
      expiresAt: timestamp
    }
  },
  spotify: {
    spotifyUserId: "...",
    displayName: "Your Name",
    imageUrl: "https://...",
    country: "US",
    email: "you@example.com",
    product: "premium",
    followersTotal: 123
  },
  homeSnapshot: {
    topArtists: [
      { id, name, images, genres, popularity, externalUrls },
      // ... up to 10
    ],
    topTracks: [
      { id, name, artistIds, artistNames, popularity, album, previewUrl, externalUrls },
      // ... up to 10
    ]
  },
  status: {
    syncState: "running",
    firstSyncStartedAt: timestamp,
    lastSyncAt: timestamp
  }
}
```

### In Firestore: `serviceUsers/{uid}/secrets/tokens` (server-only, client cannot read)

```javascript
{
  accessToken: "...",
  refreshToken: "...",
  scope: "user-read-email user-read-private user-top-read",
  expiresAt: 1234567890000,
  updatedAt: timestamp
}
```

## 🔒 Security Features

-   ✅ Refresh tokens stored server-side only
-   ✅ Client cannot read `serviceUsers/**` collection
-   ✅ Tokens handled securely via Cloud Functions
-   ✅ PKCE enabled for OAuth flow
-   ✅ Firestore security rules enforce user-specific access

## 🚀 How the Flow Works

1. **User clicks "Connect Spotify"**

    - App initiates OAuth with PKCE
    - Spotify redirects back with authorization `code`

2. **App calls Cloud Function**

    - `exchangeCodeAndSetup({ uid, code })`
    - Function exchanges code for tokens (server-side, secure)

3. **Function fetches initial data**

    - GET `/me` (profile)
    - GET `/me/top/artists` (10 short_term)
    - GET `/me/top/tracks` (10 short_term)

4. **Function writes to Firestore**

    - `users/{uid}`: profile + homeSnapshot + status
    - `serviceUsers/{uid}/secrets/tokens`: tokens (server-only)

5. **App waits for snapshot**

    - `waitForHomeSnapshot({ uid })` subscribes to Firestore
    - Resolves when `homeSnapshot` is present

6. **User routed to Home**
    - Home screen displays top artists and tracks from `homeSnapshot`

## 🔄 Optional: Background Sync

To fetch more data in the background (all playlists, library, etc.), you can:

1. Add a scheduled Cloud Function or pub/sub trigger
2. Fetch paginated data (playlists, saved tracks, etc.)
3. Update `users/{uid}/playlists/*` and other subcollections
4. Mark `status.syncState = "idle"` when complete

## 🐛 Troubleshooting

### "Missing EXPO_PUBLIC_FUNCTIONS_BASE_URL"

-   Make sure `.env.local` is created and has the correct URL
-   Restart Expo dev server after creating `.env.local`

### "Failed to exchange token"

-   Check that Spotify redirect URI matches exactly
-   Verify `functions/.env` has correct Spotify credentials
-   Check Cloud Function logs: `firebase functions:log`

### "Timed out waiting for homeSnapshot"

-   Check Firestore rules allow user to read their own document
-   Verify Cloud Function executed successfully
-   Check Firebase Console → Firestore for the data

### Spotify returns "Invalid redirect URI"

-   Ensure `soundlink://auth/callback` is added to Spotify Dashboard
-   URI must match exactly (case-sensitive, no trailing slash)

## 📝 Files Modified

-   `functions/index.js` - Cloud Functions for token exchange
-   `functions/package.json` - Dependencies
-   `services/spotifyLinkingService.js` - Client-side helpers
-   `app/(auth)/music-linking.jsx` - OAuth flow updated
-   `app/(tabs)/index.jsx` - Home screen displays data
-   `firestore.rules` - Security rules
-   `firebase.json` - Firebase config

## 🎓 For Your Class Project

This implementation demonstrates:

-   ✅ Secure server-side API integration
-   ✅ OAuth 2.0 with PKCE flow
-   ✅ Cloud Functions (serverless backend)
-   ✅ Real-time database with Firestore
-   ✅ Proper separation of client/server concerns
-   ✅ Security best practices (token storage, rules)

Good luck with your project! 🎉
