import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { doc, onSnapshot } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, FlatList, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ProfileSetupOverlay from '../../components/ProfileSetupOverlay';
import { Colors } from '../../constants/Colors.js';
import { MUSIC_GENRES } from '../../constants/Genres.js';
import { auth, db } from '../../utils/firebase.js';
import FontAwesome from '@expo/vector-icons/FontAwesome';

const { width } = Dimensions.get('window');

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
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Your Favorite Genres</Text>
                        <ScrollView 
                            horizontal 
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.horizontalList}
                        >
                            {userData.favoriteGenres.map((genreId) => {
                                const genre = getGenreInfo(genreId);
                                return (
                                    <TouchableOpacity key={genreId} style={styles.genreCard} activeOpacity={0.8}>
                                        <Text style={styles.genreCardEmoji}>{genre.emoji}</Text>
                                        <Text style={styles.genreCardText}>{genre.name}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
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
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Your Top Artists</Text>
                                <FlatList
                                    data={homeSnapshot.topArtists.slice(0, 10)}
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.horizontalList}
                                    keyExtractor={(item) => item.id}
                                    renderItem={({ item: artist, index }) => (
                                        <TouchableOpacity style={styles.artistCard} activeOpacity={0.8}>
                                            <View style={styles.artistCardImageContainer}>
                                                {artist.images && artist.images.length > 0 && artist.images[0]?.url ? (
                                                    <Image 
                                                        source={{ uri: artist.images[0].url }} 
                                                        style={styles.artistCardImage}
                                                    />
                                                ) : (
                                                    <View style={styles.artistCardImagePlaceholder}>
                                                        <Ionicons name="person" size={50} color="white" />
                                                    </View>
                                                )}
                                                <LinearGradient
                                                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                                                    style={styles.artistCardGradient}
                                                >
                                                    <View style={styles.artistCardRank}>
                                                        <Text style={styles.artistCardRankText}>#{index + 1}</Text>
                                                    </View>
                                                </LinearGradient>
                                            </View>
                                            <View style={styles.artistCardInfo}>
                                                <Text style={styles.artistCardName} numberOfLines={1}>
                                                    {artist.name}
                                                </Text>
                                                {artist.genres && artist.genres.length > 0 && (
                                                    <Text style={styles.artistCardGenre} numberOfLines={1}>
                                                        {artist.genres[0]}
                                                    </Text>
                                                )}
                                                {artist.popularity && (
                                                    <View style={styles.artistCardPopularity}>
                                                        <Ionicons name="flame" size={12} color="#FF6B6B" />
                                                        <Text style={styles.artistCardPopularityText}>
                                                            {artist.popularity}
                                                        </Text>
                                                    </View>
                                                )}
                                            </View>
                                        </TouchableOpacity>
                                    )}
                                />
                            </View>
                        )}

                        {/* Top Tracks */}
                        {homeSnapshot.topTracks && homeSnapshot.topTracks.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Your Top Tracks</Text>
                                <FlatList
                                    data={homeSnapshot.topTracks.slice(0, 10)}
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.horizontalList}
                                    keyExtractor={(item) => item.id}
                                    renderItem={({ item: track, index }) => (
                                        <TouchableOpacity style={styles.trackCard} activeOpacity={0.8}>
                                            <View style={styles.trackCardImageContainer}>
                                                {track.album?.images && track.album.images.length > 0 && track.album.images[0]?.url ? (
                                                    <Image 
                                                        source={{ uri: track.album.images[0].url }} 
                                                        style={styles.trackCardImage}
                                                    />
                                                ) : (
                                                    <View style={styles.trackCardImagePlaceholder}>
                                                        <Ionicons name="musical-note" size={40} color="white" />
                                                    </View>
                                                )}
                                                <LinearGradient
                                                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                                                    style={styles.trackCardGradient}
                                                >
                                                    <View style={styles.trackCardRank}>
                                                        <Text style={styles.trackCardRankText}>#{index + 1}</Text>
                                                    </View>
                                                </LinearGradient>
                                            </View>
                                            <View style={styles.trackCardInfo}>
                                                <Text style={styles.trackCardName} numberOfLines={2}>
                                                    {track.name}
                                                </Text>
                                                <Text style={styles.trackCardArtist} numberOfLines={1}>
                                                    {track.artistNames?.join(', ')}
                                                </Text>
                                                {track.popularity && (
                                                    <View style={styles.trackCardPopularity}>
                                                        <Ionicons name="flame" size={11} color="#FF6B6B" />
                                                        <Text style={styles.trackCardPopularityText}>
                                                            {track.popularity}
                                                        </Text>
                                                    </View>
                                                )}
                                            </View>
                                        </TouchableOpacity>
                                    )}
                                />
                            </View>
                        )}

                        {/* Recently Played */}
                        {homeSnapshot.recentlyPlayed && homeSnapshot.recentlyPlayed.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Recently Played</Text>
                                <FlatList
                                    data={homeSnapshot.recentlyPlayed}
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.horizontalList}
                                    keyExtractor={(item, index) => `${item.track.id}-${index}`}
                                    renderItem={({ item }) => (
                                        <TouchableOpacity style={styles.trackCard} activeOpacity={0.8}>
                                            <View style={styles.trackCardImageContainer}>
                                                {item.track.album?.images && item.track.album.images.length > 0 && item.track.album.images[0]?.url ? (
                                                    <Image 
                                                        source={{ uri: item.track.album.images[0].url }} 
                                                        style={styles.trackCardImage}
                                                    />
                                                ) : (
                                                    <View style={styles.trackCardImagePlaceholder}>
                                                        <Ionicons name="time-outline" size={40} color="white" />
                                                    </View>
                                                )}
                                            </View>
                                            <View style={styles.trackCardInfo}>
                                                <Text style={styles.trackCardName} numberOfLines={2}>
                                                    {item.track.name}
                                                </Text>
                                                <Text style={styles.trackCardArtist} numberOfLines={1}>
                                                    {item.track.artistNames?.join(', ')}
                                                </Text>
                                            </View>
                                        </TouchableOpacity>
                                    )}
                                />
                            </View>
                        )}

                        {/* Currently Playing */}
                        {homeSnapshot.currentlyPlaying && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Now Playing</Text>
                                <TouchableOpacity style={styles.nowPlayingCard} activeOpacity={0.8}>
                                    <View style={styles.nowPlayingImageContainer}>
                                        {homeSnapshot.currentlyPlaying.track.album?.images && homeSnapshot.currentlyPlaying.track.album.images.length > 0 ? (
                                            <Image 
                                                source={{ uri: homeSnapshot.currentlyPlaying.track.album.images[0].url }} 
                                                style={styles.nowPlayingImage}
                                            />
                                        ) : (
                                            <View style={styles.nowPlayingImagePlaceholder}>
                                                <Ionicons name="musical-notes" size={60} color="white" />
                                            </View>
                                        )}
                                        {homeSnapshot.currentlyPlaying.isPlaying && (
                                            <View style={styles.nowPlayingBadge}>
                                                <Ionicons name="play" size={16} color="#1DB954" />
                                                <Text style={styles.nowPlayingBadgeText}>Playing</Text>
                                            </View>
                                        )}
                                    </View>
                                    <View style={styles.nowPlayingInfo}>
                                        <Text style={styles.nowPlayingName} numberOfLines={2}>
                                            {homeSnapshot.currentlyPlaying.track.name}
                                        </Text>
                                        <Text style={styles.nowPlayingArtist} numberOfLines={1}>
                                            {homeSnapshot.currentlyPlaying.track.artistNames?.join(', ')}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            </View>
                        )}

                        {/* Saved Tracks */}
                        {homeSnapshot.savedTracks && homeSnapshot.savedTracks.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Your Liked Songs</Text>
                                <FlatList
                                    data={homeSnapshot.savedTracks}
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.horizontalList}
                                    keyExtractor={(item, index) => `${item.track.id}-${index}`}
                                    renderItem={({ item }) => (
                                        <TouchableOpacity style={styles.trackCard} activeOpacity={0.8}>
                                            <View style={styles.trackCardImageContainer}>
                                                {item.track.album?.images && item.track.album.images.length > 0 && item.track.album.images[0]?.url ? (
                                                    <Image 
                                                        source={{ uri: item.track.album.images[0].url }} 
                                                        style={styles.trackCardImage}
                                                    />
                                                ) : (
                                                    <View style={styles.trackCardImagePlaceholder}>
                                                        <Ionicons name="heart" size={40} color="#FF6B6B" />
                                                    </View>
                                                )}
                                            </View>
                                            <View style={styles.trackCardInfo}>
                                                <Text style={styles.trackCardName} numberOfLines={2}>
                                                    {item.track.name}
                                                </Text>
                                                <Text style={styles.trackCardArtist} numberOfLines={1}>
                                                    {item.track.artistNames?.join(', ')}
                                                </Text>
                                                {item.track.popularity && (
                                                    <View style={styles.trackCardPopularity}>
                                                        <Ionicons name="flame" size={11} color="#FF6B6B" />
                                                        <Text style={styles.trackCardPopularityText}>
                                                            {item.track.popularity}
                                                        </Text>
                                                    </View>
                                                )}
                                            </View>
                                        </TouchableOpacity>
                                    )}
                                />
                            </View>
                        )}

                        {/* Playlists */}
                        {homeSnapshot.playlists && homeSnapshot.playlists.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Your Playlists</Text>
                                <FlatList
                                    data={homeSnapshot.playlists}
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.horizontalList}
                                    keyExtractor={(item) => item.id}
                                    renderItem={({ item: playlist }) => (
                                        <TouchableOpacity style={styles.playlistCard} activeOpacity={0.8}>
                                            <View style={styles.playlistCardImageContainer}>
                                                {playlist.images && playlist.images.length > 0 && playlist.images[0]?.url ? (
                                                    <Image 
                                                        source={{ uri: playlist.images[0].url }} 
                                                        style={styles.playlistCardImage}
                                                    />
                                                ) : (
                                                    <View style={styles.playlistCardImagePlaceholder}>
                                                        <Ionicons name="list" size={50} color="white" />
                                                    </View>
                                                )}
                                            </View>
                                            <View style={styles.playlistCardInfo}>
                                                <Text style={styles.playlistCardName} numberOfLines={2}>
                                                    {playlist.name}
                                                </Text>
                                                <Text style={styles.playlistCardTracks}>
                                                    {playlist.tracksTotal} {playlist.tracksTotal === 1 ? 'track' : 'tracks'}
                                                </Text>
                                            </View>
                                        </TouchableOpacity>
                                    )}
                                />
                            </View>
                        )}

                        {/* Followed Artists */}
                        {homeSnapshot.followedArtists && homeSnapshot.followedArtists.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Artists You Follow</Text>
                                <FlatList
                                    data={homeSnapshot.followedArtists}
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.horizontalList}
                                    keyExtractor={(item) => item.id}
                                    renderItem={({ item: artist }) => (
                                        <TouchableOpacity style={styles.artistCard} activeOpacity={0.8}>
                                            <View style={styles.artistCardImageContainer}>
                                                {artist.images && artist.images.length > 0 && artist.images[0]?.url ? (
                                                    <Image 
                                                        source={{ uri: artist.images[0].url }} 
                                                        style={styles.artistCardImage}
                                                    />
                                                ) : (
                                                    <View style={styles.artistCardImagePlaceholder}>
                                                        <Ionicons name="person" size={50} color="white" />
                                                    </View>
                                                )}
                                            </View>
                                            <View style={styles.artistCardInfo}>
                                                <Text style={styles.artistCardName} numberOfLines={1}>
                                                    {artist.name}
                                                </Text>
                                                {artist.genres && artist.genres.length > 0 && (
                                                    <Text style={styles.artistCardGenre} numberOfLines={1}>
                                                        {artist.genres[0]}
                                                    </Text>
                                                )}
                                                <Text style={styles.artistCardFollowers}>
                                                    {artist.followersTotal.toLocaleString()} followers
                                                </Text>
                                            </View>
                                        </TouchableOpacity>
                                    )}
                                />
                            </View>
                        )}

                        {/* Saved Albums */}
                        {homeSnapshot.savedAlbums && homeSnapshot.savedAlbums.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Your Saved Albums</Text>
                                <FlatList
                                    data={homeSnapshot.savedAlbums}
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.horizontalList}
                                    keyExtractor={(item) => item.album.id}
                                    renderItem={({ item }) => (
                                        <TouchableOpacity style={styles.albumCard} activeOpacity={0.8}>
                                            <View style={styles.albumCardImageContainer}>
                                                {item.album.images && item.album.images.length > 0 && item.album.images[0]?.url ? (
                                                    <Image 
                                                        source={{ uri: item.album.images[0].url }} 
                                                        style={styles.albumCardImage}
                                                    />
                                                ) : (
                                                    <View style={styles.albumCardImagePlaceholder}>
                                                        <Ionicons name="album" size={50} color="white" />
                                                    </View>
                                                )}
                                            </View>
                                            <View style={styles.albumCardInfo}>
                                                <Text style={styles.albumCardName} numberOfLines={2}>
                                                    {item.album.name}
                                                </Text>
                                                <Text style={styles.albumCardArtist} numberOfLines={1}>
                                                    {item.album.artistNames?.join(', ')}
                                                </Text>
                                                <Text style={styles.albumCardTracks}>
                                                    {item.album.totalTracks} {item.album.totalTracks === 1 ? 'track' : 'tracks'}
                                                </Text>
                                            </View>
                                        </TouchableOpacity>
                                    )}
                                />
                            </View>
                        )}

                        {/* Recommendations */}
                        {homeSnapshot.recommendations && homeSnapshot.recommendations.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Recommended For You</Text>
                                <FlatList
                                    data={homeSnapshot.recommendations}
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.horizontalList}
                                    keyExtractor={(item) => item.id}
                                    renderItem={({ item: track }) => (
                                        <TouchableOpacity style={styles.trackCard} activeOpacity={0.8}>
                                            <View style={styles.trackCardImageContainer}>
                                                {track.album?.images && track.album.images.length > 0 && track.album.images[0]?.url ? (
                                                    <Image 
                                                        source={{ uri: track.album.images[0].url }} 
                                                        style={styles.trackCardImage}
                                                    />
                                                ) : (
                                                    <View style={styles.trackCardImagePlaceholder}>
                                                        <Ionicons name="sparkles" size={40} color="#FFD700" />
                                                    </View>
                                                )}
                                            </View>
                                            <View style={styles.trackCardInfo}>
                                                <Text style={styles.trackCardName} numberOfLines={2}>
                                                    {track.name}
                                                </Text>
                                                <Text style={styles.trackCardArtist} numberOfLines={1}>
                                                    {track.artistNames?.join(', ')}
                                                </Text>
                                                {track.popularity && (
                                                    <View style={styles.trackCardPopularity}>
                                                        <Ionicons name="flame" size={11} color="#FF6B6B" />
                                                        <Text style={styles.trackCardPopularityText}>
                                                            {track.popularity}
                                                        </Text>
                                                    </View>
                                                )}
                                            </View>
                                        </TouchableOpacity>
                                    )}
                                />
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
    // Genre Card Styles (Horizontal)
    genreCard: {
        backgroundColor: 'rgba(155, 101, 226, 0.25)',
        borderRadius: 20,
        paddingVertical: 20,
        paddingHorizontal: 25,
        marginRight: 12,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 140,
        borderWidth: 1,
        borderColor: 'rgba(155, 101, 226, 0.4)',
    },
    genreCardEmoji: {
        fontSize: 36,
        marginBottom: 10,
    },
    genreCardText: {
        color: 'white',
        fontSize: 15,
        fontWeight: '600',
        fontFamily: 'Inter-VariableFont',
        textAlign: 'center',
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
    // Section Styles
    section: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 15,
        paddingLeft: 5,
        fontFamily: 'InstrumentSerif-Regular',
    },
    horizontalList: {
        paddingLeft: 5,
        paddingRight: 20,
    },
    // Artist Card Styles (Horizontal)
    artistCard: {
        width: width * 0.42,
        marginRight: 15,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 20,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
    },
    artistCardImageContainer: {
        position: 'relative',
        width: '100%',
        height: width * 0.42,
    },
    artistCardImage: {
        width: '100%',
        height: '100%',
    },
    artistCardImagePlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    artistCardGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '50%',
        justifyContent: 'flex-end',
        paddingBottom: 10,
        paddingHorizontal: 10,
    },
    artistCardRank: {
        backgroundColor: 'rgba(155, 101, 226, 0.9)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
        alignSelf: 'flex-start',
    },
    artistCardRankText: {
        color: 'white',
        fontSize: 13,
        fontWeight: 'bold',
        fontFamily: 'Inter-VariableFont',
    },
    artistCardInfo: {
        padding: 12,
    },
    artistCardName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        marginBottom: 4,
    },
    artistCardGenre: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Inter-VariableFont',
        marginBottom: 6,
    },
    artistCardPopularity: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 107, 107, 0.2)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
        alignSelf: 'flex-start',
        gap: 4,
    },
    artistCardPopularityText: {
        color: '#FF6B6B',
        fontSize: 11,
        fontWeight: 'bold',
        fontFamily: 'Inter-VariableFont',
    },
    // Track Card Styles (Horizontal)
    trackCard: {
        width: width * 0.45,
        marginRight: 15,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 18,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
    },
    trackCardImageContainer: {
        position: 'relative',
        width: '100%',
        height: width * 0.45,
    },
    trackCardImage: {
        width: '100%',
        height: '100%',
    },
    trackCardImagePlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    trackCardGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '50%',
        justifyContent: 'flex-end',
        paddingBottom: 10,
        paddingHorizontal: 10,
    },
    trackCardRank: {
        backgroundColor: 'rgba(155, 101, 226, 0.9)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
        alignSelf: 'flex-start',
    },
    trackCardRankText: {
        color: 'white',
        fontSize: 13,
        fontWeight: 'bold',
        fontFamily: 'Inter-VariableFont',
    },
    trackCardInfo: {
        padding: 12,
    },
    trackCardName: {
        fontSize: 15,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        marginBottom: 4,
        lineHeight: 20,
    },
    trackCardArtist: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Inter-VariableFont',
        marginBottom: 6,
    },
    trackCardPopularity: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 107, 107, 0.2)',
        paddingHorizontal: 7,
        paddingVertical: 4,
        borderRadius: 10,
        alignSelf: 'flex-start',
        gap: 3,
    },
    trackCardPopularityText: {
        color: '#FF6B6B',
        fontSize: 10,
        fontWeight: 'bold',
        fontFamily: 'Inter-VariableFont',
    },
    // Now Playing Card Styles
    nowPlayingCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        borderRadius: 20,
        padding: 20,
        marginHorizontal: 5,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    nowPlayingImageContainer: {
        position: 'relative',
        width: '100%',
        height: 200,
        borderRadius: 15,
        overflow: 'hidden',
        marginBottom: 15,
    },
    nowPlayingImage: {
        width: '100%',
        height: '100%',
    },
    nowPlayingImagePlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    nowPlayingBadge: {
        position: 'absolute',
        top: 15,
        right: 15,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(29, 185, 84, 0.95)',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 5,
    },
    nowPlayingBadgeText: {
        color: 'white',
        fontSize: 13,
        fontWeight: 'bold',
        fontFamily: 'Inter-VariableFont',
    },
    nowPlayingInfo: {
        alignItems: 'center',
    },
    nowPlayingName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        marginBottom: 6,
        textAlign: 'center',
    },
    nowPlayingArtist: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.7)',
        fontFamily: 'Inter-VariableFont',
        textAlign: 'center',
    },
    // Playlist Card Styles
    playlistCard: {
        width: width * 0.42,
        marginRight: 15,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 20,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
    },
    playlistCardImageContainer: {
        width: '100%',
        height: width * 0.42,
    },
    playlistCardImage: {
        width: '100%',
        height: '100%',
    },
    playlistCardImagePlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(155, 101, 226, 0.3)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    playlistCardInfo: {
        padding: 12,
    },
    playlistCardName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        marginBottom: 6,
        lineHeight: 20,
    },
    playlistCardTracks: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Inter-VariableFont',
    },
    // Album Card Styles
    albumCard: {
        width: width * 0.42,
        marginRight: 15,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 20,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
    },
    albumCardImageContainer: {
        width: '100%',
        height: width * 0.42,
    },
    albumCardImage: {
        width: '100%',
        height: '100%',
    },
    albumCardImagePlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    albumCardInfo: {
        padding: 12,
    },
    albumCardName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        marginBottom: 4,
        lineHeight: 20,
    },
    albumCardArtist: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Inter-VariableFont',
        marginBottom: 6,
    },
    albumCardTracks: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.5)',
        fontFamily: 'Inter-VariableFont',
    },
    // Artist Card Additional Styles
    artistCardFollowers: {
        fontSize: 11,
        color: 'rgba(255, 255, 255, 0.5)',
        fontFamily: 'Inter-VariableFont',
        marginTop: 4,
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
