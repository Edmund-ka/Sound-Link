import AntDesign from '@expo/vector-icons/AntDesign';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../constants/Colors.js';
import { useAuth } from '../../../hooks/useAuth';
import { db } from '../../../utils/firebase.js';

// Menu item configurations
const menuItems = {
    'edit-profile': {
        title: 'Edit Profile',
        icon: 'user',
    },
    'favorites': {
        title: 'Favorites & Likes',
        icon: 'heart',
    },
    'settings': {
        title: 'Settings',
        icon: 'setting',
    },
    'link-account': {
        title: 'Link Account',
        icon: 'link',
    },
};

export default function ProfileDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const navigation = useNavigation();
    const { user } = useAuth();
    
    const menuItem = menuItems[id] || menuItems['edit-profile'];

    // Hide tab bar on this screen
    useEffect(() => {
        const parent = navigation.getParent();
        if (parent) {
            parent.setOptions({
                tabBarStyle: { display: 'none' },
            });
        }

        // Show tab bar when leaving this screen
        return () => {
            if (parent) {
                parent.setOptions({
                    tabBarStyle: {
                        display: 'flex',
                        position: 'absolute',
                        bottom: 20,
                        left: 20,
                        right: 20,
                        height: 75,
                        borderRadius: 40,
                        backgroundColor: 'rgba(255, 255, 255, 0.08)',
                        borderWidth: 0,
                        borderColor: 'rgba(255, 255, 255, 0.2)',
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 8 },
                        shadowOpacity: 0.35,
                        shadowRadius: 16,
                        marginHorizontal: 15,
                        elevation: 8,
                        overflow: 'hidden',
                        paddingBottom: Platform.OS === 'ios' ? 20 : 10,
                        paddingTop: 10,
                    },
                });
            }
        };
    }, [navigation]);

    const renderContent = () => {
        switch (id) {
            case 'edit-profile':
                return <EditProfileContent user={user} />;
            case 'favorites':
                return <FavoritesContent />;
            case 'settings':
                return <SettingsContent />;
            case 'link-account':
                return <LinkAccountContent />;
            default:
                return <EditProfileContent user={user} />;
        }
    };

    return (
        <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
            <SafeAreaView edges={['top']} style={styles.safeArea}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity 
                        style={styles.backButton} 
                        onPress={() => router.back()}
                    >
                        <Ionicons name="chevron-back" size={28} color="white" />
                    </TouchableOpacity>
                    
                    <Text style={styles.headerTitle}>{menuItem.title}</Text>
                    
                    <View style={styles.placeholderButton} />
                </View>

                {/* Content */}
                <ScrollView 
                    style={styles.content}
                    showsVerticalScrollIndicator={false}
                >
                    {renderContent()}
                </ScrollView>
            </SafeAreaView>
        </LinearGradient>
    );
}

