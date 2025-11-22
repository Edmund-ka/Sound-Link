import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../constants/Colors';

/**
 * Modal that prompts users to connect their Spotify account
 * Shows benefits and provides actions to connect or dismiss
 */
export default function SpotifyConnectionModal({ visible, onDismiss, onConnect }) {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <LinearGradient
            colors={['#1DB954', '#1ed760', '#1DB954']}
            style={styles.gradient}
          >
            {/* Close button */}
            <TouchableOpacity style={styles.closeButton} onPress={onDismiss}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>

            {/* Spotify Icon */}
            <View style={styles.iconContainer}>
              <Ionicons name="musical-notes" size={60} color="white" />
            </View>

            {/* Header */}
            <Text style={styles.title}>Unlock Full Discovery</Text>
            <Text style={styles.subtitle}>
              Connect Spotify to personalize your experience
            </Text>

            {/* Benefits */}
            <View style={styles.benefitsContainer}>
              <BenefitItem 
                icon="person" 
                text="Personalized recommendations based on your taste" 
              />
              <BenefitItem 
                icon="musical-note" 
                text="See your top artists, tracks, and genres" 
              />
              <BenefitItem 
                icon="globe" 
                text="Discover new music tailored just for you" 
              />
              <BenefitItem 
                icon="people" 
                text="Connect with others who share your music taste" 
              />
            </View>

            {/* Action Buttons */}
            <TouchableOpacity 
              style={styles.connectButton}
              onPress={onConnect}
            >
              <Text style={styles.connectButtonText}>Connect Spotify</Text>
              <Ionicons name="arrow-forward" size={20} color="#1DB954" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.laterButton}
              onPress={onDismiss}
            >
              <Text style={styles.laterButtonText}>Maybe Later</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
}

const BenefitItem = ({ icon, text }) => (
  <View style={styles.benefitItem}>
    <Ionicons name={icon} size={20} color="white" style={styles.benefitIcon} />
    <Text style={styles.benefitText}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  gradient: {
    padding: 30,
  },
  closeButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 10,
    fontFamily: 'InstrumentSerif-Regular',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 30,
    fontFamily: 'Inter-VariableFont',
  },
  benefitsContainer: {
    marginBottom: 30,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  benefitIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  benefitText: {
    flex: 1,
    fontSize: 14,
    color: 'white',
    lineHeight: 20,
    fontFamily: 'Inter-VariableFont',
  },
  connectButton: {
    backgroundColor: 'white',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  connectButtonText: {
    color: '#1DB954',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
    fontFamily: 'Inter-VariableFont',
  },
  laterButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  laterButtonText: {
    color: 'white',
    fontSize: 14,
    opacity: 0.8,
    fontFamily: 'Inter-VariableFont',
  },
});

