import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Colors } from '../constants/Colors';
import { MUSIC_GENRES, extractNormalizedGenres } from '../constants/Genres';
import { completeProfileSetup, skipProfileSetup } from '../services/firestoreService';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';

/**
 * ProfileSetupOverlay Component
 * Shows on first home page visit after Spotify linking
 * Allows users to set profile picture and select favorite genres
 */
export default function ProfileSetupOverlay({ 
  visible, 
  onComplete, 
  userId, 
  spotifyGenres = [] 
}) {
  const [profileImage, setProfileImage] = useState(null);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Pre-select genres based on Spotify data
  useEffect(() => {
    if (spotifyGenres && spotifyGenres.length > 0) {
      const normalized = extractNormalizedGenres(spotifyGenres);
      setSelectedGenres(normalized.slice(0, 5)); // Pre-select top 5
    }
  }, [spotifyGenres]);

  const pickImage = async () => {
    try {
      // Request permission
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'We need camera roll permissions to set your profile picture.');
          return;
        }
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setProfileImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const uploadImage = async (uri) => {
    try {
      setUploading(true);

      // Convert image URI to blob
      const response = await fetch(uri);
      const blob = await response.blob();

      // Create storage reference
      const storage = getStorage();
      const filename = `profile_pictures/${userId}/${Date.now()}.jpg`;
      const storageRef = ref(storage, filename);

      // Upload image
      await uploadBytes(storageRef, blob);

      // Get download URL
      const downloadURL = await getDownloadURL(storageRef);

      return downloadURL;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    } finally {
      setUploading(false);
    }
  };

  const toggleGenre = (genreId) => {
    setSelectedGenres(prev => {
      if (prev.includes(genreId)) {
        return prev.filter(id => id !== genreId);
      } else {
        // Limit to 10 genres max
        if (prev.length >= 10) {
          Alert.alert('Limit Reached', 'You can select up to 10 genres.');
          return prev;
        }
        return [...prev, genreId];
      }
    });
  };

  const handleComplete = async () => {
    if (selectedGenres.length === 0) {
      Alert.alert('Select Genres', 'Please select at least one genre to continue.');
      return;
    }

    setSaving(true);
    try {
      let profilePictureUrl = null;

      // Upload profile picture if selected
      if (profileImage) {
        profilePictureUrl = await uploadImage(profileImage);
      }

      // Save profile data to Firestore
      await completeProfileSetup(userId, {
        profilePicture: profilePictureUrl,
        favoriteGenres: selectedGenres,
      });

      Alert.alert('Success', 'Profile setup completed!');
      onComplete();
    } catch (error) {
      console.error('Error completing profile setup:', error);
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = async () => {
    Alert.alert(
      'Skip Profile Setup?',
      'You can always complete this later in your profile settings.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Skip',
          style: 'destructive',
          onPress: async () => {
            setSaving(true);
            try {
              await skipProfileSetup(userId);
              onComplete();
            } catch (error) {
              console.error('Error skipping profile setup:', error);
              Alert.alert('Error', 'Failed to skip. Please try again.');
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      statusBarTranslucent
    >
      <View style={styles.container}>
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Complete Your Profile</Text>
            <Text style={styles.subtitle}>
              Add a photo and pick your favorite music genres
            </Text>
          </View>

          {/* Profile Picture Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Profile Picture (Optional)</Text>
            <TouchableOpacity 
              style={styles.imagePickerContainer}
              onPress={pickImage}
              disabled={uploading || saving}
            >
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={styles.profileImage} />
              ) : (
                <View style={styles.placeholderContainer}>
                  <FontAwesome6 name="camera" size={40} color="rgba(255, 255, 255, 0.5)" />
                  <Text style={styles.placeholderText}>Tap to add photo</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Genre Selection Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Music Vibe</Text>
            {spotifyGenres && spotifyGenres.length > 0 && (
              <Text style={styles.helperText}>
                ✨ Pre-selected based on your Spotify listening
              </Text>
            )}
            <Text style={styles.genreCount}>
              {selectedGenres.length} / 10 selected (Select at least 1)
            </Text>

            <View style={styles.genreGrid}>
              {MUSIC_GENRES.map(genre => {
                const isSelected = selectedGenres.includes(genre.id);
                return (
                  <TouchableOpacity
                    key={genre.id}
                    style={[
                      styles.genreChip,
                      isSelected && styles.genreChipSelected
                    ]}
                    onPress={() => toggleGenre(genre.id)}
                    disabled={uploading || saving}
                  >
                    <Text style={styles.genreEmoji}>{genre.emoji}</Text>
                    <Text 
                      style={[
                        styles.genreText,
                        isSelected && styles.genreTextSelected
                      ]}
                    >
                      {genre.name}
                    </Text>
                    {isSelected && (
                      <FontAwesome6 name="check" size={14} color="white" style={styles.checkIcon} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </ScrollView>

        {/* Bottom Actions */}
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={styles.skipButton}
            onPress={handleSkip}
            disabled={uploading || saving}
          >
            <Text style={styles.skipButtonText}>Skip for now</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.continueButton, (uploading || saving) && styles.buttonDisabled]}
            onPress={handleComplete}
            disabled={uploading || saving}
          >
            {(uploading || saving) ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.continueButtonText}>Continue</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.gradient.primary[0],
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 120,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'InstrumentSerif-Regular',
    marginBottom: 8,
    textAlign: 'center',
    paddingTop: 10,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    fontFamily: 'Inter-VariableFont',
    textAlign: 'center',
  },
  section: {
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'InstrumentSerif-Regular',
    marginBottom: 12,
  },
  helperText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
    fontFamily: 'Inter-VariableFont',
    marginBottom: 8,
  },
  genreCount: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontFamily: 'Inter-VariableFont',
    marginBottom: 16,
  },
  imagePickerContainer: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignSelf: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
    fontFamily: 'Inter-VariableFont',
    marginTop: 8,
  },
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  genreChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    gap: 6,
  },
  genreChipSelected: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  genreEmoji: {
    fontSize: 16,
  },
  genreText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    fontFamily: 'Inter-VariableFont',
  },
  genreTextSelected: {
    color: 'white',
    fontWeight: '600',
  },
  checkIcon: {
    marginLeft: 2,
  },
  bottomActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    backgroundColor: Colors.gradient.primary[0],
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    gap: 12,
  },
  skipButton: {
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.secondary,
    borderRadius: 12,
    paddingVertical: 16,
  },
  skipButtonText: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'InstrumentSerif-Regular',
  },
  continueButton: {
    backgroundColor: Colors.secondary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  continueButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'InstrumentSerif-Regular',
  },
});

