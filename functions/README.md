# Sound Link Cloud Functions

## Setup Instructions

### 1. Install Dependencies

```bash
cd functions
npm install
```

### 2. Create Environment File

Create a file named `.env` in this `functions/` directory with the following content:

```env
SPOTIFY_CLIENT_ID=e8b0d2047e044ca386e303c484a727c4
SPOTIFY_CLIENT_SECRET=YOUR_SPOTIFY_CLIENT_SECRET_HERE
SPOTIFY_REDIRECT_URI=https://us-central1-sound-link-6c14a.cloudfunctions.net/exchangeAndSetup
```

**Important:** Replace `YOUR_SPOTIFY_CLIENT_SECRET_HERE` with your actual Spotify Client Secret from the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard).

### 3. Deploy Functions

```bash
firebase deploy --only functions
```

### 4. Update Spotify Developer Dashboard

After deployment, add this redirect URI to your Spotify app settings:

-   `https://us-central1-sound-link-6c14a.cloudfunctions.net/exchangeAndSetup`

## Available Functions

-   `exchangeAndSetup` - Exchanges Spotify authorization code for tokens and fetches initial user data
-   `refreshSpotifyToken` - Refreshes expired Spotify access tokens

## Environment Variables

The `.env` file is gitignored for security. Never commit credentials to version control.
