import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/Colors.js';
import { useRouter } from 'expo-router';


export default function LandingScreen() {
  const router = useRouter();


  return (
    <LinearGradient
      colors={Colors.gradient.primary}
      style={styles.container}
    >
      <View style={styles.contentContainer}>
        <Image
          source={require("../../assets/images/landing/landing.png")}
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
        <View style={styles.buttonRow}>
          <TouchableOpacity 
            onPress={() => router.push('/(auth)/signup')}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Create Account</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => router.push('/(auth)/login')}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Log In</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.termsText}>
          Terms and conditions apply
        </Text>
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
  image: {
    width: 300,
    height: 300,
    marginBottom: 10,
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
  },
  buttonRow: {
    width: '100%',
    marginBottom: 10,
    gap: 15,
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