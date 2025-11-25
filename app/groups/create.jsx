import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { Colors } from '../../constants/Colors.js';
import { MUSIC_GENRES } from '../../constants/Genres.js';
import { useAuth } from '../../hooks/useAuth';
import { createPrivateGroupChat, createPublicChat } from '../../services/firestoreService';

export default function CreateGroupScreen() {
    const { user } = useAuth();
    const router = useRouter();
    const [groupName, setGroupName] = useState('');
    const [description, setDescription] = useState('');
    const [selectedGenre, setSelectedGenre] = useState('general');
    const [isPublic, setIsPublic] = useState(true);
    const [creating, setCreating] = useState(false);
    const [groupImage, setGroupImage] = useState(null);
    const [uploadingImage, setUploadingImage] = useState(false);

    const pickImage = async () => {
        try {
            // Request permissions
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            
            if (status !== 'granted') {
                Alert.alert(
                    'Permission Required',
                    'Please allow access to your photo library to upload a group image.'
                );
                return;
            }

            // Launch image picker
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.7,
            });

            if (!result.canceled && result.assets[0]) {
                setGroupImage(result.assets[0].uri);
            }
        } catch (error) {
            console.error('Error picking image:', error);
            Alert.alert('Error', 'Could not pick image. Please try again.');
        }
    };

    const uploadGroupImage = async (imageUri) => {
        try {
            const storage = getStorage();
            const filename = `group-images/${user.uid}-${Date.now()}.jpg`;
            const storageRef = ref(storage, filename);

            // Fetch the image
            const response = await fetch(imageUri);
            const blob = await response.blob();

            // Upload to Firebase Storage
            await uploadBytes(storageRef, blob);

            // Get the download URL
            const downloadURL = await getDownloadURL(storageRef);
            return downloadURL;
        } catch (error) {
            console.error('Error uploading image:', error);
            throw error;
        }
    };

    const handleCreate = async () => {
        // Validation
        if (!groupName.trim()) {
            Alert.alert('Error', 'Please enter a group name');
            return;
        }

        if (groupName.trim().length < 3) {
            Alert.alert('Error', 'Group name must be at least 3 characters');
            return;
        }

        if (!user?.uid) {
            Alert.alert('Error', 'You must be logged in to create a group');
            return;
        }

        setCreating(true);

        try {
            // Upload image if one was selected
            let imageUrl = null;
            if (groupImage) {
                setUploadingImage(true);
                imageUrl = await uploadGroupImage(groupImage);
                setUploadingImage(false);
            }

            const chatData = {
                name: groupName.trim(),
                description: description.trim(),
                genre: selectedGenre,
                createdBy: user.uid,
                members: [user.uid],
                image: imageUrl,
            };

            let chatId;
            if (isPublic) {
                chatId = await createPublicChat(chatData);
            } else {
                chatId = await createPrivateGroupChat(chatData);
            }

            console.log('Group created successfully:', chatId);

            // Navigate to the group chat
            router.push({
                pathname: '/(tabs)/chat/[id]',
                params: {
                    id: chatId,
                    isGroup: 'true',
                    isPublic: isPublic ? 'true' : 'false'
                }
            });
        } catch (error) {
            console.error('Error creating group:', error);
            Alert.alert(
                'Error',
                error.message || 'Could not create group. Please try again.'
            );
            setCreating(false);
            setUploadingImage(false);
        }
    };

    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.keyboardView}
                >
                    {/* Header */}
                    <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="chevron-back" size={28} color="white" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Create Group</Text>
                    <View style={styles.placeholderButton} />
                </View>

                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.content}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Group Icon / Image */}
                    <View style={styles.groupIconContainer}>
                        <TouchableOpacity 
                            style={styles.groupIcon}
                            onPress={pickImage}
                            activeOpacity={0.7}
                        >
                            {groupImage ? (
                                <Image 
                                    source={{ uri: groupImage }} 
                                    style={styles.groupIconImage}
                                />
                            ) : (
                                <Ionicons name="camera" size={40} color="white" />
                            )}
                        </TouchableOpacity>
                        <Text style={styles.groupIconLabel}>
                            {groupImage ? 'Tap to change' : 'Tap to add group image'}
                        </Text>
                    </View>

                    {/* Group Name */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Group Name *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter group name"
                            placeholderTextColor="rgba(255, 255, 255, 0.5)"
                            value={groupName}
                            onChangeText={setGroupName}
                            maxLength={50}
                        />
                    </View>

                    {/* Description */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Description (Optional)</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="What's this group about?"
                            placeholderTextColor="rgba(255, 255, 255, 0.5)"
                            value={description}
                            onChangeText={setDescription}
                            multiline
                            maxLength={200}
                        />
                    </View>

                    {/* Genre Selection */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Genre</Text>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.genreList}
                        >
                            <TouchableOpacity
                                style={[
                                    styles.genreOption,
                                    selectedGenre === 'general' && styles.genreOptionSelected,
                                ]}
                                onPress={() => setSelectedGenre('general')}
                            >
                                <Text style={styles.genreOptionEmoji}>🎵</Text>
                                <Text
                                    style={[
                                        styles.genreOptionText,
                                        selectedGenre === 'general' && styles.genreOptionTextSelected,
                                    ]}
                                >
                                    General
                                </Text>
                            </TouchableOpacity>

                            {MUSIC_GENRES.slice(0, 10).map((genre) => (
                                <TouchableOpacity
                                    key={genre.id}
                                    style={[
                                        styles.genreOption,
                                        selectedGenre === genre.id && styles.genreOptionSelected,
                                    ]}
                                    onPress={() => setSelectedGenre(genre.id)}
                                >
                                    <Text style={styles.genreOptionEmoji}>{genre.emoji}</Text>
                                    <Text
                                        style={[
                                            styles.genreOptionText,
                                            selectedGenre === genre.id &&
                                                styles.genreOptionTextSelected,
                                        ]}
                                    >
                                        {genre.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    {/* Privacy Toggle */}
                    <View style={styles.inputGroup}>
                        <View style={styles.privacyHeader}>
                            <View style={styles.privacyInfo}>
                                <Text style={styles.label}>Public Group</Text>
                                <Text style={styles.privacyDescription}>
                                    {isPublic
                                        ? 'Anyone can find and join this group'
                                        : 'Only invited members can join'}
                                </Text>
                            </View>
                            <Switch
                                value={isPublic}
                                onValueChange={setIsPublic}
                                trackColor={{
                                    false: 'rgba(255, 255, 255, 0.3)',
                                    true: Colors.secondary,
                                }}
                                thumbColor="white"
                            />
                        </View>
                    </View>

                    {/* Info Box */}
                    <View style={styles.infoBox}>
                        <Ionicons name="information-circle" size={20} color={Colors.secondary} />
                        <Text style={styles.infoText}>
                            {isPublic
                                ? 'Public groups appear in search and can be joined by anyone.'
                                : 'Private groups are invite-only and won\'t appear in public searches.'}
                        </Text>
                    </View>

                    {/* Create Button */}
                    <TouchableOpacity
                        style={[styles.createButton, (creating || uploadingImage) && styles.createButtonDisabled]}
                        onPress={handleCreate}
                        disabled={creating || uploadingImage || !groupName.trim()}
                    >
                        {creating || uploadingImage ? (
                            <>
                                <ActivityIndicator size="small" color="white" />
                                <Text style={styles.createButtonText}>
                                    {uploadingImage ? 'Uploading Image...' : 'Creating...'}
                                </Text>
                            </>
                        ) : (
                            <>
                                <Ionicons name="checkmark-circle" size={24} color="white" />
                                <Text style={styles.createButtonText}>Create Group</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    keyboardView: {
        flex: 1,
    },
    header: {
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    backButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholderButton: {
        width: 40,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
    },
    scrollView: {
        flex: 1,
    },
    content: {
        padding: 24,
        paddingBottom: 40,
    },
    groupIconContainer: {
        alignItems: 'center',
        marginBottom: 35,
        marginTop: 10,
    },
    groupIcon: {
        width: 110,
        height: 110,
        borderRadius: 55,
        backgroundColor: 'rgba(155, 101, 226, 0.25)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
        borderWidth: 3,
        borderColor: 'rgba(155, 101, 226, 0.4)',
        overflow: 'hidden',
    },
    groupIconImage: {
        width: 110,
        height: 110,
        borderRadius: 55,
    },
    groupIconLabel: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.5)',
        fontFamily: 'Inter-VariableFont',
        fontWeight: '500',
    },
    inputGroup: {
        marginBottom: 28,
    },
    label: {
        fontSize: 17,
        fontWeight: '600',
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        marginBottom: 12,
        letterSpacing: 0.3,
    },
    input: {
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        borderRadius: 16,
        paddingHorizontal: 20,
        paddingVertical: 16,
        fontSize: 16,
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.25)',
    },
    textArea: {
        minHeight: 110,
        paddingTop: 16,
        textAlignVertical: 'top',
    },
    genreList: {
        gap: 12,
        paddingVertical: 8,
    },
    genreOption: {
        paddingHorizontal: 22,
        paddingVertical: 14,
        borderRadius: 24,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.18)',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    genreOptionSelected: {
        backgroundColor: Colors.secondary,
        borderColor: Colors.secondary,
        borderWidth: 2,
    },
    genreOptionEmoji: {
        fontSize: 20,
    },
    genreOptionText: {
        fontSize: 15,
        color: 'rgba(255, 255, 255, 0.7)',
        fontFamily: 'Inter-VariableFont',
        fontWeight: '600',
    },
    genreOptionTextSelected: {
        color: 'white',
    },
    privacyHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.25)',
    },
    privacyInfo: {
        flex: 1,
        marginRight: 16,
    },
    privacyDescription: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.65)',
        fontFamily: 'Inter-VariableFont',
        marginTop: 6,
        lineHeight: 18,
    },
    infoBox: {
        flexDirection: 'row',
        gap: 12,
        padding: 16,
        backgroundColor: 'rgba(155, 101, 226, 0.18)',
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: 'rgba(155, 101, 226, 0.35)',
        marginBottom: 30,
    },
    infoText: {
        flex: 1,
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.85)',
        fontFamily: 'Inter-VariableFont',
        lineHeight: 19,
    },
    createButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        backgroundColor: Colors.secondary,
        paddingVertical: 18,
        borderRadius: 28,
        marginTop: 10,
        shadowColor: Colors.secondary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    createButtonDisabled: {
        opacity: 0.5,
        shadowOpacity: 0.1,
    },
    createButtonText: {
        fontSize: 18,
        fontWeight: '700',
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        letterSpacing: 0.5,
    },
});

