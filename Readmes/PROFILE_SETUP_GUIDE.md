# Profile Setup Feature - Implementation Guide

## Overview

This guide documents the profile setup feature that allows users to complete their profile after Spotify authentication by adding a profile picture and selecting favorite music genres.

## Implementation Summary

### Flow

1. **User Signs Up** → Creates account with `profileSetupCompleted: false`
2. **User Links Spotify** → Spotify genres are extracted and stored in `spotifyGenres` field
3. **User Lands on Home Page** → Profile setup overlay appears automatically
4. **User Completes Profile** → Selects/confirms genres and optionally adds profile picture
5. **Profile Saved** → `profileSetupCompleted: true`, overlay dismissed

## Files Created/Modified

### New Files

1. **`components/ProfileSetupOverlay.jsx`**

    - Main overlay component
    - Handles profile picture upload
    - Genre selection with pre-population from Spotify
    - Save/skip functionality

2. **`constants/Genres.js`**

    - Comprehensive music genre list (30 genres)
    - Genre normalization functions
    - Maps Spotify genres to our genre taxonomy

3. **`storage.rules`**
    - Firebase Storage security rules
    - Allows authenticated users to upload profile pictures
    - Limits file size to 5MB
    - Restricts to image file types only

### Modified Files

1. **`services/firestoreService.js`**

    - Added `completeProfileSetup()` - Saves profile data
    - Added `skipProfileSetup()` - Marks profile as skipped
    - Added `updateProfilePicture()` - Updates profile picture

2. **`app/(auth)/signup.jsx`**

    - Initializes new users with profile setup fields
    - Sets `profileSetupCompleted: false` by default

3. **`app/(tabs)/index.jsx`**

    - Detects incomplete profile setup
    - Shows `ProfileSetupOverlay` automatically
    - Passes Spotify genres for pre-selection

4. **`functions/index.js`**

    - Extracts genres from Spotify top artists
    - Stores in `spotifyGenres` field during Spotify linking

5. **`firebase.json`**
    - Added storage rules configuration

## Firestore Schema

### User Document (`users/{userId}`)

```javascript
{
  // Existing fields...

  // Profile Setup Fields (NEW)
  profileSetupCompleted: false,          // Boolean
  profileSetupSkipped: false,            // Boolean
  profilePicture: null,                  // String (Storage URL) or null
  favoriteGenres: [],                    // Array of genre IDs (user selected)
  spotifyGenres: [],                     // Array of raw Spotify genre strings
  profileSetupCompletedAt: timestamp,    // When completed
  profileSetupSkippedAt: timestamp,      // When skipped (if applicable)
}
```

## Genre System

### Supported Genres (30 total)

Pop, Rock, Hip Hop, R&B, Country, Jazz, Electronic, Dance, Indie, Alternative, Classical, Metal, Reggae, Latin, Soul, Funk, Blues, Folk, Punk, Disco, House, Techno, Trap, Dubstep, EDM, K-Pop, Afrobeats, Gospel, Opera, Ambient

### Genre Normalization

Spotify uses verbose genre names (e.g., "indie rock", "pop rap"). Our system normalizes these to standard genre IDs using pattern matching.

**Example:**

-   Spotify: `["indie rock", "pop rap", "alternative r&b"]`
-   Normalized: `["indie", "hip-hop", "r&b"]`

### Pre-Selection Logic

1. Fetch user's Spotify genres from `spotifyGenres` field
2. Normalize to our genre taxonomy
3. Pre-select top 5 normalized genres
4. User can add/remove genres (min 1, max 10)

## Profile Picture Upload

### Storage Path

```
profile_pictures/{userId}/{timestamp}.jpg
```

### Upload Process

1. User selects image from device gallery
2. Image is cropped to 1:1 aspect ratio
3. Compressed to 50% quality
4. Uploaded to Firebase Storage
5. Download URL saved to Firestore

### Storage Rules

-   Only authenticated users can upload
-   Users can only upload their own pictures
-   Max file size: 5MB
-   Only image MIME types allowed
-   Read access for all authenticated users

## Deployment Steps

### 1. Deploy Storage Rules

