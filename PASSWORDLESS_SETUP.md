# Passwordless Sign-In Setup Guide

This guide explains how to set up passwordless sign-in with email for your React Native Expo app using Firebase Authentication.

## Overview

The implementation includes:

-   Email link generation and sending
-   Deep link handling for sign-in completion
-   Authentication state management
-   Automatic routing based on auth state

## Firebase Console Configuration

1. **Enable Email/Password Authentication**:

    - Go to Firebase Console → Authentication → Sign-in method
    - Enable "Email/Password" provider
    - Click "Save"

2. **Enable Email Link (Passwordless Sign-In)**:

    - In the same Sign-in method tab
    - Enable "Email link (passwordless sign-in)"
    - Click "Save"

3. **Configure Authorized Domains**:
    - Add your domain (e.g., `auth.soundlink.app`) to authorized domains
    - Add `localhost` for development

## App Configuration

### 1. Deep Link Configuration (app.json)

The app is configured to handle deep links from `https://auth.soundlink.app`:

```json
{
    "expo": {
        "scheme": "soundlink",
        "ios": {
            "bundleIdentifier": "com.sf.soundlink",
            "associatedDomains": ["applinks:auth.soundlink.app"]
        },
        "android": {
            "package": "com.sf.soundlink",
            "intentFilters": [
                {
                    "action": "VIEW",
                    "autoVerify": true,
                    "data": [
                        {
                            "scheme": "https",
                            "host": "auth.soundlink.app"
                        }
                    ],
                    "category": ["BROWSABLE", "DEFAULT"]
                }
            ]
        }
    }
}
```

### 2. Firebase Configuration

Update your Firebase config in `utils/firebase.js` with your project credentials:

```javascript
const firebaseConfig = {
    apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    // ... other config
};
```

## Implementation Details

### 1. Authentication Hook (`hooks/useAuth.js`)

The `useAuth` hook provides:

-   Authentication state management
-   Deep link handling for email sign-in
-   Sign-out functionality
-   Loading states

### 2. Landing Screen (`app/(auth)/landing.jsx`)

Handles the initial email input and sends the sign-in link:

```javascript
const actionCodeSettings = {
    url: 'https://auth.soundlink.app/signin',
    handleCodeInApp: true,
    iOS: { bundleId: 'com.sf.soundlink' },
    android: {
        packageName: 'com.sf.soundlink',
        installApp: true,
        minimumVersion: '1',
    },
    dynamicLinkDomain: 'soundlink.page.link',
};
```

### 3. Account Link Screen (`app/(auth)/accountLink.jsx`)

Handles the completion of the sign-in process when the user clicks the email link.

### 4. Authentication Layout (`app/(auth)/_layout.jsx`)

Manages routing based on authentication state:

-   Redirects authenticated users to main app
-   Shows auth screens for unauthenticated users

## Usage Flow

1. **User enters email** on landing screen
2. **App sends sign-in link** via Firebase
3. **User receives email** with sign-in link
4. **User clicks link** → opens app via deep link
5. **App completes sign-in** automatically
6. **User is redirected** to main app

## Environment Variables

Add these to your `.env` file:

```
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

## Testing

1. **Development**: Use `localhost` in authorized domains
2. **Production**: Deploy your web app to `auth.soundlink.app`
3. **Deep Links**: Test on both iOS and Android devices

## Troubleshooting

### Common Issues

1. **"Invalid email link"**: Check that the link hasn't expired (default: 1 hour)
2. **Deep link not opening app**: Verify bundle ID/package name matches
3. **Email not received**: Check spam folder, verify email provider settings

### Debug Steps

1. Check Firebase Console for authentication logs
2. Verify deep link configuration in app.json
3. Test deep links using `expo-linking` debug tools
4. Check AsyncStorage for stored email

## Security Considerations

-   Email links expire after 1 hour by default
-   Links can only be used once
-   Store email temporarily in AsyncStorage for verification
-   Clear stored data after successful sign-in

## Next Steps

-   Implement user profile management
-   Add error handling for network issues
-   Consider adding biometric authentication
-   Implement account linking with music services
