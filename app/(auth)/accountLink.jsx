import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { isSignInWithEmailLink, signInWithEmailLink } from 'firebase/auth';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/Colors';
import { auth } from '../../utils/firebase';

export default function AccountLinkScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [linkReceived, setLinkReceived] = useState(false);

  useEffect(() => {
    // Check if we have a stored email
    const checkStoredEmail = async () => {
      const storedEmail = await AsyncStorage.getItem('emailForSignIn');
      if (storedEmail) {
        setEmail(storedEmail);
        setLinkReceived(true);
      }
    };

    checkStoredEmail();

    // Handle deep links
    const handleDeepLink = async (url) => {
      if (url && isSignInWithEmailLink(auth, url)) {
        await completeSignIn(url);
      }
    };

    // Listen for deep links
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });

    // Check if app was opened with a deep link
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink(url);
      }
    });

    return () => {
      subscription?.remove();
    };
  }, []);

  const completeSignIn = async (url) => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email address first');
      return;
    }

    setLoading(true);
    try {
      const result = await signInWithEmailLink(auth, email, url);
      console.log('Successfully signed in with email link:', result.user);
      
      // Clear the stored email
      await AsyncStorage.removeItem('emailForSignIn');
      
      // Navigate to main app
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Error signing in with email link:', error);
      Alert.alert('Sign-in Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    // Store the email for later use
    await AsyncStorage.setItem('emailForSignIn', email);
    setLinkReceived(true);
    
    Alert.alert(
      'Check Your Email',
      'We\'ve sent you a sign-in link. Please check your email and click the link to complete sign-in.',
      [{ text: 'OK' }]
    );
  };

  if (loading) {
    return (
      <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="white" />
          <Text style={styles.loadingText}>Completing sign-in...</Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.header}>Complete Sign-In</Text>
        
        {!linkReceived ? (
          <View style={styles.formContainer}>
            <Text style={styles.instructionText}>
              Enter the email address where you received the sign-in link:
            </Text>
            
            <TextInput
              style={styles.emailInput}
              placeholder="Enter your email"
              placeholderTextColor="rgba(255, 255, 255, 0.6)"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            
            <TouchableOpacity onPress={handleEmailSubmit} style={styles.button}>
              <Text style={styles.buttonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.waitingContainer}>
            <Text style={styles.waitingText}>
              We've sent a sign-in link to:
            </Text>
            <Text style={styles.emailText}>{email}</Text>
            <Text style={styles.instructionText}>
              Please check your email and click the link to complete sign-in.
            </Text>
            
            <TouchableOpacity 
              onPress={() => setLinkReceived(false)} 
              style={styles.changeEmailButton}
            >
              <Text style={styles.changeEmailText}>Use different email</Text>
            </TouchableOpacity>
          </View>
        )}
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
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: 'white',
    fontSize: 16,
    marginTop: 16,
    fontFamily: 'Inter-VariableFont',
  },
  header: {
    fontFamily: 'InstrumentSerif-Regular',
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 40,
  },
  formContainer: {
    width: '100%',
    alignItems: 'center',
  },
  waitingContainer: {
    width: '100%',
    alignItems: 'center',
  },
  instructionText: {
    fontFamily: 'Inter-VariableFont',
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 24,
  },
  waitingText: {
    fontFamily: 'Inter-VariableFont',
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    marginBottom: 10,
  },
  emailText: {
    fontFamily: 'Inter-VariableFont',
    fontSize: 18,
    color: Colors.secondary,
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: 'bold',
  },
  emailInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 10,
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter-VariableFont',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    width: '100%',
    marginBottom: 20,
  },
  button: {
    backgroundColor: Colors.secondary,
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  buttonText: {
    fontFamily: 'InstrumentSerif-Regular',
    fontSize: 20,
    color: 'white',
    textAlign: 'center',
  },
  changeEmailButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  changeEmailText: {
    fontFamily: 'Inter-VariableFont',
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});