// Edit Profile Component
function EditProfileContent({ user }) {
    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [bio, setBio] = useState('');
    const [profilePicture, setProfilePicture] = useState(null);
    const [userData, setUserData] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Fetch user data from Firestore
    useEffect(() => {
        if (!user?.uid) return;

        const userRef = doc(db, 'users', user.uid);
        const unsubscribe = onSnapshot(userRef, (snap) => {
            const data = snap.data();
            setUserData(data);
            setDisplayName(data?.displayName || user?.displayName || '');
            setEmail(data?.email || user?.email || '');
            setBio(data?.bio || '');
            setProfilePicture(data?.profilePicture || null);
        }, (error) => {
            console.error('Error fetching user data:', error);
        });

        return () => unsubscribe();
    }, [user]);

    const pickImage = async () => {
        // Request permissions
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Sorry, we need camera roll permissions to change your profile picture!');
            return;
        }

        // Launch image picker
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setProfilePicture(result.assets[0].uri);
        }
    };

    const uploadImage = async (uri) => {
        try {
            setUploading(true);
            const response = await fetch(uri);
            const blob = await response.blob();
            
            const storage = getStorage();
            const imageRef = ref(storage, `profile-pictures/${user.uid}/${Date.now()}.jpg`);
            
            await uploadBytes(imageRef, blob);
            const downloadURL = await getDownloadURL(imageRef);
            
            return downloadURL;
        } catch (error) {
            console.error('Error uploading image:', error);
            throw error;
        } finally {
            setUploading(false);
        }
    };

    const handleSave = async () => {
        if (!user?.uid) {
            Alert.alert('Error', 'User not authenticated');
            return;
        }

        try {
            setSaving(true);
            let profilePictureURL = profilePicture;

            // If profile picture is a local URI (newly selected), upload it
            if (profilePicture && !profilePicture.startsWith('http')) {
                profilePictureURL = await uploadImage(profilePicture);
            }

            // Update Firestore
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
                displayName: displayName.trim() || user.displayName,
                bio: bio.trim(),
                profilePicture: profilePictureURL,
                updatedAt: new Date(),
            });

            Alert.alert('Success', 'Profile updated successfully');
        } catch (error) {
            console.error('Error saving profile:', error);
            Alert.alert('Error', 'Failed to update profile. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <View style={styles.profileContent}>
            <View style={styles.profilePicSection}>
                <TouchableOpacity 
                    style={styles.profilePicWrapper}
                    onPress={pickImage}
                    disabled={uploading}
                >
                    {uploading ? (
                        <View style={styles.uploadingContainer}>
                            <ActivityIndicator size="large" color="white" />
                        </View>
                    ) : profilePicture ? (
                        <Image source={{ uri: profilePicture }} style={styles.profilePic} />
                    ) : (
                        <View style={styles.placeholder}>
                            <AntDesign name="camera" size={32} color="white" />
                        </View>
                    )}
                </TouchableOpacity>
                <TouchableOpacity 
                    style={styles.changePhotoButton}
                    onPress={pickImage}
                    disabled={uploading}
                >
                    <Text style={styles.changePhotoText}>
                        {uploading ? 'Uploading...' : 'Change Photo'}
                    </Text>
                </TouchableOpacity>
            </View>

            <View style={styles.formSection}>
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Display Name</Text>
                    <TextInput
                        style={styles.input}
                        value={displayName}
                        onChangeText={setDisplayName}
                        placeholder="Enter your name"
                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Email</Text>
                    <TextInput
                        style={[styles.input, styles.inputDisabled]}
                        value={email}
                        editable={false}
                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Bio</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        value={bio}
                        onChangeText={setBio}
                        placeholder="Tell us about yourself"
                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                        multiline
                        numberOfLines={4}
                    />
                </View>

                <TouchableOpacity 
                    style={[styles.saveButton, (saving || uploading) && styles.saveButtonDisabled]} 
                    onPress={handleSave}
                    disabled={saving || uploading}
                >
                    {saving ? (
                        <ActivityIndicator size="small" color="white" />
                    ) : (
                        <Text style={styles.saveButtonText}>Save Changes</Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}

// Favorites Component
function FavoritesContent() {
    return (
        <View style={styles.favoritesContent}>
            <View style={styles.emptyState}>
                <AntDesign name="heart" size={64} color="rgba(255, 255, 255, 0.3)" />
                <Text style={styles.emptyStateTitle}>No Favorites Yet</Text>
                <Text style={styles.emptyStateText}>
                    Songs and artists you like will appear here
                </Text>
            </View>
        </View>
    );
}

// Settings Component
function SettingsContent() {
    const [notifications, setNotifications] = React.useState(true);
    const [privateProfile, setPrivateProfile] = React.useState(false);

    return (
        <View style={styles.settingsContent}>
            <View style={styles.settingsSection}>
                <Text style={styles.sectionTitle}>Preferences</Text>
                
                <TouchableOpacity style={styles.settingRow}>
                    <View style={styles.settingLeft}>
                        <Ionicons name="notifications-outline" size={24} color="white" />
                        <Text style={styles.settingText}>Push Notifications</Text>
                    </View>
                    <TouchableOpacity 
                        style={[styles.toggle, notifications && styles.toggleActive]}
                        onPress={() => setNotifications(!notifications)}
                    >
                        <View style={[styles.toggleCircle, notifications && styles.toggleCircleActive]} />
                    </TouchableOpacity>
                </TouchableOpacity>

                <TouchableOpacity style={styles.settingRow}>
                    <View style={styles.settingLeft}>
                        <Ionicons name="lock-closed-outline" size={24} color="white" />
                        <Text style={styles.settingText}>Private Profile</Text>
                    </View>
                    <TouchableOpacity 
                        style={[styles.toggle, privateProfile && styles.toggleActive]}
                        onPress={() => setPrivateProfile(!privateProfile)}
                    >
                        <View style={[styles.toggleCircle, privateProfile && styles.toggleCircleActive]} />
                    </TouchableOpacity>
                </TouchableOpacity>
            </View>

            <View style={styles.settingsSection}>
                <Text style={styles.sectionTitle}>About</Text>
                
                <TouchableOpacity style={styles.settingRow}>
                    <Text style={styles.settingText}>Version</Text>
                    <Text style={styles.settingValue}>1.0.0</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.settingRow}>
                    <Text style={styles.settingText}>Terms of Service</Text>
                    <AntDesign name="right" size={20} color="rgba(255, 255, 255, 0.6)" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.settingRow}>
                    <Text style={styles.settingText}>Privacy Policy</Text>
                    <AntDesign name="right" size={20} color="rgba(255, 255, 255, 0.6)" />
                </TouchableOpacity>
            </View>
        </View>
    );
}

// Link Account Component
function LinkAccountContent() {
    const handleLinkAccount = (service) => {
        Alert.alert('Link Account', `Linking ${service} account...`);
        // TODO: Implement account linking
    };

    return (
        <View style={styles.linkAccountContent}>
            <Text style={styles.linkAccountDescription}>
                Connect your music streaming accounts to share and discover music with friends
            </Text>

            <View style={styles.accountOptions}>
                <TouchableOpacity 
                    style={styles.accountOption}
                    onPress={() => handleLinkAccount('Spotify')}
                >
                    <View style={styles.accountOptionLeft}>
                        <View style={[styles.accountIcon, { backgroundColor: '#1DB954' }]}>
                            <Text style={styles.accountIconText}>S</Text>
                        </View>
                        <View>
                            <Text style={styles.accountOptionTitle}>Spotify</Text>
                            <Text style={styles.accountOptionSubtitle}>Not connected</Text>
                        </View>
                    </View>
                    <AntDesign name="right" size={20} color="rgba(255, 255, 255, 0.6)" />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    backButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
        flex: 1,
        textAlign: 'center',
    },
    placeholderButton: {
        width: 40,
    },
    content: {
        flex: 1,
    },
    // Edit Profile Styles
    profileContent: {
        padding: 20,
    },
    profilePicSection: {
        alignItems: 'center',
        marginBottom: 30,
    },
    profilePicWrapper: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderWidth: 2,
        borderColor: 'white',
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    placeholder: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    profilePic: {
        width: '100%',
        height: '100%',
    },
    uploadingContainer: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    changePhotoButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
    },
    changePhotoText: {
        color: Colors.secondary,
        fontSize: 16,
        fontWeight: '600',
    },
    formSection: {
        gap: 20,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    input: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        color: 'white',
        fontSize: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    inputDisabled: {
        opacity: 0.5,
    },
    textArea: {
        minHeight: 100,
        textAlignVertical: 'top',
        paddingTop: 14,
    },
    saveButton: {
        backgroundColor: Colors.secondary,
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 10,
    },
    saveButtonDisabled: {
        opacity: 0.6,
    },
    saveButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
    // Favorites Styles
    favoritesContent: {
        flex: 1,
        padding: 20,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyStateTitle: {
        color: 'white',
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 20,
        marginBottom: 8,
    },
    emptyStateText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 16,
        textAlign: 'center',
    },
    // Settings Styles
    settingsContent: {
        padding: 20,
    },
    settingsSection: {
        marginBottom: 30,
    },
    sectionTitle: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 14,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 12,
    },
    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 12,
        paddingVertical: 16,
        paddingHorizontal: 16,
        marginBottom: 8,
    },
    settingLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    settingText: {
        color: 'white',
        fontSize: 16,
    },
    settingValue: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 16,
    },
    toggle: {
        width: 50,
        height: 30,
        borderRadius: 15,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        paddingHorizontal: 3,
    },
    toggleActive: {
        backgroundColor: Colors.secondary,
    },
    toggleCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: 'white',
    },
    toggleCircleActive: {
        alignSelf: 'flex-end',
    },
    // Link Account Styles
    linkAccountContent: {
        padding: 20,
    },
    linkAccountDescription: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 30,
        textAlign: 'center',
    },
    accountOptions: {
        gap: 12,
    },
    accountOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 12,
        paddingVertical: 16,
        paddingHorizontal: 16,
    },
    accountOptionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    accountIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    accountIconText: {
        color: 'white',
        fontSize: 20,
        fontWeight: 'bold',
    },
    accountOptionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 4,
    },
    accountOptionSubtitle: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 14,
    },
});

