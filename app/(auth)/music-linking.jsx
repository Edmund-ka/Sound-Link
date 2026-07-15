import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import * as AuthSession from 'expo-auth-session';
import Constants from 'expo-constants';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/Colors.js';
import { exchangeCodeAndSetup, waitForHomeSnapshot } from '../../services/spotifyLinkingService';
import { auth } from '../../utils/firebase.js';

/**
 * Spotify rejects "localhost" aliases in redirect URIs.
 * Expo Go + iOS Simulator: use 127.0.0.1. Native builds: custom scheme.
 *
 * Register BOTH of these in the Spotify Developer Dashboard:
 *   - exp://127.0.0.1:8081/--/spotify-auth
 *   - soundlink://auth/callback
 */
function getSpotifyRedirectUri() {
  if (Constants.appOwnership === 'expo') {
    return 'exp://127.0.0.1:8081/--/spotify-auth';
  }

  return AuthSession.makeRedirectUri({
    scheme: 'soundlink',
    path: 'auth/callback',
    native: 'soundlink://auth/callback',
  });
}

export default function MusicLinkingScreen() {
  const router = useRouter();
  const [spotifyLoading, setSpotifyLoading] = useState(false);
  const [hasExchanged, setHasExchanged] = useState(false);
  const redirectUri = getSpotifyRedirectUri();

  React.useEffect(() => {
    console.log('SPOTIFY REDIRECT URI (add exactly to Spotify Dashboard):', redirectUri);
  }, [redirectUri]);

  const CLIENT_ID = process.env.EXPO_PUBLIC_SPOTIFY_CLIENT_ID;
  
  const discovery = {
    authorizationEndpoint: 'https://accounts.spotify.com/authorize',
    tokenEndpoint: 'https://accounts.spotify.com/api/token',
  };

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: CLIENT_ID,
      scopes: [
        'user-read-email',
        'user-read-private',
        'user-library-read',           // Required for saved tracks and albums
        'playlist-read-private',       // Required for playlists
        'playlist-read-collaborative', // Required for collaborative playlists
        'user-read-playback-state',    // Required for currently playing
        'user-read-currently-playing', // Required for currently playing track
        'user-modify-playback-state',
        'user-top-read',               // Required for top artists and tracks
        'user-read-recently-played',   // Required for recently played tracks
        'user-follow-read',            // Required for followed artists
      ],
      redirectUri: redirectUri,
      responseType: AuthSession.ResponseType.Code,
      extraParams: {
        show_dialog: 'true',
      },
      usePKCE: true, // Enable PKCE for better security
    },
    discovery
  );

  const handleSpotifyTokenExchange = React.useCallback(async (code, codeVerifier) => {
    try {
      console.log('Authorization code received:', code);
      console.log('Code verifier available:', !!codeVerifier);
      
      const currentUser = auth.currentUser;
      if (!currentUser) {
        Alert.alert('Error', 'User not authenticated');
        setSpotifyLoading(false);
        return;
      }

      if (!codeVerifier) {
        throw new Error('Missing PKCE code verifier — try connecting again');
      }

      console.log('Setting up Spotify data...');
      console.log('User UID:', currentUser.uid);
      console.log('Redirect URI:', redirectUri);

      await exchangeCodeAndSetup({
        uid: currentUser.uid,
        code,
        redirectUri,
        codeVerifier,
      });

      await waitForHomeSnapshot({ uid: currentUser.uid, timeoutMs: 15000 });
      console.log('Spotify setup complete!');

      setTimeout(() => {
        router.replace('/(tabs)/');
      }, 100);
    } catch (error) {
      console.error('Spotify setup error:', error);
      Alert.alert('Setup Error', error.message || 'Failed to finish Spotify setup');
    } finally {
      setSpotifyLoading(false);
    }
  }, [router, redirectUri]);

  // Handle the auth response
  React.useEffect(() => {
    if (hasExchanged) return; // Prevent duplicate exchanges
    
    if (response?.type === 'success') {
      setHasExchanged(true);
      // Extract the code_verifier from the request for PKCE
      const codeVerifier = request?.codeVerifier;
      handleSpotifyTokenExchange(response.params.code, codeVerifier);
    } else if (response?.type === 'error') {
      Alert.alert('Error', 'Authentication failed');
      setSpotifyLoading(false);
    } else if (response?.type === 'cancel') {
      Alert.alert('Cancelled', 'Spotify authentication was cancelled');
      setSpotifyLoading(false);
    }
  }, [response, request, handleSpotifyTokenExchange, hasExchanged]);

  const handleSpotifyConnect = async () => {
    setSpotifyLoading(true);
    setHasExchanged(false); // Reset the flag for new auth attempt
    try {
      if (!CLIENT_ID) {
        Alert.alert('Error', 'Spotify Client ID not found');
        setSpotifyLoading(false);
        return;
      }
      
      // Show redirect URI to user
      Alert.alert(
        'Redirect URI',
        `Add this to Spotify Dashboard:\n\n${redirectUri}`,
        [
          { text: 'Cancel', style: 'cancel', onPress: () => setSpotifyLoading(false) },
          { text: 'Continue', onPress: async () => {
            console.log('Starting Spotify authentication...');
            console.log('Redirect URI:', redirectUri);
            await promptAsync();
          }}
        ]
      );
    } catch (error) {
      console.error('Spotify auth error:', error);
      Alert.alert('Error', `Failed to connect to Spotify: ${error.message}`);
      setSpotifyLoading(false);
    }
  };


  return (
    <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
      <View style={styles.contentContainer}>
        <Image
          source={require('../../assets/images/soundLink_logo.png')}
          style={styles.logo}
        />
        <Text style={styles.header}>Connect Your Music</Text>
        <Text style={styles.subText}>
          Link your music streaming accounts to start sharing your favorite songs with friends
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          onPress={handleSpotifyConnect} 
          style={[styles.musicButton, styles.spotifyButton]}
          disabled={spotifyLoading}
        >
          {spotifyLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <FontAwesome6 name="spotify" size={30} color="#1DB954" />
              <Text style={styles.musicButtonText}>Connect your Spotify account</Text>
            </>
          )}
        </TouchableOpacity>

      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 40,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 30,
  },
  header: {
    fontFamily: 'InstrumentSerif-Regular',
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
  },
  subText: {
    fontFamily: 'Inter-VariableFont',
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 24,
  },
  buttonContainer: {
    width: '100%',
    paddingBottom: 40,
    gap: 16,
    position: 'absolute',
    bottom: 0,
    left: 20,
    right: 20,
  },
  musicButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 12,
  },
  spotifyButton: {
    backgroundColor: Colors.secondary,
  },
  musicIcon: {
    width: 24,
    height: 24,
  },
  musicButtonText: {
    fontFamily: 'InstrumentSerif-Regular',
    fontSize: 18,
    color: 'white',
    fontWeight: '600',
  },
});
