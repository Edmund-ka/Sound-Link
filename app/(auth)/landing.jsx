import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { sendSignInLinkToEmail } from 'firebase/auth';
import React, { useState } from 'react';
import { Alert, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/Colors.js';
import { auth } from '../../utils/firebase.js'; // make sure firebase.js exports 'auth'

export default function LandingScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');

  // Action code settings for passwordless sign-in
  const actionCodeSettings = {
    url: "https://auth.soundlink.app/", // Production URL (index.html)
    handleCodeInApp: true,
    iOS: { bundleId: 'com.sf.soundlink' },
    android: {
      packageName: 'com.sf.soundlink',
      installApp: true,
      minimumVersion: '1',
    },
    dynamicLinkDomain: 'soundlink.page.link', // optional but recommended
  };

  const handleSendLink = async () => {
    if (!email) return Alert.alert('Please enter your email');
    try {
      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      await AsyncStorage.setItem('emailForSignIn', email);
      Alert.alert(
        'Check your inbox', 
        'We sent you a sign-in link! Please check your email and click the link to complete sign-in.',
        [
          {
            text: 'OK',
            onPress: () => router.push('/(auth)/accountLink')
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
      <View style={styles.contentContainer}>
        <Image
          source={require('../../assets/images/landing/landing.png')}
          style={styles.image}
        />
        <Text style={styles.header}>SOUND LINK</Text>
        <View style={styles.textContainer}>
          <Text style={styles.text}>
            enjoy your <Text style={styles.italicText}>music</Text> with
            <Text style={styles.italicText}> friends</Text> and
            <Text style={styles.italicText}> loved-ones</Text>
          </Text>
          <Text style={styles.subText}>
            Listen to your favorite music playlist and connect to people around the world
          </Text>
        </View>
      </View>

      <View style={styles.buttonContainer}>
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
        <TouchableOpacity onPress={handleSendLink} style={styles.button}>
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>
        <Text style={styles.termsText}>Terms and conditions apply</Text>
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
  },
  image: {
    width: 300,
    height: 300,
    marginBottom: 0,
  },
  header: {
    fontFamily: 'InstrumentSerif-Regular',
    fontSize: 38,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
  },
  textContainer: {
    paddingHorizontal: 10,
    alignItems: 'center',
    marginTop: 0,
  },
  text: {
    fontFamily: 'InstrumentSerif-Regular',
    fontSize: 40,
    color: 'white',
    textAlign: 'left',
    marginBottom: 5,
  },
  italicText: {
    fontFamily: 'InstrumentSerif-Italic',
    fontSize: 40,
    color: 'white',
  },
  subText: {
    fontFamily: 'Inter-VariableFont',
    fontSize: 12,
    color: 'grey',
    textAlign: 'left',
  },
  buttonContainer: {
    width: '100%',
    paddingBottom: 0,
    gap: 16,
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
  },
  button: {
    backgroundColor: Colors.secondary,
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 10,
    marginBottom: 0,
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
  termsText: {
    fontFamily: 'Inter-VariableFont',
    fontSize: 10,
    color: 'grey',
    textAlign: 'center',
  },
});