import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import * as AuthSession from 'expo-auth-session';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/Colors.js';
import { storeSpotifyTokens } from '../../services/authService';
import { linkSpotifyAccount, updateMusicProfile } from '../../services/firestoreService';
import {
  extractGenres,
  fetchSpotifyUserProfile,
  fetchTopArtists,
  fetchTopTracks
} from '../../services/spotifyService';
import { auth } from '../../utils/firebase.js';

export default function MusicLinkingScreen() {
  const router = useRouter();
  const [spotifyLoading, setSpotifyLoading] = useState(false);
  const [hasExchanged, setHasExchanged] = useState(false);
  
  // Get the redirect URI to display it
  // Use the Expo proxy HTTPS URL for development
  const redirectUri = 'exp://10.0.0.194:8082';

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
        'user-library-read',
        'playlist-read-private',
        'user-read-playback-state',
        'user-modify-playback-state',
        'user-top-read', // Required for top artists and tracks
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

  const handleSpotifyTokenExchange = React.useCallback(async (code) => {
    try {
      console.log('Authorization code received:', code);
      console.log('Request:', request);
      
      // Exchange code for access token using expo-auth-session with PKCE
      const tokenResult = await AuthSession.exchangeCodeAsync(
        {
          clientId: CLIENT_ID,
          code: code,
          redirectUri: redirectUri,
          extraParams: {
            code_verifier: request?.codeVerifier, // Add the code verifier for PKCE
          },
        },
        discovery
      );

      if (tokenResult.accessToken) {
        console.log('Access token received');
        
        
        // Store tokens securely in AsyncStorage
        const spotifyUser = await fetchSpotifyUserProfile(tokenResult.accessToken);
      
        
        await storeSpotifyTokens(
          tokenResult.accessToken,
          tokenResult.refreshToken,
          tokenResult.expiresIn,
          spotifyUser.id
        );
        
        // Store Spotify connection in Firestore
        const currentUser = auth.currentUser;
        if (currentUser) {
          // Link Spotify account to user profile
          await linkSpotifyAccount(currentUser.uid, {
            spotifyUserId: spotifyUser.id,
            scopes: tokenResult.scope?.split(' ') || [],
            expiresIn: tokenResult.expiresIn,
          });
          
          // Fetch and store music profile (top artists, tracks, genres)
          try {
            const [topArtists, topTracks] = await Promise.all([
              fetchTopArtists(tokenResult.accessToken, 'medium_term', 50),
              fetchTopTracks(tokenResult.accessToken, 'medium_term', 50),
            ]);
            
            const genres = extractGenres(topArtists);
            
            await updateMusicProfile(currentUser.uid, {
              topArtists: topArtists.slice(0, 20), // Store top 20
              topTracks: topTracks.slice(0, 20), // Store top 20
              genres: genres,
            });
            
            console.log('Music profile synced successfully');
          } catch (musicError) {
            console.error('Error syncing music profile:', musicError);
            // Don't block the flow if music sync fails
          }
        }
        
        Alert.alert('Success', 'Successfully connected to Spotify!');
        
        // Navigate to home page after successful connection
        router.push('/(tabs)/');
      } else {
        console.error('Token exchange failed:', tokenResult);
        Alert.alert('Error', 'Failed to get access token');
      }
    } catch (error) {
      console.error('Token exchange error:', error);
      Alert.alert('Error', `Failed to exchange token: ${error.message}`);
    } finally {
      setSpotifyLoading(false);
    }
  }, [redirectUri, CLIENT_ID, discovery, request, router]);

  // Handle the auth response
  React.useEffect(() => {
    if (hasExchanged) return; // Prevent duplicate exchanges
    
    if (response?.type === 'success') {
      setHasExchanged(true);
      handleSpotifyTokenExchange(response.params.code);
    } else if (response?.type === 'error') {
      Alert.alert('Error', 'Authentication failed');
      setSpotifyLoading(false);
    } else if (response?.type === 'cancel') {
      Alert.alert('Cancelled', 'Spotify authentication was cancelled');
      setSpotifyLoading(false);
    }
  }, [response, handleSpotifyTokenExchange, hasExchanged]);

  const handleSpotifyConnect = async () => {
    setSpotifyLoading(true);
    setHasExchanged(false); // Reset the flag for new auth attempt
    try {
      if (!CLIENT_ID) {
        Alert.alert('Error', 'Spotify Client ID not found');
        setSpotifyLoading(false);
        return;
      }
      
      console.log('Starting Spotify authentication...');
      await promptAsync();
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
