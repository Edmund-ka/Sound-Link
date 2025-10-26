import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/Colors.js';

export default function AuthChoiceScreen() {
  const router = useRouter();

  return (
    <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.header}>Welcome to Sound Link</Text>
        <Text style={styles.subText}>
          Get started by creating an account or signing in
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          onPress={() => router.push('/(auth)/signup')} 
          style={styles.primaryButton}
        >
          <Text style={styles.primaryButtonText}>Create Account</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={() => router.push('/(auth)/login')} 
          style={styles.secondaryButton}
        >
          <Text style={styles.secondaryButtonText}>Sign In</Text>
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
    paddingHorizontal: 40,
  },
  buttonContainer: {
    width: '100%',
    paddingBottom: 20,
    gap: 16,
  },
  primaryButton: {
    backgroundColor: Colors.secondary,
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  primaryButtonText: {
    fontFamily: 'InstrumentSerif-Regular',
    fontSize: 20,
    color: 'white',
    textAlign: 'center',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  secondaryButtonText: {
    fontFamily: 'InstrumentSerif-Regular',
    fontSize: 20,
    color: Colors.secondary,
    textAlign: 'center',
  },
});
