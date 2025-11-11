import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { doc, onSnapshot } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ProfileSetupOverlay from '../../components/ProfileSetupOverlay';
import { Colors } from '../../constants/Colors.js';
import { MUSIC_GENRES } from '../../constants/Genres.js';
import { auth, db } from '../../utils/firebase.js';
import FontAwesome from '@expo/vector-icons/FontAwesome';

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

    // Helper function to get genre info
    const getGenreInfo = (genreId) => {
        return MUSIC_GENRES.find(g => g.id === genreId) || { name: genreId, emoji: '🎵' };
    };

    return (
        <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <Text style={[styles.title, styles.titleText]}>Home</Text>
                
                {/* User Profile Card */}
                {userData && (
                    <View style={styles.profileCard}>
                        <View style={styles.profileHeader}>
                            {userData.profilePicture ? (
                                <Image 
                                    source={{ uri: userData.profilePicture }} 
                                    style={styles.profileImage}
                                />
                            ) : (
                                <View style={styles.profileImagePlaceholder}>
                                    <Ionicons name="person" size={40} color="white" />
                                </View>
                            )}
                            <View style={styles.profileInfo}>
                                <Text style={styles.profileName}>{userData.displayName || 'User'}</Text>
                                <Text style={styles.profileEmail}>{userData.email}</Text>
                                {userData.linked?.spotify?.connected && (
                                    <View style={styles.spotifyBadge}>
                                        <Ionicons name="musical-notes" size={14} color="#1DB954" />
                                        <Text style={styles.spotifyBadgeText}>Spotify Connected</Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    </View>
                )}

                {/* Spotify Profile Info */}
                {userData?.spotify && (
                    <View style={styles.card}>
                        <View style={styles.cardHeader}>
                            <FontAwesome name="spotify" size={24} color="#1DB954" />
                            <Text style={styles.cardTitle}>Spotify Profile</Text>
                        </View>
                        <View style={styles.spotifyInfo}>
                            {userData.spotify.displayName && (
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Display Name:</Text>
                                    <Text style={styles.infoValue}>{userData.spotify.displayName}</Text>
                                </View>
                            )}
                            {userData.spotify.product && (
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Account Type:</Text>
                                    <Text style={[styles.infoValue, styles.premiumText]}>
                                        {userData.spotify.product.toUpperCase()}
                                    </Text>
                                </View>
                            )}
                            {userData.spotify.country && (
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Country:</Text>
                                    <Text style={styles.infoValue}>{userData.spotify.country}</Text>
                                </View>
                            )}
                            {userData.spotify.followersTotal !== null && userData.spotify.followersTotal !== undefined && (
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Followers:</Text>
                                    <Text style={styles.infoValue}>{userData.spotify.followersTotal}</Text>
                                </View>
                            )}
                        </View>
                    </View>
                )}

                {/* Favorite Genres */}
                {userData?.favoriteGenres && userData.favoriteGenres.length > 0 && (
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Your Favorite Genres</Text>
                        <View style={styles.genreContainer}>
                            {userData.favoriteGenres.map((genreId) => {
                                const genre = getGenreInfo(genreId);
                                return (
                                    <View key={genreId} style={styles.genreChip}>
                                        <Text style={styles.genreEmoji}>{genre.emoji}</Text>
                                        <Text style={styles.genreText}>{genre.name}</Text>
                                    </View>
                                );
                            })}
                        </View>
                    </View>
                )}

                {!homeSnapshot ? (
                    <View style={styles.emptyState}>
                        <Ionicons name="musical-notes-outline" size={60} color="rgba(255,255,255,0.3)" />
                        <Text style={styles.emptyStateTitle}>No Music Data Yet</Text>
                        <Text style={styles.description}>
                            {userData?.linked?.spotify?.connected 
                                ? 'Your music data is being synced...' 
                                : 'Connect your Spotify account to see your music data'}
                        </Text>
                    </View>
                ) : (
                    <>
                        {/* Top Artists */}
                        {homeSnapshot.topArtists && homeSnapshot.topArtists.length > 0 && (
                            <View style={styles.card}>
                                <Text style={styles.cardTitle}>Your Top Artists</Text>
                                {homeSnapshot.topArtists.slice(0, 10).map((artist, index) => (
                                    <View key={artist.id} style={styles.artistItem}>
                                        <Text style={styles.itemRank}>{index + 1}</Text>
                                        {artist.images && artist.images.length > 0 && artist.images[0]?.url ? (
                                            <Image 
                                                source={{ uri: artist.images[0].url }} 
                                                style={styles.artistImage}
                                            />
                                        ) : (
                                            <View style={styles.artistImagePlaceholder}>
                                                <Ionicons name="person" size={20} color="white" />
                                            </View>
                                        )}
                                        <View style={styles.artistInfo}>
                                            <Text style={styles.itemText}>{artist.name}</Text>
                                            {artist.genres && artist.genres.length > 0 && (
                                                <Text style={styles.itemSubtext}>
                                                    {artist.genres.slice(0, 2).join(', ')}
                                                </Text>
                                            )}
                                        </View>
                                        {artist.popularity && (
                                            <View style={styles.popularityBadge}>
                                                <Ionicons name="flame" size={14} color="#FF6B6B" />
                                                <Text style={styles.popularityText}>{artist.popularity}</Text>
                                            </View>
                                        )}
                                    </View>
                                ))}
                            </View>
                        )}

                        {/* Top Tracks */}
                        {homeSnapshot.topTracks && homeSnapshot.topTracks.length > 0 && (
                            <View style={styles.card}>
                                <Text style={styles.cardTitle}>Your Top Tracks</Text>
                                {homeSnapshot.topTracks.slice(0, 10).map((track, index) => (
                                    <View key={track.id} style={styles.trackItem}>
                                        <Text style={styles.itemRank}>{index + 1}</Text>
                                        {track.album?.images && track.album.images.length > 0 && track.album.images[0]?.url ? (
                                            <Image 
                                                source={{ uri: track.album.images[0].url }} 
                                                style={styles.albumArt}
                                            />
                                        ) : (
                                            <View style={styles.albumArtPlaceholder}>
                                                <Ionicons name="musical-note" size={20} color="white" />
                                            </View>
                                        )}
                                        <View style={styles.trackInfo}>
                                            <Text style={styles.itemText} numberOfLines={1}>{track.name}</Text>
                                            <Text style={styles.itemSubtext} numberOfLines={1}>
                                                {track.artistNames?.join(', ')}
                                            </Text>
                                            {track.album?.name && (
                                                <Text style={styles.albumName} numberOfLines={1}>
                                                    {track.album.name}
                                                </Text>
                                            )}
                                        </View>
                                        {track.popularity && (
                                            <View style={styles.popularityBadge}>
                                                <Ionicons name="flame" size={14} color="#FF6B6B" />
                                                <Text style={styles.popularityText}>{track.popularity}</Text>
                                            </View>
                                        )}
                                    </View>
                                ))}
                            </View>
                        )}
                    </>
                )}

                {/* Account Stats */}
                {userData && (
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Account Info</Text>
                        <View style={styles.statsContainer}>
                            <View style={styles.statItem}>
                                <Ionicons name="calendar-outline" size={24} color={Colors.secondary} />
                                <Text style={styles.statLabel}>Member Since</Text>
                                <Text style={styles.statValue}>
                                    {userData.createdAt ? new Date(userData.createdAt.toDate()).toLocaleDateString() : 'N/A'}
                                </Text>
                            </View>
                            {userData.linked?.spotify?.connectedAt && (
                                <View style={styles.statItem}>
                                    <Ionicons name="musical-notes" size={24} color="#1DB954" />
                                    <Text style={styles.statLabel}>Spotify Connected</Text>
                                    <Text style={styles.statValue}>
                                        {new Date(userData.linked.spotify.connectedAt.toDate()).toLocaleDateString()}
                                    </Text>
                                </View>
                            )}
                            {userData.status?.lastSyncAt && (
                                <View style={styles.statItem}>
                                    <Ionicons name="sync-outline" size={24} color={Colors.secondary} />
                                    <Text style={styles.statLabel}>Last Sync</Text>
                                    <Text style={styles.statValue}>
                                        {new Date(userData.status.lastSyncAt.toDate()).toLocaleDateString()}
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>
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
        paddingBottom: 110,
    },
    title: {
        marginBottom: 20,
    },
    titleText: {
        fontSize: 36,
        fontWeight: 'bold',
        color: "white",
        fontFamily: 'InstrumentSerif-Regular',
    },
    // Profile Card Styles
    profileCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        borderRadius: 20,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    profileHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    profileImage: {
        width: 70,
        height: 70,
        borderRadius: 35,
        marginRight: 15,
        borderWidth: 3,
        borderColor: Colors.secondary,
    },
    profileImagePlaceholder: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: Colors.secondary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    profileInfo: {
        flex: 1,
    },
    profileName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        marginBottom: 4,
    },
    profileEmail: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.7)',
        fontFamily: 'Inter-VariableFont',
        marginBottom: 8,
    },
    spotifyBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(29, 185, 84, 0.2)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 15,
        alignSelf: 'flex-start',
        gap: 5,
    },
    spotifyBadgeText: {
        color: '#1DB954',
        fontSize: 12,
        fontWeight: '600',
        fontFamily: 'Inter-VariableFont',
    },
    // Card Styles
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 20,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        gap: 10,
    },
    cardTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 15,
        fontFamily: 'InstrumentSerif-Regular',
    },
    // Spotify Info Styles
    spotifyInfo: {
        gap: 12,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    infoLabel: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.7)',
        fontFamily: 'Inter-VariableFont',
    },
    infoValue: {
        fontSize: 15,
        color: 'white',
        fontWeight: '600',
        fontFamily: 'Inter-VariableFont',
    },
    premiumText: {
        color: '#1DB954',
    },
    // Genre Styles
    genreContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    genreChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(155, 101, 226, 0.3)',
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderRadius: 20,
        gap: 6,
    },
    genreEmoji: {
        fontSize: 16,
    },
    genreText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'Inter-VariableFont',
    },
    // Empty State Styles
    emptyState: {
        alignItems: 'center',
        marginTop: 60,
        marginBottom: 40,
    },
    emptyStateTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
        marginTop: 20,
        marginBottom: 10,
        fontFamily: 'InstrumentSerif-Regular',
    },
    description: {
        textAlign: 'center',
        opacity: 0.6,
        color: "white",
        fontSize: 14,
        fontFamily: 'Inter-VariableFont',
        paddingHorizontal: 40,
    },
    loadingText: {
        color: "white",
        marginTop: 16,
        fontSize: 16,
        fontFamily: 'Inter-VariableFont',
    },
    // Artist Item Styles
    artistItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        padding: 12,
        borderRadius: 12,
        marginBottom: 10,
    },
    itemRank: {
        fontSize: 18,
        fontWeight: 'bold',
        color: 'white',
        marginRight: 12,
        width: 25,
        fontFamily: 'InstrumentSerif-Regular',
    },
    artistImage: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginRight: 12,
    },
    artistImagePlaceholder: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    artistInfo: {
        flex: 1,
    },
    itemText: {
        fontSize: 16,
        color: "white",
        fontWeight: '600',
        fontFamily: 'Inter-VariableFont',
        marginBottom: 2,
    },
    itemSubtext: {
        fontSize: 13,
        color: "rgba(255, 255, 255, 0.6)",
        fontFamily: 'Inter-VariableFont',
    },
    // Track Item Styles
    trackItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        padding: 12,
        borderRadius: 12,
        marginBottom: 10,
    },
    albumArt: {
        width: 50,
        height: 50,
        borderRadius: 8,
        marginRight: 12,
    },
    albumArtPlaceholder: {
        width: 50,
        height: 50,
        borderRadius: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    trackInfo: {
        flex: 1,
    },
    albumName: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.5)',
        fontFamily: 'Inter-VariableFont',
        marginTop: 2,
    },
    // Popularity Badge
    popularityBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 107, 107, 0.2)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 4,
    },
    popularityText: {
        color: '#FF6B6B',
        fontSize: 12,
        fontWeight: 'bold',
        fontFamily: 'Inter-VariableFont',
    },
    // Stats Styles
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        flexWrap: 'wrap',
        gap: 15,
    },
    statItem: {
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        padding: 15,
        borderRadius: 15,
        minWidth: 100,
        flex: 1,
    },
    statLabel: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.7)',
        marginTop: 8,
        marginBottom: 4,
        textAlign: 'center',
        fontFamily: 'Inter-VariableFont',
    },
    statValue: {
        fontSize: 13,
        color: 'white',
        fontWeight: '600',
        textAlign: 'center',
        fontFamily: 'Inter-VariableFont',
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
});
