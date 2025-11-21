# Firebase Setup Instructions

## Fixing the "Invalid API Key" Error

The Firebase error occurs because environment variables are not set. Follow these steps:

### Step 1: Get Your Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **sound-link-6c14a**
3. Click the gear icon ⚙️ next to "Project Overview"
4. Select **"Project settings"**
5. Scroll down to **"Your apps"** section
6. If you don't have a web app, click **"Add app"** → **"Web"** (</> icon)
7. Copy the configuration values from the `firebaseConfig` object

### Step 2: Create `.env.local` File

Create a file named `.env.local` in the root of your project with the following content:

```env
# Firebase Configuration
EXPO_PUBLIC_FIREBASE_API_KEY=your-api-key-here
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=sound-link-6c14a
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
EXPO_PUBLIC_FIREBASE_APP_ID=your-app-id
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=your-measurement-id

# Spotify Configuration (if needed)
EXPO_PUBLIC_SPOTIFY_CLIENT_ID=your-spotify-client-id
EXPO_PUBLIC_SPOTIFY_REDIRECT_URI=soundlink://auth/callback

# Cloud Functions Base URL
EXPO_PUBLIC_FUNCTIONS_BASE_URL=https://us-central1-sound-link-6c14a.cloudfunctions.net
```

Replace all the placeholder values with your actual Firebase credentials.

### Step 3: Restart Your Development Server

After creating the `.env.local` file:

1. Stop your current Expo dev server (Ctrl+C)
2. Restart it with: `npx expo start --clear`

The `--clear` flag ensures the new environment variables are loaded.

### Important Notes

- The `.env.local` file is already in `.gitignore`, so it won't be committed to git
- Never commit your actual API keys to version control
- If you're working with a team, share the Firebase project access instead of sharing keys

### Verification

After setting up, the app should initialize Firebase without errors. If you still see errors, check:

1. All environment variables are set (no `undefined` values)
2. The `.env.local` file is in the project root (same level as `package.json`)
3. You've restarted the Expo dev server
4. The Firebase project ID matches: `sound-link-6c14a`





