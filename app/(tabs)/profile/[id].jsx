import AntDesign from '@expo/vector-icons/AntDesign';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { doc, onSnapshot, serverTimestamp, updateDoc } from 'firebase/firestore';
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
    'terms-of-service': {
        title: 'Terms of Service',
        icon: 'book',
    },
    'privacy-policy': {
        title: 'Privacy Policy',
        icon: 'lock',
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
            case 'terms-of-service':
                return <TermsOfServiceContent />;
            case 'privacy-policy':
                return <PrivacyPolicyContent />;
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
            const imageRef = ref(storage, `profile_pictures/${user.uid}/${Date.now()}.jpg`);
            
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
        </View>
    );
}

// Link Account Component
function LinkAccountContent() {
    const { user } = useAuth();
    const router = useRouter();
    const [userData, setUserData] = useState(null);
    const [unlinking, setUnlinking] = useState(false);

    useEffect(() => {
        if (!user?.uid) return;

        const userRef = doc(db, 'users', user.uid);
        const unsubscribe = onSnapshot(userRef, async (snap) => {
            const data = snap.data();
            setUserData(data);
            
            // Fix: If user has Spotify data but connected flag is false, update it
            if (data?.spotify && data?.spotify?.spotifyUserId && !data?.linked?.spotify?.connected) {
                try {
                    await updateDoc(userRef, {
                        'linked.spotify.connected': true,
                        updatedAt: serverTimestamp(),
                    });
                    console.log('Fixed Spotify connected flag for existing user');
                } catch (error) {
                    console.error('Error fixing Spotify connected flag:', error);
                }
            }
        }, (error) => {
            console.error('Error fetching user data:', error);
        });

        return () => unsubscribe();
    }, [user]);

    const handleLinkSpotify = () => {
        router.push('/(auth)/music-linking');
    };

    const handleUnlinkSpotify = async () => {
        Alert.alert(
            'Unlink Spotify',
            'Are you sure you want to unlink your Spotify account? This will disconnect your account and you\'ll need to reconnect to use Spotify features.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Unlink',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            setUnlinking(true);
                            const { unlinkSpotifyAccount } = await import('../../../services/firestoreService');
                            await unlinkSpotifyAccount(user.uid);
                            Alert.alert('Success', 'Spotify account unlinked successfully');
                        } catch (error) {
                            console.error('Error unlinking Spotify:', error);
                            Alert.alert('Error', 'Failed to unlink Spotify account. Please try again.');
                        } finally {
                            setUnlinking(false);
                        }
                    }
                }
            ]
        );
    };

    const isConnected = userData?.linked?.spotify?.connected;
    const spotifyDisplayName = userData?.spotify?.displayName;
    const spotifyImageUrl = userData?.spotify?.imageUrl;

    return (
        <View style={styles.linkAccountContent}>
            <Text style={styles.linkAccountDescription}>
                Connect your music streaming accounts to share and discover music with friends
            </Text>

            <View style={styles.accountOptions}>
                <TouchableOpacity 
                    style={styles.accountOption}
                    onPress={isConnected ? undefined : handleLinkSpotify}
                    disabled={unlinking}
                >
                    <View style={styles.accountOptionLeft}>
                        {spotifyImageUrl ? (
                            <Image 
                                source={{ uri: spotifyImageUrl }} 
                                style={styles.accountIconImage}
                            />
                        ) : (
                            <View style={[styles.accountIcon, { backgroundColor: '#1DB954' }]}>
                                <Text style={styles.accountIconText}>S</Text>
                            </View>
                        )}
                        <View>
                            <Text style={styles.accountOptionTitle}>Spotify</Text>
                            {isConnected ? (
                                <View style={styles.connectedStatus}>
                                    <Ionicons name="checkmark-circle" size={16} color="#1DB954" />
                                    <Text style={styles.accountOptionSubtitleConnected}>
                                        {spotifyDisplayName || 'Connected'}
                                    </Text>
                                </View>
                            ) : (
                                <Text style={styles.accountOptionSubtitle}>Not connected</Text>
                            )}
                        </View>
                    </View>
                    {isConnected ? (
                        <TouchableOpacity
                            onPress={handleUnlinkSpotify}
                            disabled={unlinking}
                            style={styles.unlinkButton}
                        >
                            {unlinking ? (
                                <ActivityIndicator size="small" color="#ff4444" />
                            ) : (
                                <Text style={styles.unlinkButtonText}>Unlink</Text>
                            )}
                        </TouchableOpacity>
                    ) : (
                        <AntDesign name="right" size={20} color="rgba(255, 255, 255, 0.6)" />
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}

// Terms of Service Component
function TermsOfServiceContent() {
    return (
        <View style={styles.legalContent}>
            <Text style={styles.legalTitle}>Terms of Service</Text>
            <Text style={styles.legalLastUpdated}>Last Updated: {new Date().toLocaleDateString()}</Text>
            
            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>1. Acceptance of Terms</Text>
                <Text style={styles.legalText}>
                    By accessing and using Sound-Link, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
                </Text>
            </View>

            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>2. Use License</Text>
                <Text style={styles.legalText}>
                    Permission is granted to temporarily use Sound-Link for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
                </Text>
                <Text style={styles.legalBullet}>• Modify or copy the materials</Text>
                <Text style={styles.legalBullet}>• Use the materials for any commercial purpose</Text>
                <Text style={styles.legalBullet}>• Attempt to reverse engineer any software contained in Sound-Link</Text>
                <Text style={styles.legalBullet}>• Remove any copyright or other proprietary notations from the materials</Text>
            </View>

            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>3. User Accounts</Text>
                <Text style={styles.legalText}>
                    You are responsible for maintaining the confidentiality of your account and password. You agree to accept responsibility for all activities that occur under your account or password.
                </Text>
            </View>

            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>4. Content and Conduct</Text>
                <Text style={styles.legalText}>
                    You agree not to use Sound-Link to upload, post, or transmit any content that is unlawful, harmful, threatening, abusive, or otherwise objectionable. You are solely responsible for the content you share on the platform.
                </Text>
            </View>

            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>5. Third-Party Services</Text>
                <Text style={styles.legalText}>
                    Sound-Link may integrate with third-party services such as Spotify. Your use of these services is subject to their respective terms of service and privacy policies.
                </Text>
            </View>

            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>6. Limitation of Liability</Text>
                <Text style={styles.legalText}>
                    In no event shall Sound-Link or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on Sound-Link.
                </Text>
            </View>

            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>7. Changes to Terms</Text>
                <Text style={styles.legalText}>
                    Sound-Link may revise these terms of service at any time without notice. By using this service you are agreeing to be bound by the then current version of these terms of service.
                </Text>
            </View>

            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>8. Contact Information</Text>
                <Text style={styles.legalText}>
                    If you have any questions about these Terms of Service, please contact us through the app or at support@soundlink.com
                </Text>
            </View>
        </View>
    );
}

// Privacy Policy Component
function PrivacyPolicyContent() {
    return (
        <View style={styles.legalContent}>
            <Text style={styles.legalTitle}>Privacy Policy</Text>
            <Text style={styles.legalLastUpdated}>Last Updated: {new Date().toLocaleDateString()}</Text>
            
            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>1. Introduction</Text>
                <Text style={styles.legalText}>
                    Sound-Link ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application.
                </Text>
            </View>

            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>2. Information We Collect</Text>
                <Text style={styles.legalText}>
                    We collect information that you provide directly to us, including:
                </Text>
                <Text style={styles.legalBullet}>• Account information (name, email, profile picture)</Text>
                <Text style={styles.legalBullet}>• Music preferences and listening history</Text>
                <Text style={styles.legalBullet}>• Content you create, share, or post</Text>
                <Text style={styles.legalBullet}>• Information from connected third-party services (e.g., Spotify)</Text>
            </View>

            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>3. How We Use Your Information</Text>
                <Text style={styles.legalText}>
                    We use the information we collect to:
                </Text>
                <Text style={styles.legalBullet}>• Provide, maintain, and improve our services</Text>
                <Text style={styles.legalBullet}>• Personalize your experience</Text>
                <Text style={styles.legalBullet}>• Communicate with you about your account and our services</Text>
                <Text style={styles.legalBullet}>• Detect, prevent, and address technical issues</Text>
            </View>

            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>4. Information Sharing</Text>
                <Text style={styles.legalText}>
                    We do not sell your personal information. We may share your information only in the following circumstances:
                </Text>
                <Text style={styles.legalBullet}>• With your consent</Text>
                <Text style={styles.legalBullet}>• To comply with legal obligations</Text>
                <Text style={styles.legalBullet}>• To protect our rights and safety</Text>
                <Text style={styles.legalBullet}>• With service providers who assist us in operating our app</Text>
            </View>

            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>5. Data Security</Text>
                <Text style={styles.legalText}>
                    We implement appropriate technical and organizational security measures to protect your personal information. However, no method of transmission over the internet is 100% secure.
                </Text>
            </View>

            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>6. Third-Party Services</Text>
                <Text style={styles.legalText}>
                    Our app may contain links to third-party services (such as Spotify). We are not responsible for the privacy practices of these third parties. We encourage you to review their privacy policies.
                </Text>
            </View>

            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>7. Your Rights</Text>
                <Text style={styles.legalText}>
                    You have the right to:
                </Text>
                <Text style={styles.legalBullet}>• Access and update your personal information</Text>
                <Text style={styles.legalBullet}>• Delete your account and associated data</Text>
                <Text style={styles.legalBullet}>• Opt-out of certain data collection practices</Text>
                <Text style={styles.legalBullet}>• Request a copy of your data</Text>
            </View>

            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>8. Children's Privacy</Text>
                <Text style={styles.legalText}>
                    Our service is not intended for children under the age of 13. We do not knowingly collect personal information from children under 13.
                </Text>
            </View>

            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>9. Changes to This Policy</Text>
                <Text style={styles.legalText}>
                    We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last Updated" date.
                </Text>
            </View>

            <View style={styles.legalSection}>
                <Text style={styles.legalSectionTitle}>10. Contact Us</Text>
                <Text style={styles.legalText}>
                    If you have any questions about this Privacy Policy, please contact us at privacy@soundlink.com
                </Text>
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
        fontFamily: 'InstrumentSerif-Regular',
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
        fontFamily: 'InstrumentSerif-Regular',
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
        fontFamily: 'InstrumentSerif-Regular',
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
        fontFamily: 'InstrumentSerif-Regular',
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
        fontFamily: 'InstrumentSerif-Regular',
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
        fontFamily: 'InstrumentSerif-Regular',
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
        fontFamily: 'InstrumentSerif-Regular',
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
        fontFamily: 'InstrumentSerif-Regular',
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
        fontFamily: 'InstrumentSerif-Regular',
    },
    accountOptionSubtitle: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 14,
    },
    accountIconImage: {
        width: 48,
        height: 48,
        borderRadius: 24,
    },
    connectedStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 4,
    },
    accountOptionSubtitleConnected: {
        color: '#1DB954',
        fontSize: 14,
        fontWeight: '600',
    },
    unlinkButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
        backgroundColor: 'rgba(255, 68, 68, 0.2)',
        borderWidth: 1,
        borderColor: 'rgba(255, 68, 68, 0.5)',
    },
    unlinkButtonText: {
        color: '#ff4444',
        fontSize: 14,
        fontWeight: '600',
    },
    // Legal Content Styles
    legalContent: {
        padding: 20,
        paddingBottom: 40,
    },
    legalTitle: {
        color: 'white',
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 8,
        fontFamily: 'InstrumentSerif-Regular',
    },
    legalLastUpdated: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 14,
        marginBottom: 24,
        fontFamily: 'InstrumentSerif-Regular',
    },
    legalSection: {
        marginBottom: 24,
    },
    legalSectionTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 12,
        fontFamily: 'InstrumentSerif-Regular',
    },
    legalText: {
        color: 'rgba(255, 255, 255, 0.9)',
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 8,
        fontFamily: 'InstrumentSerif-Regular',
    },
    legalBullet: {
        color: 'rgba(255, 255, 255, 0.9)',
        fontSize: 16,
        lineHeight: 24,
        marginLeft: 16,
        marginBottom: 4,
        fontFamily: 'InstrumentSerif-Regular',
    },
});

