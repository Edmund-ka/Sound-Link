import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Animated, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/Colors.js';

// Floating Label Input Component
const FloatingLabelInput = ({ label, placeholder, secureTextEntry = false }) => {
  const [isFocused, setIsFocused] = useState(false);
  const [value, setValue] = useState('');
  const [animatedValue] = useState(new Animated.Value(0));

  const handleFocus = () => {
    setIsFocused(true);
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleBlur = () => {
    if (!value) {
      setIsFocused(false);
      Animated.timing(animatedValue, {
        toValue: 0,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  };

  const labelStyle = {
    position: 'absolute',
    left: 0,
    top: animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [20, -10],
    }),
    fontSize: animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [20, 20],
    }),
    color: 'white',
    fontFamily: 'InstrumentSerif-Regular',
  };

  return (
    <View style={styles.inputContainer}>
      <Animated.Text style={labelStyle}>
        {label}
      </Animated.Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={setValue}
        onFocus={handleFocus}
        onBlur={handleBlur}
        secureTextEntry={secureTextEntry}
        placeholderTextColor="transparent"
      />
      <View style={[styles.underline, isFocused && styles.underlineFocused]} />
    </View>
  );
};

export default function SignupScreen() {
  const router = useRouter();

  return (
    <LinearGradient
      colors={Colors.gradient.primary}
      style={styles.container}
    >
      <TouchableOpacity 
        onPress={() => router.back()}
        style={styles.backButton}
      >
        <Text style={styles.backButtonText}>←</Text>
      </TouchableOpacity>
      
      <View>
        <Text style={styles.header}>SOUND LINK</Text>
      </View>
      
      <View style={styles.bodyContainer}>
        <Text style={styles.subText}>Sign Up</Text>
        
        <FloatingLabelInput label="Email" />
        <FloatingLabelInput label="Password" secureTextEntry={true} />
        <FloatingLabelInput label="Confirm Password" secureTextEntry={true} />
        
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Create Account</Text>
        </TouchableOpacity>
      </View>
      
      <Text style={styles.termsText}>
        By signing up in you are agreeing to the terms and conditions
      </Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingHorizontal: 30,
    paddingTop: 60,
    display: 'flex',
    justifyContent: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: 30,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  backButtonText: {
    fontFamily: 'InstrumentSerif-Regular',
    fontSize: 24,
    color: 'white',
  },
  header: {
    fontFamily: 'InstrumentSerif-Regular',
    fontSize: 38,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
  },
  subText: {
    fontFamily: 'InstrumentSerif-Regular',
    color: 'white',
    fontSize: 35,
    marginBottom: 10,
  },
  bodyContainer: {
    display: 'flex',
    gap: 30,
  },
  inputContainer: {
    position: 'relative',
    marginBottom: 5,
  },
  input: {
    height: 50,
    paddingTop: 20,
    paddingBottom: 10,
    color: 'white',
    fontSize: 16,
    backgroundColor: 'transparent',
  },
  underline: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    width: '100%',
  },
  underlineFocused: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    height: 2,
  },
  button: {
    backgroundColor: Colors.secondary,
    paddingVertical: 20,
    paddingHorizontal: 40,
    borderRadius: 50,
    marginTop: 10,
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
    paddingTop: 10,
  },
});