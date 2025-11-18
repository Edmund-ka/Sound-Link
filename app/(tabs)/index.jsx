import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { doc, onSnapshot } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, FlatList, Image, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ProfileSetupOverlay from '../../components/ProfileSetupOverlay';
import { Colors } from '../../constants/Colors.js';
import { MUSIC_GENRES } from '../../constants/Genres.js';
import { auth, db } from '../../utils/firebase.js';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
    const [homeSnapshot, setHomeSnapshot] = useState(null);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [userData, setUserData] = useState(null);
    const [showProfileSetup, setShowProfileSetup] = useState(false);
    const [activeTab, setActiveTab] = useState('listening'); // 'listening' or 'library'
    const [currentPlaylistIndex, setCurrentPlaylistIndex] = useState(0);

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

    const handlePlaylistScroll = (event) => {
        const scrollPosition = event.nativeEvent.contentOffset.x;
        const index = Math.round(scrollPosition / width);
        setCurrentPlaylistIndex(index);
    };

    const handlePlayOnSpotify = (track) => {
        if (track?.externalUrls?.spotify) {
            Linking.openURL(track.externalUrls.spotify).catch((err) => 
                console.error('Failed to open Spotify URL:', err)
            );
        } else if (track?.uri) {
            // Fallback to Spotify URI
            Linking.openURL(track.uri).catch((err) => 
                console.error('Failed to open Spotify URI:', err)
            );
        }
    };

    if (loading) {
        return (
            <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
                <View style={styles.loadingContainer}>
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

    // Helper function to format time in MM:SS
    const formatTime = (ms) => {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    return (
        <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Header with Greeting and Profile Picture */}
                {userData && (
                    <View style={styles.headerContainer}>
                        <Text style={styles.greeting}>
                            Welcome, {userData.displayName || user?.displayName || 'User'}
                        </Text>
                        <View style={styles.headerRightContainer}>
                            <TouchableOpacity activeOpacity={0.6} style={styles.notificationButton}>
                                <FontAwesome5 name="bell" size={24} color="white" />
                            </TouchableOpacity>
                            {userData.profilePicture ? (
                                <Image 
                                    source={{ uri: userData.profilePicture }} 
                                    style={styles.headerProfilePic}
                                />
                            ) : (
                                <View style={[styles.headerProfilePic, styles.profileImagePlaceholder]}>
                                    <Ionicons name="person" size={24} color="white" />
                                </View>
                            )}
                        </View>
                    </View>
                )}

                {/* Tab Switcher */}
                <View style={styles.tabContainer}>
                    <TouchableOpacity 
                        style={[styles.tabButton, activeTab === 'listening' && styles.tabButtonActive]}
                        onPress={() => setActiveTab('listening')}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.tabButtonText}>Listening</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.tabButton, activeTab === 'library' && styles.tabButtonActive]}
                        onPress={() => setActiveTab('library')}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.tabButtonText}>Library</Text>
                    </TouchableOpacity>
                </View>

                {/* Listening Tab - Music Player */}
                {activeTab === 'listening' && homeSnapshot && (
                    <>
                        {(() => {
                            // Get the most recent track or top track as fallback
                            const track = homeSnapshot.recentlyPlayed && homeSnapshot.recentlyPlayed.length > 0
                                ? homeSnapshot.recentlyPlayed[0].track
                                : homeSnapshot.topTracks && homeSnapshot.topTracks.length > 0
                                ? homeSnapshot.topTracks[0]
                                : null;

                            if (!track) {
                                return (
                                    <View style={styles.emptyState}>
                                        <Ionicons name="musical-notes-outline" size={60} color="rgba(255,255,255,0.3)" />
                                        <Text style={styles.emptyStateTitle}>No Recent Music</Text>
                                        <Text style={styles.description}>
                                            Start listening on Spotify to see your music here
                                        </Text>
                                    </View>
                                );
                            }

                            const duration = track.durationMs || 0;
                            const progress = 0.3; // Static 30% progress for now
                            const elapsed = duration * progress;

                            return (
                                <View style={styles.playerContainer}>
                                    {/* Album Artwork */}
                                    {track.album?.images && track.album.images.length > 0 && track.album.images[0]?.url ? (
                                        <Image 
                                            source={{ uri: track.album.images[0].url }} 
                                            style={styles.albumArtwork}
                                        />
                                    ) : (
                                        <View style={[styles.albumArtwork, { backgroundColor: 'rgba(255, 255, 255, 0.15)', justifyContent: 'center', alignItems: 'center' }]}>
                                            <Ionicons name="musical-note" size={100} color="white" />
                                        </View>
                                    )}

                                    {/* Track Info */}
                                    <Text style={styles.trackTitle} numberOfLines={2}>
                                        {track.name}
                                    </Text>
                                    <Text style={styles.trackArtist} numberOfLines={1}>
                                        {track.artistNames?.join(', ') || 'Unknown Artist'}
                                    </Text>

                                    {/* Progress Bar */}
                                    <View style={styles.progressBarContainer}>
                                        <View style={styles.progressBar}>
                                            <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
                                        </View>
                                        <View style={styles.progressTimeContainer}>
                                            <Text style={styles.progressTime}>{formatTime(elapsed)}</Text>
                                            <Text style={styles.progressTime}>{formatTime(duration)}</Text>
                                        </View>
                                    </View>

                                    {/* Play Button */}
                                    <TouchableOpacity 
                                        style={styles.playButton}
                                        activeOpacity={0.8}
                                        onPress={() => handlePlayOnSpotify(track)}
                                    >
                                        <Ionicons name="play" size={32} color="white" />
                                    </TouchableOpacity>
                                </View>
                            );
                        })()}
                    </>
                )}

                {/* Library Tab - All Content */}
                {activeTab === 'library' && (
                <>
                {/* Favorite Genres */}
                {userData?.favoriteGenres && userData.favoriteGenres.length > 0 && (
                    <View style={styles.librarySection}>
                        <Text style={styles.firstSectionTitle}>Your Favorite Genres</Text>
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
                                <View style={styles.verticalList}>
                                    {homeSnapshot.topArtists.slice(0, 10).map((artist, index) => (
                                        <TouchableOpacity key={artist.id} style={styles.artistCardVertical} activeOpacity={0.8}>
                                            {/* Rank Number */}
                                            <Text style={styles.artistRankNumber}>{index + 1}</Text>
                                            
                                            {/* Artist Image */}
                                            <View style={styles.artistCardImageVertical}>
                                                {artist.images && artist.images.length > 0 && artist.images[0]?.url ? (
                                                    <Image 
                                                        source={{ uri: artist.images[0].url }} 
                                                        style={styles.artistImageVertical}
                                                    />
                                                ) : (
                                                    <View style={styles.artistImagePlaceholderVertical}>
                                                        <Ionicons name="person" size={30} color="white" />
                                                    </View>
                                                )}
                                            </View>
                                            
                                            {/* Artist Info */}
                                            <View style={styles.artistInfoVertical}>
                                                <Text style={styles.artistNameVertical} numberOfLines={1}>
                                                    {artist.name}
                                                </Text>
                                                {artist.genres && artist.genres.length > 0 && (
                                                    <Text style={styles.artistGenreVertical} numberOfLines={1}>
                                                        {artist.genres[0]}
                                                    </Text>
                                                )}
                                            </View>
                                            
                                            {/* Popularity */}
                                            {artist.popularity && (
                                                <View style={styles.artistPopularityVertical}>
                                                    <Ionicons name="flame" size={14} color="#FF6B6B" />
                                                    <Text style={styles.artistPopularityTextVertical}>
                                                        {artist.popularity}
                                                    </Text>
                                                </View>
                                            )}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        )}

                        {/* Top Tracks */}
                        {homeSnapshot.topTracks && homeSnapshot.topTracks.length > 0 && (
                            <View style={styles.section}>
                                <View style={styles.sectionHeader}>
                                    <Text style={styles.sectionTitle}>Your Top Tracks</Text>
                                    <TouchableOpacity style={styles.seeMoreButton} activeOpacity={0.7}>
                                        <Text style={styles.seeMoreText}>See More</Text>
                                        <Ionicons name="chevron-forward" size={16} color="white" />
                                    </TouchableOpacity>
                                </View>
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
                                <View style={styles.sectionHeader}>
                                    <Text style={styles.sectionTitle}>Recently Played</Text>
                                    <TouchableOpacity style={styles.seeMoreButton} activeOpacity={0.7}>
                                        <Text style={styles.seeMoreText}>See More</Text>
                                        <Ionicons name="chevron-forward" size={16} color="white" />
                                    </TouchableOpacity>
                                </View>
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

                        {/* Saved Tracks */}
                        {homeSnapshot.savedTracks && homeSnapshot.savedTracks.length > 0 && (
                            <View style={styles.section}>
                                <View style={styles.sectionHeader}>
                                    <Text style={styles.sectionTitle}>Your Liked Songs</Text>
                                    <TouchableOpacity style={styles.seeMoreButton} activeOpacity={0.7}>
                                        <Text style={styles.seeMoreText}>See More</Text>
                                        <Ionicons name="chevron-forward" size={16} color="white" />
                                    </TouchableOpacity>
                                </View>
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
                                <View style={styles.sectionHeader}>
                                    <Text style={styles.sectionTitle}>Your Playlists</Text>
                                    <TouchableOpacity style={styles.seeMoreButton} activeOpacity={0.7}>
                                        <Text style={styles.seeMoreText}>See More</Text>
                                        <Ionicons name="chevron-forward" size={16} color="white" />
                                    </TouchableOpacity>
                                </View>
                                <View style={styles.playlistCarouselContainer}>
                                    <FlatList
                                        data={homeSnapshot.playlists}
                                        horizontal
                                        pagingEnabled
                                        showsHorizontalScrollIndicator={false}
                                        snapToAlignment="center"
                                        decelerationRate="fast"
                                        onScroll={handlePlaylistScroll}
                                        scrollEventThrottle={16}
                                        keyExtractor={(item) => item.id}
                                        renderItem={({ item: playlist }) => (
                                            <View style={styles.playlistCardFullWidth}>
                                                <TouchableOpacity style={styles.playlistCardContent} activeOpacity={0.8}>
                                                    <View style={styles.playlistCardImageFullWidth}>
                                                        {playlist.images && playlist.images.length > 0 && playlist.images[0]?.url ? (
                                                            <Image 
                                                                source={{ uri: playlist.images[0].url }} 
                                                                style={styles.playlistCardImageFull}
                                                            />
                                                        ) : (
                                                            <View style={styles.playlistCardImagePlaceholderFull}>
                                                                <Ionicons name="list" size={80} color="white" />
                                                            </View>
                                                        )}
                                                    </View>
                                                    <View style={styles.playlistCardInfoFull}>
                                                        <Text style={styles.playlistCardNameFull} numberOfLines={2}>
                                                            {playlist.name}
                                                        </Text>
                                                        <Text style={styles.playlistCardTracksFull}>
                                                            {playlist.tracksTotal} {playlist.tracksTotal === 1 ? 'track' : 'tracks'}
                                                        </Text>
                                                    </View>
                                                </TouchableOpacity>
                                            </View>
                                        )}
                                    />
                                    {/* Pagination Indicators */}
                                    <View style={styles.paginationContainer}>
                                        {homeSnapshot.playlists.map((_, index) => (
                                            <View
                                                key={index}
                                                style={[
                                                    styles.paginationDot,
                                                    index === currentPlaylistIndex && styles.paginationDotActive
                                                ]}
                                            />
                                        ))}
                                    </View>
                                </View>
                            </View>
                        )}

                        {/* Followed Artists */}
                        {homeSnapshot.followedArtists && homeSnapshot.followedArtists.length > 0 && (
                            <View style={styles.section}>
                                <View style={styles.sectionHeader}>
                                    <Text style={styles.sectionTitle}>Artists You Follow</Text>
                                    <TouchableOpacity style={styles.seeMoreButton} activeOpacity={0.7}>
                                        <Text style={styles.seeMoreText}>See More</Text>
                                        <Ionicons name="chevron-forward" size={16} color="white" />
                                    </TouchableOpacity>
                                </View>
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
                                <View style={styles.sectionHeader}>
                                    <Text style={styles.sectionTitle}>Your Saved Albums</Text>
                                    <TouchableOpacity style={styles.seeMoreButton} activeOpacity={0.7}>
                                        <Text style={styles.seeMoreText}>See More</Text>
                                        <Ionicons name="chevron-forward" size={16} color="white" />
                                    </TouchableOpacity>
                                </View>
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
                                <View style={styles.sectionHeader}>
                                    <Text style={styles.sectionTitle}>Recommended For You</Text>
                                    <TouchableOpacity style={styles.seeMoreButton} activeOpacity={0.7}>
                                        <Text style={styles.seeMoreText}>See More</Text>
                                        <Ionicons name="chevron-forward" size={16} color="white" />
                                    </TouchableOpacity>
                                </View>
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
    // Header Styles
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    greeting: {
        fontSize: 28,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        flex: 1,
    },
    headerRightContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    notificationButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    headerProfilePic: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 2,
        borderColor: Colors.secondary,
    },
    // Tab Styles
    tabContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 0,
        gap: 15,
        marginTop: 10,
    },
    tabButton: {
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 25,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    tabButtonActive: {
        backgroundColor: Colors.secondary,
    },
    tabButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
    },
    // Music Player Styles
    playerContainer: {
        alignItems: 'center',
        paddingVertical: 30,
        paddingHorizontal: 20,
    },
    albumArtwork: {
        width: 300,
        height: 300,
        borderRadius: 20,
        marginBottom: 20,
    },
    trackTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        marginBottom: 8,
        textAlign: 'center',
    },
    trackArtist: {
        fontSize: 18,
        color: 'rgba(255, 255, 255, 0.7)',
        fontFamily: 'Inter-VariableFont',
        marginBottom: 40,
        textAlign: 'center',
    },
    progressBarContainer: {
        width: '100%',
        marginBottom: 0,
    },
    progressBar: {
        height: 6,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: Colors.secondary,
    },
    progressTimeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 8,
    },
    progressTime: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Inter-VariableFont',
    },
    playButton: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: Colors.secondary,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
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
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 30,
        marginBottom: 15,
        paddingLeft: 5,
        paddingRight: 5,
    },
    firstSectionTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        marginTop: 25,
    },
    sectionTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
    },
    seeMoreButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    seeMoreText: {
        fontSize: 14,
        color: 'white',
        opacity: 0.7,
        fontFamily: 'Inter-VariableFont',
    },
    horizontalList: {
        paddingLeft: 5,
        paddingRight: 20,
        paddingBottom: 30,
        paddingTop: 20,
    },
    verticalList: {
        gap: 12,
    },
    // Artist Card Styles (Vertical)
    artistCardVertical: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingBottom: 10,
        paddingTop: 10,
    },
    artistRankNumber: {
        fontSize: 30,
        fontWeight: 'bold',
        color: Colors.secondary,
        fontFamily: 'InstrumentSerif-Regular',
        width: 40,
        textAlign: 'left',
    },
    artistCardImageVertical: {
        width: 60,
        height: 60,
        borderRadius: 30,
        overflow: 'hidden',
        marginRight: 12,
    },
    artistImageVertical: {
        width: '100%',
        height: '100%',
    },
    artistImagePlaceholderVertical: {
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    artistInfoVertical: {
        flex: 1,
        justifyContent: 'center',
    },
    artistNameVertical: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        marginBottom: 4,
    },
    artistGenreVertical: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Inter-VariableFont',
    },
    artistPopularityVertical: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 107, 107, 0.2)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
        gap: 5,
    },
    artistPopularityTextVertical: {
        color: '#FF6B6B',
        fontSize: 13,
        fontWeight: 'bold',
        fontFamily: 'Inter-VariableFont',
    },
    // Artist Card Styles (Horizontal)
    artistCard: {
        width: width * 0.42,
        marginRight: 15,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 0,
        overflow: 'hidden',
        borderWidth: 0,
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
    librarySection: {
        marginBottom: 0,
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
    // Playlist Card Styles (Full Width)
    playlistCarouselContainer: {
        marginTop: 10,
    },
    playlistCardFullWidth: {
        width: width - 30,
    },
    playlistCardContent: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 20,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,    
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
    },
    playlistCardImageFullWidth: {
        width: '100%',
        height: 200,
    },
    playlistCardImageFull: {
        width: '100%',
        height: '100%',
    },
    playlistCardImagePlaceholderFull: {
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(155, 101, 226, 0.3)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    playlistCardInfoFull: {
        padding: 20,
        alignItems: 'center',
    },
    playlistCardNameFull: {
        fontSize: 22,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        marginBottom: 8,
        textAlign: 'center',
    },
    playlistCardTracksFull: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.7)',
        fontFamily: 'Inter-VariableFont',
    },
    paginationContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
        gap: 8,
    },
    paginationDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
    },
    paginationDotActive: {
        width: 24,
        backgroundColor: Colors.secondary,
    },
    // Playlist Card Styles (Original - kept for other sections if needed)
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
