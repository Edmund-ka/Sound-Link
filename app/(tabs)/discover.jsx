import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { doc, onSnapshot } from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import SimilarityBadge from '../../components/SimilarityBadge.jsx';
import { IconSymbol } from '../../components/ui/icon-symbol.jsx';
import { Colors } from '../../constants/Colors.js';
import { getRecommendedUsers, getUserWeightedGenres } from '../../services/discoveryService.js';
import { fetchTopArtistsByGenres, fetchTopTracksByGenres, fetchTopPlaylistsByGenres } from '../../services/spotifyService.js';
import { useAuth } from '../../hooks/useAuth.js';
import { db } from '../../utils/firebase.js';

export default function DiscoverScreen() {
    const { user } = useAuth();
    const [searchExpanded, setSearchExpanded] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [userData, setUserData] = useState(null);
    const [recommendedUsers, setRecommendedUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(true);
    const [topArtists, setTopArtists] = useState([]);
    const [topTracks, setTopTracks] = useState([]);
    const [topPlaylists, setTopPlaylists] = useState([]);
    const [loadingContent, setLoadingContent] = useState(true);
    const [loadingArtists, setLoadingArtists] = useState(false);
    const [loadingTracks, setLoadingTracks] = useState(false);
    const [loadingPlaylists, setLoadingPlaylists] = useState(false);
    const searchInputRef = useRef(null);
    const searchHeight = useRef(new Animated.Value(0)).current;
    const artistRefreshRotation = useRef(new Animated.Value(0)).current;
    const trackRefreshRotation = useRef(new Animated.Value(0)).current;
    const playlistRefreshRotation = useRef(new Animated.Value(0)).current;
    const userRefreshRotation = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (!user?.uid) return;

        // Subscribe to user document for real-time updates
        const userRef = doc(db, 'users', user.uid);
        const unsubscribe = onSnapshot(userRef, (snap) => {
            const data = snap.data();
            setUserData(data);
        }, (error) => {
            console.error('Error fetching user data:', error);
        });

        return () => unsubscribe();
    }, [user]);

    useEffect(() => {
        if (!user?.uid) return;

        // Fetch recommended users
        const fetchRecommendedUsers = async () => {
            try {
                setLoadingUsers(true);
                const users = await getRecommendedUsers(user.uid, 10);
                setRecommendedUsers(users);
            } catch (error) {
                console.error('Error fetching recommended users:', error);
            } finally {
                setLoadingUsers(false);
            }
        };

        fetchRecommendedUsers();
    }, [user]);

    useEffect(() => {
        if (!user?.uid || !userData) return;

        // Fetch genre-based top content
        const fetchGenreBasedContent = async () => {
            try {
                setLoadingContent(true);
                
                // Get user's weighted genres
                const weightedGenres = getUserWeightedGenres(userData);
                
                if (weightedGenres.length === 0) {
                    console.log('No genres available for user');
                    setLoadingContent(false);
                    return;
                }

                // Check if user has Spotify connected
                if (!userData.linked?.spotify?.connected) {
                    console.log('User does not have Spotify connected');
                    setLoadingContent(false);
                    return;
                }

                console.log('Fetching genre-based content with genres:', weightedGenres);
                
                // Fetch all content in parallel
                const [artists, tracks, playlists] = await Promise.all([
                    fetchTopArtistsByGenres(user.uid, weightedGenres).catch(err => {
                        console.error('Error fetching top artists:', err);
                        return [];
                    }),
                    fetchTopTracksByGenres(user.uid, weightedGenres).catch(err => {
                        console.error('Error fetching top tracks:', err);
                        return [];
                    }),
                    fetchTopPlaylistsByGenres(user.uid, weightedGenres).catch(err => {
                        console.error('Error fetching top playlists:', err);
                        console.error('Playlist error details:', err.message, err.stack);
                        return [];
                    }),
                ]);

                console.log('Fetched content:', {
                    artists: artists.length,
                    tracks: tracks.length,
                    playlists: playlists.length
                });

                setTopArtists(artists);
                setTopTracks(tracks);
                setTopPlaylists(playlists);
            } catch (error) {
                console.error('Error fetching genre-based content:', error);
            } finally {
                setLoadingContent(false);
            }
        };

        fetchGenreBasedContent();
    }, [user, userData]);

    // Helper function to get weighted genres
    const getWeightedGenres = () => {
        if (!userData) return [];
        return getUserWeightedGenres(userData);
    };

    // Animation effects for refresh buttons
    useEffect(() => {
        if (loadingArtists) {
            const animation = Animated.loop(
                Animated.timing(artistRefreshRotation, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                })
            );
            animation.start();
            return () => animation.stop();
        } else {
            artistRefreshRotation.setValue(0);
        }
    }, [loadingArtists]);

    useEffect(() => {
        if (loadingTracks) {
            const animation = Animated.loop(
                Animated.timing(trackRefreshRotation, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                })
            );
            animation.start();
            return () => animation.stop();
        } else {
            trackRefreshRotation.setValue(0);
        }
    }, [loadingTracks]);

    useEffect(() => {
        if (loadingPlaylists) {
            const animation = Animated.loop(
                Animated.timing(playlistRefreshRotation, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                })
            );
            animation.start();
            return () => animation.stop();
        } else {
            playlistRefreshRotation.setValue(0);
        }
    }, [loadingPlaylists]);

    useEffect(() => {
        if (loadingUsers) {
            const animation = Animated.loop(
                Animated.timing(userRefreshRotation, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                })
            );
            animation.start();
            return () => animation.stop();
        } else {
            userRefreshRotation.setValue(0);
        }
    }, [loadingUsers]);

    // Refresh functions for each category
    const refreshArtists = async () => {
        if (!user?.uid || !userData?.linked?.spotify?.connected) return;
        
        const weightedGenres = getWeightedGenres();
        if (weightedGenres.length === 0) return;

        try {
            setLoadingArtists(true);
            const artists = await fetchTopArtistsByGenres(user.uid, weightedGenres);
            setTopArtists(artists);
        } catch (error) {
            console.error('Error refreshing artists:', error);
        } finally {
            setLoadingArtists(false);
        }
    };

    const refreshTracks = async () => {
        if (!user?.uid || !userData?.linked?.spotify?.connected) return;
        
        const weightedGenres = getWeightedGenres();
        if (weightedGenres.length === 0) return;

        try {
            setLoadingTracks(true);
            const tracks = await fetchTopTracksByGenres(user.uid, weightedGenres);
            setTopTracks(tracks);
        } catch (error) {
            console.error('Error refreshing tracks:', error);
        } finally {
            setLoadingTracks(false);
        }
    };

    const refreshPlaylists = async () => {
        if (!user?.uid || !userData?.linked?.spotify?.connected) return;
        
        const weightedGenres = getWeightedGenres();
        if (weightedGenres.length === 0) return;

        try {
            setLoadingPlaylists(true);
            const playlists = await fetchTopPlaylistsByGenres(user.uid, weightedGenres);
            setTopPlaylists(playlists);
        } catch (error) {
            console.error('Error refreshing playlists:', error);
        } finally {
            setLoadingPlaylists(false);
        }
    };

    const refreshUsers = async () => {
        if (!user?.uid) return;

        try {
            setLoadingUsers(true);
            const users = await getRecommendedUsers(user.uid, 10);
            setRecommendedUsers(users);
        } catch (error) {
            console.error('Error refreshing users:', error);
        } finally {
            setLoadingUsers(false);
        }
    };

    const toggleSearch = () => {
        if (searchExpanded) {
            // Close search
            setSearchQuery('');
            Animated.timing(searchHeight, {
                toValue: 0,
                duration: 300,
                useNativeDriver: false,
            }).start(() => {
                setSearchExpanded(false);
            });
        } else {
            // Open search
            setSearchExpanded(true);
            Animated.timing(searchHeight, {
                toValue: 60,
                duration: 300,
                useNativeDriver: false,
            }).start(() => {
                searchInputRef.current?.focus();
            });
        }
    };

    const collapseSearch = () => {
        setSearchQuery('');
        Animated.timing(searchHeight, {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
        }).start(() => {
            setSearchExpanded(false);
        });
    };

    // Filter recommended users based on search query
    const filteredRecommendedUsers = recommendedUsers.filter(user => {
        if (!searchQuery.trim()) return true;
        const displayName = (user.displayName || 'User').toLowerCase();
        const query = searchQuery.toLowerCase();
        return displayName.includes(query);
    });

    return (
        <LinearGradient
            colors={Colors.gradient.primary}
            style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Discover</Text>
                <View style={styles.headerIcons}>
                    <TouchableOpacity 
                        style={[styles.headerIcon, searchExpanded && styles.headerIconActive]} 
                        onPress={toggleSearch}
                    >
                        <IconSymbol name="magnifyingglass" size={24} color="white" />
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={styles.headerIcon}
                        onPress={() => router.push('/(tabs)/profile')}
                    >
                        {userData?.profilePicture && (
                            <Image source={{ uri: userData.profilePicture }} style={styles.iconImage} />
                        )}
                    </TouchableOpacity>
                </View>
            </View>

            {/* Search Bar - Appears below header when expanded */}
            <Animated.View style={[styles.searchBarContainer, { height: searchHeight, opacity: searchHeight.interpolate({ inputRange: [0, 60], outputRange: [0, 1] }) }]}>
                <View style={styles.searchInputContainer}>
                    <IconSymbol name="magnifyingglass" size={20} color="rgba(255, 255, 255, 0.6)" />
                    <TextInput
                        ref={searchInputRef}
                        style={styles.searchInput}
                        placeholder="Search users..."
                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        returnKeyType="search"
                        editable={searchExpanded}
                        pointerEvents={searchExpanded ? 'auto' : 'none'}
                    />
                    <TouchableOpacity 
                        onPress={collapseSearch} 
                        style={styles.closeButton}
                        disabled={!searchExpanded}
                    >
                        <Ionicons name="close" size={20} color="white" />
                    </TouchableOpacity>
                </View>
            </Animated.View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Link Up - Recommended Users */}
                <View style={styles.sectionHeaderContainer}>
                    <Text style={styles.sectionHeader}>Link Up</Text>
                    <TouchableOpacity 
                        onPress={refreshUsers} 
                        disabled={loadingUsers}
                        style={[styles.refreshButton, loadingUsers && styles.refreshButtonLoading]}
                    >
                        <Animated.View
                            style={{
                                transform: [{
                                    rotate: userRefreshRotation.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: ['0deg', '360deg'],
                                    }),
                                }],
                            }}
                        >
                            <Ionicons 
                                name="refresh" 
                                size={20} 
                                color="white"
                            />
                        </Animated.View>
                    </TouchableOpacity>
                </View>
                {loadingUsers ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color="white" />
                    </View>
                ) : filteredRecommendedUsers.length > 0 ? (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                        {filteredRecommendedUsers.map((recommendedUser) => (
                            <TouchableOpacity 
                                key={recommendedUser.id} 
                                style={styles.cardButton} 
                                onPress={() => router.push(`/(discovermedia)/user?id=${recommendedUser.id}`)}
                            >
                                <View style={styles.cardContainer}>
                                    <View style={styles.userCardImageContainer}>
                                        {recommendedUser.profilePicture ? (
                                            <Image 
                                                source={{ uri: recommendedUser.profilePicture }} 
                                                style={styles.usersimage}
                                            />
                                        ) : (
                                            <View style={styles.usersimage}>
                                                <Ionicons name="person" size={50} color="rgba(255,255,255,0.5)" />
                                            </View>
                                        )}
                                        <View style={styles.badgeContainer}>
                                            <SimilarityBadge score={recommendedUser.similarityScore} />
                                        </View>
                                        {recommendedUser.linked?.spotify?.connected && (
                                            <View style={styles.spotifyBadgeContainer}>
                                                <Ionicons name="musical-notes" size={16} color="#1DB954" />
                                            </View>
                                        )}
                                    </View>
                                    <Text style={styles.cardText} numberOfLines={1}>
                                        {recommendedUser.displayName || 'User'}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                ) : (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>
                            {searchQuery.trim() 
                                ? 'No users found matching your search' 
                                : 'No users to recommend yet'}
                        </Text>
                    </View>
                )}

                {/* For You - Spotify Recommendations */}
                {userData?.homeSnapshot?.recommendations && userData.homeSnapshot.recommendations.length > 0 && (
                    <>
                        <Text style={styles.sectionHeader}>For You</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                            {userData.homeSnapshot.recommendations.slice(0, 10).map((track) => (
                                <TouchableOpacity 
                                    key={track.id} 
                                    style={styles.cardButton} 
                                    onPress={() => router.push(`/(discovermedia)/song?id=${track.id}`)}
                                >
                                    <View style={styles.cardContainer}>
                                        {track.album?.images?.[0]?.url ? (
                                            <Image 
                                                source={{ uri: track.album.images[0].url }} 
                                                style={styles.songimage}
                                            />
                                        ) : (
                                            <View style={styles.songimage}></View>
                                        )}
                                        <Text style={styles.cardText} numberOfLines={1}>{track.name}</Text>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </>
                )}

                {/* Top Artists */}
                <View style={styles.sectionHeaderContainer}>
                    <Text style={styles.sectionHeader}>Top Artists</Text>
                    {userData?.linked?.spotify?.connected && (
                        <TouchableOpacity 
                            onPress={refreshArtists} 
                            disabled={loadingArtists}
                            style={[styles.refreshButton, loadingArtists && styles.refreshButtonLoading]}
                        >
                            <Animated.View
                                style={{
                                    transform: [{
                                        rotate: artistRefreshRotation.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: ['0deg', '360deg'],
                                        }),
                                    }],
                                }}
                            >
                                <Ionicons 
                                    name="refresh" 
                                    size={20} 
                                    color="white"
                                />
                            </Animated.View>
                        </TouchableOpacity>
                    )}
                </View>
                {loadingContent || loadingArtists ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color="white" />
                    </View>
                ) : topArtists.length > 0 ? (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                        {topArtists.slice(0, 10).map((artist) => (
                            <TouchableOpacity 
                                key={artist.id} 
                                style={styles.cardButton} 
                                onPress={() => router.push(`/(discovermedia)/artist?id=${artist.id}`)}
                            >
                                <View style={styles.cardContainer}>
                                    {artist.images?.[0]?.url ? (
                                        <Image 
                                            source={{ uri: artist.images[0].url }} 
                                            style={styles.artistimage}
                                        />
                                    ) : (
                                        <View style={styles.artistimage}></View>
                                    )}
                                    <Text style={styles.cardText} numberOfLines={1}>{artist.name}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                ) : (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>
                            {userData?.linked?.spotify?.connected 
                                ? 'No artists found for your genres' 
                                : 'Connect Spotify to see top artists'}
                        </Text>
                    </View>
                )}
                
                {/* Top Playlists */}
                <View style={styles.sectionHeaderContainer}>
                    <Text style={styles.sectionHeader}>Top Playlists</Text>
                    {userData?.linked?.spotify?.connected && (
                        <TouchableOpacity 
                            onPress={refreshPlaylists} 
                            disabled={loadingPlaylists}
                            style={[styles.refreshButton, loadingPlaylists && styles.refreshButtonLoading]}
                        >
                            <Animated.View
                                style={{
                                    transform: [{
                                        rotate: playlistRefreshRotation.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: ['0deg', '360deg'],
                                        }),
                                    }],
                                }}
                            >
                                <Ionicons 
                                    name="refresh" 
                                    size={20} 
                                    color="white"
                                />
                            </Animated.View>
                        </TouchableOpacity>
                    )}
                </View>
                {loadingContent || loadingPlaylists ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color="white" />
                    </View>
                ) : topPlaylists.length > 0 ? (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                        {topPlaylists.slice(0, 10).map((playlist) => (
                            <TouchableOpacity 
                                key={playlist.id} 
                                style={styles.cardButton} 
                                onPress={() => router.push(`/(discovermedia)/playlist?id=${playlist.id}`)}
                            >
                                <View style={styles.cardContainer}>
                                    {playlist.images?.[0]?.url ? (
                                        <Image 
                                            source={{ uri: playlist.images[0].url }} 
                                            style={styles.playlistimage}
                                        />
                                    ) : (
                                        <View style={styles.playlistimage}></View>
                                    )}
                                    <Text style={styles.cardText} numberOfLines={2}>{playlist.name}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                ) : (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>
                            {userData?.linked?.spotify?.connected 
                                ? 'No playlists found for your genres' 
                                : 'Connect Spotify to see top playlists'}
                        </Text>
                    </View>
                )}

                {/* Top Songs */}
                <View style={styles.sectionHeaderContainer}>
                    <Text style={styles.sectionHeader}>Top Songs</Text>
                    {userData?.linked?.spotify?.connected && (
                        <TouchableOpacity 
                            onPress={refreshTracks} 
                            disabled={loadingTracks}
                            style={[styles.refreshButton, loadingTracks && styles.refreshButtonLoading]}
                        >
                            <Animated.View
                                style={{
                                    transform: [{
                                        rotate: trackRefreshRotation.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: ['0deg', '360deg'],
                                        }),
                                    }],
                                }}
                            >
                                <Ionicons 
                                    name="refresh" 
                                    size={20} 
                                    color="white"
                                />
                            </Animated.View>
                        </TouchableOpacity>
                    )}
                </View>
                {loadingContent || loadingTracks ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color="white" />
                    </View>
                ) : topTracks.length > 0 ? (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                        {topTracks.slice(0, 10).map((track) => (
                            <TouchableOpacity 
                                key={track.id} 
                                style={styles.cardButton} 
                                onPress={() => router.push(`/(discovermedia)/song?id=${track.id}`)}
                            >
                                <View style={styles.cardContainer}>
                                    {track.album?.images?.[0]?.url ? (
                                        <Image 
                                            source={{ uri: track.album.images[0].url }} 
                                            style={styles.songimage}
                                        />
                                    ) : (
                                        <View style={styles.songimage}></View>
                                    )}
                                    <Text style={styles.cardText} numberOfLines={1}>{track.name}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                ) : (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>
                            {userData?.linked?.spotify?.connected 
                                ? 'No songs found for your genres' 
                                : 'Connect Spotify to see top songs'}
                        </Text>
                    </View>
                )}
            </ScrollView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 120,
    },
    header: {
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 30,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
    },
    headerIcons: {
        flexDirection: 'row',
        gap: 15,
        alignItems: 'center',
    },
    headerIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerIconActive: {
        backgroundColor: Colors.secondary,
    },
    iconImage: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    searchBarContainer: {
        paddingHorizontal: 20,
        marginTop: 10,
        marginBottom: 0,
        overflow: 'hidden',
    },
    searchInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 25,
        paddingHorizontal: 15,
        paddingVertical: 15,
        gap: 10,
        marginTop: 0,
    },
    searchInput: {
        flex: 1,
        color: 'white',
        fontSize: 16,
        fontFamily: 'Inter-VariableFont',
        paddingVertical: 0,
    },
    closeButton: {
        padding: 2,
    },
    sectionHeaderContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 32,
        marginBottom: 20,
        paddingLeft: 20,
        paddingRight: 20,
    },
    sectionHeader: {
        color: 'white',
        fontSize: 32,
        fontFamily: 'InstrumentSerif-Regular',
        letterSpacing: -0.3,
        flex: 1,
    },
    refreshButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 12,
    },
    refreshButtonLoading: {
        backgroundColor: Colors.secondary, // Exact same purple as search icon
    },
    horizontalScroll: {
        paddingLeft: 20,
        paddingRight: 20,
        paddingVertical: 8,
    },
    cardButton: {
        marginRight: 16,
    },
    cardContainer: {
        alignItems: 'center',
        width: 'auto',
    },
    usersimage: {
        borderRadius: 100,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        width: 110,
        height: 110,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    userCardImageContainer: {
        position: 'relative',
    },
    badgeContainer: {
        position: 'absolute',
        top: -4,
        right: -4,
        zIndex: 2,
    },
    spotifyBadgeContainer: {
        position: 'absolute',
        bottom: -2,
        right: -2,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderRadius: 12,
        width: 24,
        height: 24,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 4,
    },
    loadingContainer: {
        paddingHorizontal: 20,
        paddingVertical: 20,
        alignItems: 'center',
    },
    emptyContainer: {
        paddingHorizontal: 20,
        paddingVertical: 30,
        alignItems: 'center',
    },
    emptyText: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 14,
        opacity: 0.6,
    },
    cardText: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 13,
        marginTop: 10,
        opacity: 0.85,
        textAlign: 'center',
        maxWidth: 110,
    },
    artistimage: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 100,
        width: 140,
        height: 140,
        overflow: 'hidden',
    },
    playlistimage: {
        width: 140,
        height: 140,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 12,
        overflow: 'hidden',
    },
    songimage: {
        width: 140,
        height: 140,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 12,
        overflow: 'hidden',
    },
});
