import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { doc, onSnapshot } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ProfileSetupOverlay from '../../components/ProfileSetupOverlay';
import { Colors } from '../../constants/Colors.js';
import { auth, db } from '../../utils/firebase.js';

export default function HomeScreen() {
    const [homeSnapshot, setHomeSnapshot] = useState(null);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [userData, setUserData] = useState(null);
    const [showProfileSetup, setShowProfileSetup] = useState(false);

    useEffect(() => {
        // Listen to auth state
        const unsubAuth = auth.onAuthStateChanged((currentUser) => {
            setUser(currentUser);
            if (!currentUser) {
                setLoading(false);
            }
        });

        return () => unsubAuth();
    }, []);

    useEffect(() => {
        if (!user?.uid) return;

        // Subscribe to user document for real-time updates
        const userRef = doc(db, 'users', user.uid);
        const unsubscribe = onSnapshot(userRef, (snap) => {
            const data = snap.data();
            setUserData(data);
            
            if (data?.homeSnapshot) {
                setHomeSnapshot(data.homeSnapshot);
            }
            
            // Check if profile setup is needed
            if (data && !data.profileSetupCompleted) {
                setShowProfileSetup(true);
            }
            
            setLoading(false);
        }, (error) => {
            console.error('Error fetching home snapshot:', error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    const handleProfileSetupComplete = () => {
        setShowProfileSetup(false);
    };

    if (loading) {
        return (
            <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
                <View style={styles.content}>
                    <ActivityIndicator size="large" color="white" />
                    <Text style={styles.loadingText}>Loading your music...</Text>
                </View>
            </LinearGradient>
        );
    }

    if (!user) {
        return (
            <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
                <View style={styles.content}>
                    <Text style={[styles.title, styles.titleText]}>Home</Text>
                    <Text style={styles.subtitle}>Main Feed</Text>
                    <Text style={styles.description}>
                        Please log in to see your music feed
                    </Text>
                    <TouchableOpacity style={styles.button}>
                        <Link href="/(auth)/landing" style={styles.buttonText}>
                            Go to Login
                        </Link>
                    </TouchableOpacity>
                </View>
            </LinearGradient>
        );
    }

    return (
        <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
                <Text style={[styles.title, styles.titleText]}>Home</Text>
                <Text style={styles.subtitle}>Your Music Feed</Text>

                {!homeSnapshot ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.description}>
                            No music data available yet. Please complete your account setup.
                        </Text>
                    </View>
                ) : (
                    <>
                        {/* Top Artists */}
                        {homeSnapshot.topArtists && homeSnapshot.topArtists.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Your Top Artists</Text>
                                {homeSnapshot.topArtists.slice(0, 5).map((artist, index) => (
                                    <View key={artist.id} style={styles.item}>
                                        <Text style={styles.itemRank}>{index + 1}</Text>
                                        <Text style={styles.itemText}>{artist.name}</Text>
                                    </View>
                                ))}
                            </View>
                        )}

                        {/* Top Tracks */}
                        {homeSnapshot.topTracks && homeSnapshot.topTracks.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Your Top Tracks</Text>
                                {homeSnapshot.topTracks.slice(0, 5).map((track, index) => (
                                    <View key={track.id} style={styles.item}>
                                        <Text style={styles.itemRank}>{index + 1}</Text>
                                        <View>
                                            <Text style={styles.itemText}>{track.name}</Text>
                                            <Text style={styles.itemSubtext}>
                                                {track.artistNames?.join(', ')}
                                            </Text>
                                        </View>
                                    </View>
                                ))}
                            </View>
                        )}
                    </>
                )}
            </ScrollView>

            {/* Profile Setup Overlay */}
            {user && (
                <ProfileSetupOverlay
                    visible={showProfileSetup}
                    onComplete={handleProfileSetupComplete}
                    userId={user.uid}
                    spotifyGenres={userData?.spotifyGenres || []}
                />
            )}
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    content: {
        padding: 20,
        paddingTop: 60,
        paddingBottom: 110, // Extra padding for floating tab bar
    },
    title: {
        marginBottom: 8,
    },
    titleText: {
        fontSize: 32,
        fontWeight: 'bold',
        lineHeight: 32,
        color: "white",
        fontFamily: 'InstrumentSerif-Regular',
    },
    subtitle: {
        marginBottom: 24,
        opacity: 0.7,
        color: "white",
        fontSize: 16,
        fontFamily: 'Inter-VariableFont',
    },
    description: {
        textAlign: 'center',
        opacity: 0.6,
        color: "white",
        fontSize: 14,
        fontFamily: 'Inter-VariableFont',
    },
    loadingText: {
        color: "white",
        marginTop: 16,
        fontSize: 16,
        fontFamily: 'Inter-VariableFont',
    },
    emptyState: {
        alignItems: 'center',
        marginTop: 40,
    },
    button: {
        color: "white",
        backgroundColor: "#9B65E2",
        marginTop: 20,
        paddingVertical: 16,
        paddingHorizontal: 40,
        borderRadius: 30,
    },
    buttonText: {
        color: "white",
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Inter-VariableFont',
    },
    section: {
        marginTop: 32,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: "white",
        marginBottom: 16,
        fontFamily: 'InstrumentSerif-Regular',
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        padding: 16,
        borderRadius: 12,
        marginBottom: 8,
    },
    itemRank: {
        fontSize: 20,
        fontWeight: 'bold',
        color: "white",
        marginRight: 16,
        width: 30,
        fontFamily: 'InstrumentSerif-Regular',
    },
    itemText: {
        fontSize: 16,
        color: "white",
        fontWeight: '600',
        fontFamily: 'Inter-VariableFont',
    },
    itemSubtext: {
        fontSize: 14,
        color: "rgba(255, 255, 255, 0.7)",
        marginTop: 4,
        fontFamily: 'Inter-VariableFont',
    },
});
