import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { doc, onSnapshot } from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Image, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import PublicChatCard from '../../components/PublicChatCard.jsx';
import SimilarityBadge from '../../components/SimilarityBadge.jsx';
import SpotifyConnectionModal from '../../components/SpotifyConnectionModal.jsx';
import { IconSymbol } from '../../components/ui/icon-symbol.jsx';
import { Colors } from '../../constants/Colors.js';
import { useAuth } from '../../hooks/useAuth.js';
import { fetchWithCache } from '../../services/contentCache.js';
import { getRecommendedUsers, getUserWeightedGenres } from '../../services/discoveryService.js';
import { getPublicChats } from '../../services/firestoreService.js';
import { fetchFeaturedPlaylists, fetchNewReleases, fetchTopArtistsByGenres, fetchTopPlaylistsByGenres, fetchTopTracksByGenres, fetchTrendingTracks, searchSpotify } from '../../services/spotifyService.js';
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
    const [featuredPlaylists, setFeaturedPlaylists] = useState([]);
    const [newReleases, setNewReleases] = useState([]);
    const [trendingTracks, setTrendingTracks] = useState([]);
    const [trendingArtists, setTrendingArtists] = useState([]);
    const [publicChats, setPublicChats] = useState([]);
    const [loadingContent, setLoadingContent] = useState(true);
    const [loadingArtists, setLoadingArtists] = useState(false);
    const [loadingTracks, setLoadingTracks] = useState(false);
    const [loadingPlaylists, setLoadingPlaylists] = useState(false);
    const [loadingFeatured, setLoadingFeatured] = useState(false);
    const [loadingNewReleases, setLoadingNewReleases] = useState(false);
    const [loadingTrending, setLoadingTrending] = useState(false);
    const [loadingPublicChats, setLoadingPublicChats] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [showSpotifyModal, setShowSpotifyModal] = useState(false);
    const [searchResults, setSearchResults] = useState({ artists: [], tracks: [], playlists: [] });
    const [searchingMusic, setSearchingMusic] = useState(false);
    const searchInputRef = useRef(null);
    const searchHeight = useRef(new Animated.Value(0)).current;
    const searchTimeout = useRef(null);
    const artistRefreshRotation = useRef(new Animated.Value(0)).current;
    const trackRefreshRotation = useRef(new Animated.Value(0)).current;
    const playlistRefreshRotation = useRef(new Animated.Value(0)).current;
    const userRefreshRotation = useRef(new Animated.Value(0)).current;
    const featuredRefreshRotation = useRef(new Animated.Value(0)).current;
    const newReleasesRefreshRotation = useRef(new Animated.Value(0)).current;
    const trendingRefreshRotation = useRef(new Animated.Value(0)).current;
    const chatsRefreshRotation = useRef(new Animated.Value(0)).current;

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

    // Check and show Spotify modal for non-connected users
    useEffect(() => {
        const checkSpotifyModal = async () => {
            if (!user?.uid || !userData) return;
            
            const hasSpotify = userData.linked?.spotify?.connected;
            const modalDismissed = await AsyncStorage.getItem(`spotifyModalDismissed_${user.uid}`);
            
            if (!hasSpotify && !modalDismissed) {
                // Show modal after a short delay
                setTimeout(() => setShowSpotifyModal(true), 2000);
            }
        };
        
        checkSpotifyModal();
    }, [user, userData]);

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

    // Fetch generic content (works for all users) with caching
    useEffect(() => {
        const fetchGenericContent = async () => {
            try {
                // Fetch featured playlists, new releases, trending content, and public chats in parallel
                // Use caching to reduce API calls
                const [featured, releases, trending, chats] = await Promise.all([
                    fetchWithCache('featured_playlists', () => fetchFeaturedPlaylists(20)).catch(err => {
                        console.error('Error fetching featured playlists:', err);
                        return [];
                    }),
                    fetchWithCache('new_releases', () => fetchNewReleases(20)).catch(err => {
                        console.error('Error fetching new releases:', err);
                        return [];
                    }),
                    fetchWithCache('trending_tracks', () => fetchTrendingTracks(20)).catch(err => {
                        console.error('Error fetching trending tracks:', err);
                        return [];
                    }),
                    fetchWithCache('public_chats', () => getPublicChats(20)).catch(err => {
                        console.error('Error fetching public chats:', err);
                        return [];
                    }),
                ]);

                setFeaturedPlaylists(featured);
                setNewReleases(releases);
                setTrendingTracks(trending);
                setPublicChats(chats);

                console.log('Fetched generic content:', {
                    featured: featured.length,
                    releases: releases.length,
                    trending: trending.length,
                    chats: chats.length
                });
            } catch (error) {
                console.error('Error fetching generic content:', error);
            }
        };

        fetchGenericContent();
    }, []);

    useEffect(() => {
        if (!user?.uid || !userData) return;

        // Fetch genre-based top content
        const fetchGenreBasedContent = async () => {
            try {
                setLoadingContent(true);
                
                // Get user's weighted genres (will fallback to defaults if none)
                const weightedGenres = getUserWeightedGenres(userData);
                
                console.log('Fetching genre-based content with genres:', weightedGenres);
                
                // Fetch all content in parallel
                // These work for both Spotify-connected and non-connected users
                const [artists, tracks, playlists] = await Promise.all([
                    fetchTopArtistsByGenres(weightedGenres).catch(err => {
                        console.error('Error fetching top artists:', err);
                        return [];
                    }),
                    fetchTopTracksByGenres(weightedGenres).catch(err => {
                        console.error('Error fetching top tracks:', err);
                        return [];
                    }),
                    fetchTopPlaylistsByGenres(weightedGenres).catch(err => {
                        console.error('Error fetching top playlists:', err);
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

    useEffect(() => {
        if (loadingFeatured) {
            const animation = Animated.loop(
                Animated.timing(featuredRefreshRotation, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                })
            );
            animation.start();
            return () => animation.stop();
        } else {
            featuredRefreshRotation.setValue(0);
        }
    }, [loadingFeatured]);

    useEffect(() => {
        if (loadingNewReleases) {
            const animation = Animated.loop(
                Animated.timing(newReleasesRefreshRotation, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                })
            );
            animation.start();
            return () => animation.stop();
        } else {
            newReleasesRefreshRotation.setValue(0);
        }
    }, [loadingNewReleases]);

    useEffect(() => {
        if (loadingTrending) {
            const animation = Animated.loop(
                Animated.timing(trendingRefreshRotation, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                })
            );
            animation.start();
            return () => animation.stop();
        } else {
            trendingRefreshRotation.setValue(0);
        }
    }, [loadingTrending]);

    useEffect(() => {
        if (loadingPublicChats) {
            const animation = Animated.loop(
                Animated.timing(chatsRefreshRotation, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                })
            );
            animation.start();
            return () => animation.stop();
        } else {
            chatsRefreshRotation.setValue(0);
        }
    }, [loadingPublicChats]);

    // Refresh functions for each category
    const refreshArtists = async () => {
        if (!user?.uid || !userData) return;
        
        const weightedGenres = getWeightedGenres();

        try {
            setLoadingArtists(true);
            const artists = await fetchTopArtistsByGenres(weightedGenres);
            setTopArtists(artists);
        } catch (error) {
            console.error('Error refreshing artists:', error);
        } finally {
            setLoadingArtists(false);
        }
    };

    const refreshTracks = async () => {
        if (!user?.uid || !userData) return;
        
        const weightedGenres = getWeightedGenres();

        try {
            setLoadingTracks(true);
            const tracks = await fetchTopTracksByGenres(weightedGenres);
            setTopTracks(tracks);
        } catch (error) {
            console.error('Error refreshing tracks:', error);
        } finally {
            setLoadingTracks(false);
        }
    };

    const refreshPlaylists = async () => {
        if (!user?.uid || !userData) return;
        
        const weightedGenres = getWeightedGenres();

        try {
            setLoadingPlaylists(true);
            const playlists = await fetchTopPlaylistsByGenres(weightedGenres);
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

    const refreshFeaturedPlaylists = async () => {
        try {
            setLoadingFeatured(true);
            const playlists = await fetchFeaturedPlaylists(20);
            setFeaturedPlaylists(playlists);
        } catch (error) {
            console.error('Error refreshing featured playlists:', error);
        } finally {
            setLoadingFeatured(false);
        }
    };

    const refreshNewReleases = async () => {
        try {
            setLoadingNewReleases(true);
            const releases = await fetchNewReleases(20);
            setNewReleases(releases);
        } catch (error) {
            console.error('Error refreshing new releases:', error);
        } finally {
            setLoadingNewReleases(false);
        }
    };

    const refreshTrendingTracks = async () => {
        try {
            setLoadingTrending(true);
            const tracks = await fetchTrendingTracks(20);
            setTrendingTracks(tracks);
        } catch (error) {
            console.error('Error refreshing trending tracks:', error);
        } finally {
            setLoadingTrending(false);
        }
    };

    const refreshPublicChats = async () => {
        try {
            setLoadingPublicChats(true);
            const chats = await getPublicChats(20);
            setPublicChats(chats);
        } catch (error) {
            console.error('Error refreshing public chats:', error);
        } finally {
            setLoadingPublicChats(false);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await Promise.all([
            refreshUsers(),
            refreshArtists(),
            refreshTracks(),
            refreshPlaylists(),
            refreshFeaturedPlaylists(),
            refreshNewReleases(),
            refreshTrendingTracks(),
            refreshPublicChats(),
        ]);
        setRefreshing(false);
    };

    const handleSpotifyConnect = () => {
        setShowSpotifyModal(false);
        router.push('/(auth)/music-linking');
    };

    const handleSpotifyModalDismiss = async () => {
        setShowSpotifyModal(false);
        if (user?.uid) {
            await AsyncStorage.setItem(`spotifyModalDismissed_${user.uid}`, 'true');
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
        setSearchResults({ artists: [], tracks: [], playlists: [] });
        if (searchTimeout.current) {
            clearTimeout(searchTimeout.current);
        }
        Animated.timing(searchHeight, {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
        }).start(() => {
            setSearchExpanded(false);
        });
    };

    // Handle search query changes with debounce
    const handleSearchChange = (text) => {
        setSearchQuery(text);
        
        // Clear previous timeout
        if (searchTimeout.current) {
            clearTimeout(searchTimeout.current);
        }
        
        // If search is empty, clear results
        if (!text.trim()) {
            setSearchResults({ artists: [], tracks: [], playlists: [] });
            return;
        }
        
        // Debounce search
        searchTimeout.current = setTimeout(async () => {
            try {
                setSearchingMusic(true);
                const results = await searchSpotify(text, ['artist', 'track', 'playlist'], 5);
                setSearchResults(results);
            } catch (error) {
                console.error('Error searching music:', error);
                setSearchResults({ artists: [], tracks: [], playlists: [] });
            } finally {
                setSearchingMusic(false);
            }
        }, 500);
    };

    // Filter recommended users based on search query
    const filteredRecommendedUsers = recommendedUsers.filter(user => {
        if (!searchQuery.trim()) return true;
        const displayName = (user.displayName || 'User').toLowerCase();
        const query = searchQuery.toLowerCase();
        return displayName.includes(query);
    });

    // Check if we have any search results
    const hasSearchResults = searchQuery.trim() && (
        searchResults.artists.length > 0 ||
        searchResults.tracks.length > 0 ||
        searchResults.playlists.length > 0 ||
        filteredRecommendedUsers.length > 0
    );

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
                        placeholder="Search music, artists, users..."
                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                        value={searchQuery}
                        onChangeText={handleSearchChange}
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

            <ScrollView 
                showsVerticalScrollIndicator={false} 
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="white"
                        colors={['white']}
                    />
                }
            >
                {/* Spotify Connection Modal */}
                <SpotifyConnectionModal
                    visible={showSpotifyModal}
                    onDismiss={handleSpotifyModalDismiss}
                    onConnect={handleSpotifyConnect}
                />

                {/* Search Results Section */}
                {searchQuery.trim() && (
                    <View style={styles.searchResultsContainer}>
                        {searchingMusic && (
                            <View style={styles.searchLoadingContainer}>
                                <ActivityIndicator size="small" color="white" />
                                <Text style={styles.searchLoadingText}>Searching...</Text>
                            </View>
                        )}

                        {!searchingMusic && !hasSearchResults && (
                            <View style={styles.emptySearchContainer}>
                                <Ionicons name="search-outline" size={48} color="rgba(255, 255, 255, 0.3)" />
                                <Text style={styles.emptySearchText}>No results found</Text>
                            </View>
                        )}

                        {/* Search: Artists */}
                        {searchResults.artists.length > 0 && (
                            <>
                                <Text style={styles.searchSectionTitle}>Artists</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                                    {searchResults.artists.map((artist) => (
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
                            </>
                        )}

                        {/* Search: Tracks */}
                        {searchResults.tracks.length > 0 && (
                            <>
                                <Text style={styles.searchSectionTitle}>Songs</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                                    {searchResults.tracks.map((track) => (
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

                        {/* Search: Playlists */}
                        {searchResults.playlists.length > 0 && (
                            <>
                                <Text style={styles.searchSectionTitle}>Playlists</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                                    {searchResults.playlists.map((playlist) => (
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
                            </>
                        )}

                        {/* Search: Users */}
                        {filteredRecommendedUsers.length > 0 && (
                            <>
                                <Text style={styles.searchSectionTitle}>Users</Text>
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
                                                </View>
                                                <Text style={styles.cardText} numberOfLines={1}>
                                                    {recommendedUser.displayName || 'User'}
                                                </Text>
                                            </View>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </>
                        )}
                    </View>
                )}

                {/* Spotify Connection Banner - for non-connected users */}
                {!searchQuery.trim() && !userData?.linked?.spotify?.connected && (
                    <TouchableOpacity 
                        style={styles.spotifyBanner}
                        onPress={() => router.push('/(auth)/music-linking')}
                    >
                        <View style={styles.spotifyBannerContent}>
                            <Ionicons name="musical-notes" size={32} color="#1DB954" />
                            <View style={styles.spotifyBannerText}>
                                <Text style={styles.spotifyBannerTitle}>Connect Spotify</Text>
                                <Text style={styles.spotifyBannerSubtitle}>
                                    Get personalized recommendations
                                </Text>
                            </View>
                            <Ionicons name="chevron-forward" size={24} color="rgba(255, 255, 255, 0.7)" />
                        </View>
                    </TouchableOpacity>
                )}

                {/* Only show main content when not searching */}
                {!searchQuery.trim() && (
                    <>
                        {/* Link Up - Recommended Users */}
                        <View style={styles.sectionHeaderContainer}>
                    <Text style={styles.sectionHeader}>Recommended Friends</Text>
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

                {/* Trending Now */}
                {trendingTracks.length > 0 && (
                    <>
                        <View style={styles.sectionHeaderContainer}>
                            <Text style={styles.sectionHeader}>Trending Now</Text>
                            <TouchableOpacity 
                                onPress={refreshTrendingTracks} 
                                disabled={loadingTrending}
                                style={[styles.refreshButton, loadingTrending && styles.refreshButtonLoading]}
                            >
                                <Animated.View
                                    style={{
                                        transform: [{
                                            rotate: trendingRefreshRotation.interpolate({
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
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                            {trendingTracks.slice(0, 10).map((track) => (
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

                {/* New Releases */}
                {newReleases.length > 0 && (
                    <>
                        <View style={styles.sectionHeaderContainer}>
                            <Text style={styles.sectionHeader}>New Releases</Text>
                            <TouchableOpacity 
                                onPress={refreshNewReleases} 
                                disabled={loadingNewReleases}
                                style={[styles.refreshButton, loadingNewReleases && styles.refreshButtonLoading]}
                            >
                                <Animated.View
                                    style={{
                                        transform: [{
                                            rotate: newReleasesRefreshRotation.interpolate({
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
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                            {newReleases.slice(0, 10).map((album) => (
                                <TouchableOpacity 
                                    key={album.id} 
                                    style={styles.cardButton} 
                                    onPress={() => router.push(`/(discovermedia)/[media]?type=album&id=${album.id}`)}
                                >
                                    <View style={styles.cardContainer}>
                                        {album.images?.[0]?.url ? (
                                            <Image 
                                                source={{ uri: album.images[0].url }} 
                                                style={styles.playlistimage}
                                            />
                                        ) : (
                                            <View style={styles.playlistimage}></View>
                                        )}
                                        <Text style={styles.cardText} numberOfLines={1}>{album.name}</Text>
                                        <Text style={styles.cardSubtext} numberOfLines={1}>
                                            {album.artistNames?.join(', ')}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </>
                )}

                {/* Top Artists */}
                <View style={styles.sectionHeaderContainer}>
                    <Text style={styles.sectionHeader}>Top Artists</Text>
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
                        <Text style={styles.emptyText}>No artists found for your genres</Text>
                    </View>
                )}
                
                {/* Top Playlists */}
                <View style={styles.sectionHeaderContainer}>
                    <Text style={styles.sectionHeader}>Top Playlists</Text>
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
                        <Text style={styles.emptyText}>No playlists found for your genres</Text>
                    </View>
                )}

                {/* Top Songs */}
                <View style={styles.sectionHeaderContainer}>
                    <Text style={styles.sectionHeader}>Top Songs</Text>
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
                        <Text style={styles.emptyText}>No songs found for your genres</Text>
                    </View>
                )}

                {/* Featured Playlists */}
                {featuredPlaylists.length > 0 && (
                    <>
                        <View style={styles.sectionHeaderContainer}>
                            <Text style={styles.sectionHeader}>Featured Playlists</Text>
                            <TouchableOpacity 
                                onPress={refreshFeaturedPlaylists} 
                                disabled={loadingFeatured}
                                style={[styles.refreshButton, loadingFeatured && styles.refreshButtonLoading]}
                            >
                                <Animated.View
                                    style={{
                                        transform: [{
                                            rotate: featuredRefreshRotation.interpolate({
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
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                            {featuredPlaylists.slice(0, 10).map((playlist) => (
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
                    </>
                )}

                {/* Public Group Chats */}
                {publicChats.length > 0 && (
                    <>
                        <View style={styles.sectionHeaderContainer}>
                            <Text style={styles.sectionHeader}>Music Chats</Text>
                            <TouchableOpacity 
                                onPress={refreshPublicChats} 
                                disabled={loadingPublicChats}
                                style={[styles.refreshButton, loadingPublicChats && styles.refreshButtonLoading]}
                            >
                                <Animated.View
                                    style={{
                                        transform: [{
                                            rotate: chatsRefreshRotation.interpolate({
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
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                            {publicChats.map((chat) => (
                                <PublicChatCard
                                    key={chat.id}
                                    chat={chat}
                                    onPress={() => router.push(`/(tabs)/chat/${chat.id}`)}
                                />
                            ))}
                        </ScrollView>
                    </>
                )}
                    </>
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
        marginTop: 0,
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
    cardSubtext: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Inter-VariableFont',
        fontSize: 11,
        marginTop: 4,
        textAlign: 'center',
        maxWidth: 110,
    },
    spotifyBanner: {
        backgroundColor: 'rgba(29, 185, 84, 0.15)',
        borderRadius: 16,
        marginHorizontal: 20,
        marginBottom: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(29, 185, 84, 0.3)',
    },
    spotifyBannerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    spotifyBannerText: {
        flex: 1,
    },
    spotifyBannerTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Inter-VariableFont',
        marginBottom: 4,
    },
    spotifyBannerSubtitle: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 13,
        fontFamily: 'Inter-VariableFont',
    },
    searchResultsContainer: {
        paddingVertical: 10,
    },
    searchSectionTitle: {
        color: 'white',
        fontSize: 20,
        fontFamily: 'InstrumentSerif-Regular',
        marginTop: 20,
        marginBottom: 12,
        paddingLeft: 20,
    },
    searchLoadingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
        gap: 12,
    },
    searchLoadingText: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: 14,
        fontFamily: 'Inter-VariableFont',
    },
    emptySearchContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptySearchText: {
        color: 'rgba(255, 255, 255, 0.5)',
        fontSize: 16,
        fontFamily: 'Inter-VariableFont',
        marginTop: 16,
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