```bash
firebase deploy --only storage
```

### 2. Deploy Updated Cloud Functions

```bash
cd functions
npm install  # If new dependencies added
cd ..
firebase deploy --only functions
```

### 3. Update Firestore Security Rules (if needed)

Ensure users can read/write their profile setup fields:

```javascript
match /users/{userId} {
  allow read: if request.auth != null;
  allow update: if request.auth.uid == userId
    && request.resource.data.profileSetupCompleted is bool;
}
```

Deploy:

```bash
firebase deploy --only firestore:rules
```

### 4. Test the Flow

1. Create a new account
2. Link Spotify account
3. Verify overlay appears on home page
4. Check that Spotify genres are pre-selected
5. Upload profile picture
6. Save and verify data in Firestore

## User Experience

### Overlay Features

✅ **Non-dismissible modal** - Users must complete or skip
✅ **Single page** - All setup on one screen
✅ **Smart pre-selection** - Uses Spotify data
✅ **Optional photo** - Can skip photo upload
✅ **Visual feedback** - Genre count, loading states
✅ **Skip option** - Can complete later in settings

### Future Enhancements

1. **Profile Editing** - Allow users to update profile/genres later
2. **Genre Recommendations** - Suggest genres based on Spotify listening
3. **Photo Capture** - Allow taking photo with camera (not just gallery)
4. **Social Features** - Display profile pictures in chat/discover
5. **Analytics** - Track completion rate and genre popularity

## Troubleshooting

### Overlay Doesn't Appear

**Check:**

1. User document has `profileSetupCompleted: false`
2. User is authenticated (`auth.currentUser` exists)
3. Firestore listener is active
4. No console errors

### Profile Picture Upload Fails

**Check:**

1. Firebase Storage is enabled in Firebase Console
2. Storage rules are deployed
3. User has gallery permissions (mobile)
4. File size < 5MB
5. File is an image type

### Genres Not Pre-selected

**Check:**

1. `spotifyGenres` field exists in user document
2. Cloud Function successfully extracted genres
3. Genre normalization is working (check console logs)
4. Spotify top artists endpoint returned data

## Dependencies

### New Package

-   `expo-image-picker` - For selecting profile pictures from device

### Existing Packages Used

-   `firebase/storage` - For profile picture uploads
-   `@expo/vector-icons` - Icons in UI

## Security Considerations

1. ✅ Storage rules restrict uploads to authenticated users only
2. ✅ Users can only upload to their own profile path
3. ✅ File size and type validation
4. ✅ Firestore rules prevent unauthorized profile updates
5. ✅ Image URLs are validated before storage

## Testing Checklist

-   [ ] New user signup initializes profile setup fields
-   [ ] Spotify linking populates `spotifyGenres`
-   [ ] Overlay appears on first home page visit
-   [ ] Genres are pre-selected from Spotify data
-   [ ] Profile picture can be selected and uploaded
-   [ ] Profile setup can be completed successfully
-   [ ] Profile setup can be skipped
-   [ ] Overlay doesn't reappear after completion
-   [ ] Profile data is saved correctly in Firestore
-   [ ] Storage rules prevent unauthorized uploads

## API Reference

### `completeProfileSetup(uid, profileData)`

Completes profile setup and saves data.

**Parameters:**

-   `uid` (string) - User ID
-   `profileData` (object)
    -   `profilePicture` (string|null) - Storage URL
    -   `favoriteGenres` (string[]) - Array of genre IDs

**Returns:** Promise

### `skipProfileSetup(uid)`

Marks profile setup as skipped.

**Parameters:**

-   `uid` (string) - User ID

**Returns:** Promise

### `extractNormalizedGenres(spotifyGenres)`

Normalizes Spotify genres to our taxonomy.

**Parameters:**

-   `spotifyGenres` (string[]) - Raw Spotify genre strings

**Returns:** string[] - Normalized genre IDs

## Support

For issues or questions, check:

1. Console logs for errors
2. Firebase Console for Firestore/Storage data
3. Network tab for API failures
4. This documentation

---

**Implementation Date:** November 1, 2025
**Version:** 1.0.0
