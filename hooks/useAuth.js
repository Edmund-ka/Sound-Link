import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import {
    isSignInWithEmailLink,
    onAuthStateChanged,
    signInWithEmailLink,
    signOut
} from 'firebase/auth';
import { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../utils/firebase';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (initializing) setInitializing(false);
      setLoading(false);
    });

    // Handle deep links for email sign-in
    const handleDeepLink = async (url) => {
      if (url && isSignInWithEmailLink(auth, url)) {
        try {
          // Get the email from AsyncStorage
          const emailForSignIn = await AsyncStorage.getItem('emailForSignIn');
          
          if (emailForSignIn) {
            // Complete the sign-in process
            const result = await signInWithEmailLink(auth, emailForSignIn, url);
            console.log('Successfully signed in with email link:', result.user);
            
            // Clear the stored email
            await AsyncStorage.removeItem('emailForSignIn');
          } else {
            // User might have opened the link on a different device
            console.log('No email found in storage. User needs to enter email again.');
          }
        } catch (error) {
          console.error('Error signing in with email link:', error);
        }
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
      unsubscribe();
      subscription?.remove();
    };
  }, [initializing]);

  const signOutUser = async () => {
    try {
      await signOut(auth);
      await AsyncStorage.removeItem('emailForSignIn');
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  const value = {
    user,
    loading,
    initializing,
    signOut: signOutUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
