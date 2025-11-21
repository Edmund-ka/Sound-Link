import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors.js';
import { fetchAlbumById, fetchTrackById, fetchArtistById } from '../../services/spotifyService.js';
import { useAuth } from '../../hooks/useAuth.js';

export default function MediaOverlay() {
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();
    const { user } = useAuth();
    const params = useLocalSearchParams();
    const trackId = params.id; // For song route
    const albumId = params.id; // For album route
    const isAlbum = params.type === 'album' || params.media === 'album';
    
    const [mediaData, setMediaData] = useState(null);
    const [artistData, setArtistData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useLayoutEffect(() => {
        navigation.setOptions({
            headerShown: false,
            headerTransparent: true,
        });
    }, [navigation]);

    useEffect(() => {
        if (!trackId && !albumId || !user?.uid) return;

        const fetchMedia = async () => {
            try {
                setIsLoading(true);
                setError(null);
                let data;
                if (isAlbum) {
                    data = await fetchAlbumById(user.uid, albumId);
                    // Transform album data to match expected format
                    data = {
                        ...data,
                        type: 'album',
                        title: data.name,
                        artist: data.artists?.[0]?.name || 'Unknown Artist',
                        isSingle: false,
                        album: null,
                    };
                } else {
                    data = await fetchTrackById(user.uid, trackId);
                    // Transform track data to match expected format
                    // Join all artist names (main + features) with commas
                    const allArtists = data.artistNames && data.artistNames.length > 0 
                        ? data.artistNames.join(', ') 
                        : 'Unknown Artist';
                    
                    data = {
                        ...data,
                        type: 'song',
                        title: data.name,
                        artist: allArtists, // Show all artists including features
                        isSingle: data.isSingle || false,
                        album: data.album ? {
                            id: data.album.id,
                            title: data.album.name,
                            artist: allArtists, // Use same artist string for album
                            images: data.album.images || [],
                            tracks: data.albumTracks ? data.albumTracks.map(t => ({
                                name: t.name,
                                artist: t.artistNames?.join(', ') || 'Unknown Artist',
                                id: t.id,
                                previewUrl: t.previewUrl,
                            })) : null,
                        } : null,
                    };
                }
                setMediaData(data);
                
                // Fetch artist data if we have an artist ID (for both songs and albums)
                let artistIdToFetch = null;
                if (!isAlbum && data.artistIds && data.artistIds.length > 0) {
                    artistIdToFetch = data.artistIds[0];
                } else if (isAlbum && data.artists && data.artists.length > 0) {
                    artistIdToFetch = data.artists[0].id;
                }
                
                if (artistIdToFetch) {
                    try {
                        const artist = await fetchArtistById(user.uid, artistIdToFetch);
                        setArtistData(artist);
                    } catch (err) {
                        console.error('Error fetching artist:', err);
                        // Don't set error state, just log it - artist image is optional
                    }
                }
            } catch (err) {
                console.error('Error fetching media:', err);
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchMedia();
    }, [trackId, albumId, isAlbum, user]);

    const handleBack = () => {
        if (navigation.canGoBack()) {
            navigation.goBack();
            return;
        }
        try {
            router.back();
            return;
        } catch {}
        try {
            router.dismiss();
            return;
        } catch {}
        router.replace('/(tabs)/discover');
    };

    const headerInset = insets.top + 52;

    return (
        <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
            <View style={[styles.stickyHeader, { paddingTop: insets.top + 8 }]}>
                <TouchableOpacity
                    style={styles.stickyHeaderBackButton}
                    onPress={handleBack}
                    activeOpacity={0.7}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Ionicons name="arrow-back" size={28} color="white" />
                </TouchableOpacity>
                <View style={styles.stickyHeaderSpacer} />
            </View>

            <ScrollView
                style={[
                    styles.scrollView,
                    { marginTop: headerInset },
                ]}
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingTop: 24 },
                ]}
                contentInsetAdjustmentBehavior="never"
                showsVerticalScrollIndicator={false}
            >
                {isLoading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="white" />
                    </View>
                ) : error ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>Error loading {isAlbum ? 'album' : 'track'}</Text>
                        <Text style={styles.errorText}>{error}</Text>
                    </View>
                ) : !mediaData ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>{isAlbum ? 'Album' : 'Track'} not found</Text>
                    </View>
                ) : (
                    <>
                        <View style={styles.headerSection}>
                            {isAlbum ? (
                                mediaData.images?.[0]?.url ? (
                                    <Image 
                                        source={{ uri: mediaData.images[0].url }} 
                                        style={[styles.coverBase, styles.coverLarge]}
                                    />
                                ) : (
                                    <View style={[styles.coverBase, styles.coverLarge]}>
                                        <Ionicons name="musical-notes" size={80} color="rgba(255,255,255,0.5)" />
                                    </View>
                                )
                            ) : (
                                mediaData.album?.images?.[0]?.url ? (
                                    <Image 
                                        source={{ uri: mediaData.album.images[0].url }} 
                                        style={[styles.coverBase, mediaData.isSingle ? styles.coverLarge : styles.coverMedium]}
                                    />
                                ) : (
                                    <View style={[styles.coverBase, mediaData.isSingle ? styles.coverLarge : styles.coverMedium]}>
                                        <Ionicons name="musical-notes" size={60} color="rgba(255,255,255,0.5)" />
                                    </View>
                                )
                            )}
                            <Text style={styles.mediaTitle}>{mediaData.title}</Text>
                            <View style={styles.artistMetaRow}>
                                {((!isAlbum && mediaData.artistIds && mediaData.artistIds.length > 0) || 
                                  (isAlbum && mediaData.artists && mediaData.artists.length > 0)) ? (
                                    <TouchableOpacity
                                        onPress={() => {
                                            if (!isAlbum && mediaData.artistIds) {
                                                router.push(`/(discovermedia)/artist?id=${mediaData.artistIds[0]}`);
                                            } else if (isAlbum && mediaData.artists) {
                                                router.push(`/(discovermedia)/artist?id=${mediaData.artists[0].id}`);
                                            }
                                        }}
                                    >
                                        {artistData?.images?.[0]?.url ? (
                                            <Image 
                                                source={{ uri: artistData.images[0].url }} 
                                                style={styles.artistAvatar}
                                            />
                                        ) : (
                                            <View style={styles.artistAvatar} />
                                        )}
                                    </TouchableOpacity>
                                ) : (
                                    <View style={styles.artistAvatar} />
                                )}
                                {isAlbum && mediaData.artists && mediaData.artists.length > 0 ? (
                                    <TouchableOpacity
                                        onPress={() => router.push(`/(discovermedia)/artist?id=${mediaData.artists[0].id}`)}
                                    >
                                        <Text style={styles.mediaSubtitle}>{mediaData.artist}</Text>
                                    </TouchableOpacity>
                                ) : (
                                    <Text style={styles.mediaSubtitle}>{mediaData.artist}</Text>
                                )}
                            </View>
                        </View>

                        {mediaData.type === 'song' && !mediaData.isSingle && mediaData.album && (
                            <View style={styles.albumSection}>
                                <Text style={styles.sectionTitle}>From the album</Text>
                                <TouchableOpacity 
                                    style={styles.albumHighlight}
                                    onPress={() => router.push(`/(discovermedia)/album?id=${mediaData.album.id}`)}
                                >
                                    <View style={styles.albumTextBlock}>
                                        <Text style={styles.albumTitle}>{mediaData.album.title}</Text>
                                        <View style={styles.albumArtistRow}>
                                            <Text style={styles.albumSubtitle}>{mediaData.album.artist}</Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                                {mediaData.album.tracks && mediaData.album.tracks.length > 0 && (
                                    <View style={styles.trackListContainer}>
                                        <ScrollView
                                            style={styles.trackListScroll}
                                            showsVerticalScrollIndicator={false}
                                            nestedScrollEnabled
                                        >
                                            {mediaData.album.tracks.map((track, index) => (
                                                <TouchableOpacity
                                                    key={track.id || index}
                                                    style={styles.trackRow}
                                                    onPress={() => track.id && router.push(`/(discovermedia)/song?id=${track.id}`)}
                                                >
                                                    <View style={styles.trackTextBlock}>
                                                        <Text style={styles.trackTitle}>{track.name}</Text>
                                                        <Text style={styles.trackSubtitle}>{track.artist}</Text>
                                                    </View>
                                                </TouchableOpacity>
                                            ))}
                                        </ScrollView>
                                    </View>
                                )}
                            </View>
                        )}

                        {mediaData.type === 'album' && mediaData.tracks && mediaData.tracks.length > 0 && (
                            <View style={styles.albumTracks}>
                                <View style={styles.trackListContainer}>
                                    <ScrollView
                                        style={styles.trackListScroll}
                                        showsVerticalScrollIndicator={false}
                                        nestedScrollEnabled
                                    >
                                        {mediaData.tracks.map((track, index) => (
                                            <TouchableOpacity
                                                key={track.id || index}
                                                style={styles.trackRow}
                                                onPress={() => track.id && router.push(`/(discovermedia)/song?id=${track.id}`)}
                                            >
                                                <View style={styles.trackTextBlock}>
                                                    <Text style={styles.trackTitle}>{track.name}</Text>
                                                    <Text style={styles.trackSubtitle}>{track.artistNames?.join(', ') || mediaData.artist}</Text>
                                                </View>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            </View>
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
    stickyHeader: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 20,
        zIndex: 2,
        flexDirection: 'row',
        alignItems: 'center',
    },
    stickyHeaderBackButton: {
        width: 44,
        paddingVertical: 8,
        paddingRight: 12,
        paddingLeft: 0,
        alignItems: 'flex-start',
        justifyContent: 'center',
    },
    stickyHeaderSpacer: {
        width: 44,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 64,
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 100,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 100,
        paddingHorizontal: 20,
    },
    emptyText: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 16,
        opacity: 0.6,
        marginBottom: 8,
    },
    errorText: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 14,
        opacity: 0.5,
        textAlign: 'center',
    },
    headerSection: {
        alignItems: 'center',
        gap: 12,
    },
    artistMetaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    coverBase: {
        borderRadius: 18,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
    },
    coverLarge: {
        width: 220,
        height: 220,
        marginTop: 24,
    },
    coverMedium: {
        width: 180,
        height: 180,
        marginTop: 24,
    },
    coverSmall: {
        width: 80,
        height: 80,
    },
    mediaTitle: {
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        fontSize: 38,
        textAlign: 'center',
    },
    mediaSubtitle: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 16,
        opacity: 0.8,
    },
    artistAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        overflow: 'hidden',
    },
    sectionTitle: {
        marginTop: 40,
        marginBottom: 16,
        paddingHorizontal: 20,
        color: 'white',
        fontSize: 32,
        fontFamily: 'InstrumentSerif-Regular',
        letterSpacing: -0.3,
    },
    albumSection: {
        width: '100%',
        gap: 24,
    },
    albumHighlight: {
        paddingHorizontal: 20,
    },
    albumTextBlock: {
        gap: 8,
    },
    albumArtistRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    albumTitle: {
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        fontSize: 28,
    },
    albumSubtitle: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 14,
        opacity: 0.7,
    },
    albumTracks: {
        width: '100%',
        gap: 24,
        marginTop: 60,
    },
    trackListContainer: {
        marginTop: 16,
        marginHorizontal: 20,
        borderRadius: 18,
        backgroundColor: 'rgba(0,0,0,0.25)',
        overflow: 'hidden',
        height: 320,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
    },
    trackListScroll: {
        paddingVertical: 12,
    },
    trackRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    trackThumbnail: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        overflow: 'hidden',
    },
    trackTextBlock: {
        flex: 1,
        gap: 4,
    },
    trackTitle: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 16,
        opacity: 0.85,
    },
    trackSubtitle: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 12,
        opacity: 0.5,
    },
});

