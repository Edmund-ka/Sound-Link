import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors.js';
import { fetchPlaylistById } from '../../services/spotifyService.js';
import { useAuth } from '../../hooks/useAuth.js';

export default function PlaylistOverlay() {
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();
    const { user } = useAuth();
    const params = useLocalSearchParams();
    const playlistId = params.id;
    const [showStickyHeader, setShowStickyHeader] = useState(false);
    const [playlistData, setPlaylistData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useLayoutEffect(() => {
        navigation.setOptions({
            headerShown: false,
            headerTransparent: true,
        });
    }, [navigation]);

    useEffect(() => {
        if (!playlistId || !user?.uid) return;

        const fetchPlaylist = async () => {
            try {
                setIsLoading(true);
                setError(null);
                const data = await fetchPlaylistById(user.uid, playlistId);
                setPlaylistData(data);
            } catch (err) {
                console.error('Error fetching playlist:', err);
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchPlaylist();
    }, [playlistId, user]);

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
    const stickyThreshold = 40;

    const handleScroll = (event) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        const shouldShow = offsetY > stickyThreshold;
        if (shouldShow !== showStickyHeader) {
            setShowStickyHeader(shouldShow);
        }
    };

    return (
        <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
            <View
                style={[
                    styles.stickyHeader,
                    { paddingTop: insets.top + 8, paddingBottom: showStickyHeader ? 12 : 8 },
                ]}
            >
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
                    showStickyHeader && { marginTop: headerInset },
                ]}
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingTop: showStickyHeader ? 24 : headerInset },
                ]}
                contentInsetAdjustmentBehavior="never"
                showsVerticalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
            >
                {isLoading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="white" />
                    </View>
                ) : error ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>Error loading playlist</Text>
                        <Text style={styles.errorText}>{error}</Text>
                    </View>
                ) : !playlistData ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>Playlist not found</Text>
                    </View>
                ) : (
                    <>
                        <View style={styles.headerSection}>
                            {playlistData.images?.[0]?.url ? (
                                <Image source={{ uri: playlistData.images[0].url }} style={styles.playlistImage} />
                            ) : (
                                <View style={styles.playlistImage}>
                                    <Ionicons name="musical-notes" size={60} color="rgba(255,255,255,0.5)" />
                                </View>
                            )}
                            <Text style={styles.playlistTitle}>{playlistData.name}</Text>
                            {playlistData.owner && (
                                <View style={styles.creatorRow}>
                                    <Text style={styles.creatorName}>
                                        By {playlistData.owner.displayName || playlistData.owner.id}
                                    </Text>
                                </View>
                            )}
                        </View>

                        {playlistData.tracks && playlistData.tracks.length > 0 ? (
                            <View style={styles.songsSection}>
                                <Text style={styles.sectionTitle}>Songs</Text>
                                <View style={styles.listContainer}>
                                    {playlistData.tracks.map((track) => (
                                        track && track.id ? (
                                            <TouchableOpacity
                                                key={track.id}
                                                style={styles.list}
                                                onPress={() => router.push(`/(discovermedia)/song?id=${track.id}`)}
                                            >
                                                <View style={styles.songContainer}>
                                                    {track.album?.images?.[0]?.url ? (
                                                        <Image 
                                                            source={{ uri: track.album.images[0].url }} 
                                                            style={styles.songImage}
                                                        />
                                                    ) : (
                                                        <View style={styles.songImage} />
                                                    )}
                                                    <View style={styles.songTextContainer}>
                                                        <Text style={styles.songTitle} numberOfLines={1}>
                                                            {track.name}
                                                        </Text>
                                                        <Text style={styles.songSubtitle} numberOfLines={1}>
                                                            {track.artistNames?.join(', ') || 'Unknown Artist'}
                                                        </Text>
                                                    </View>
                                                </View>
                                            </TouchableOpacity>
                                        ) : null
                                    ))}
                                </View>
                            </View>
                        ) : (
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyText}>No tracks available</Text>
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
    backButton: {
        position: 'absolute',
        left: 16,
        paddingHorizontal: 16,
        paddingVertical: 8,
        zIndex: 1,
    },
    backButtonHidden: {
        display: 'none',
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
    stickyHeaderTitle: {
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        fontSize: 32,
        textAlign: 'center',
        flex: 1,
    },
    stickyHeaderSpacer: {
        width: 44,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 40,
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
        paddingHorizontal: 20,
    },
    playlistImage: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        width: 200,
        height: 200,
        borderRadius: 18,
        marginTop: 30,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
    },
    playlistTitle: {
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        fontSize: 36,
    },
    creatorRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    creatorName: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 14,
        opacity: 0.7,
    },
    descriptionText: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 14,
        opacity: 0.6,
        textAlign: 'center',
        marginTop: 8,
        paddingHorizontal: 20,
    },
    songsSection: {
        marginTop: 40,
        gap: 16,
    },
    sectionTitle: {
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        fontSize: 32,
        paddingHorizontal: 20,
    },
    listContainer: {
        paddingHorizontal: 20,
        gap: 16,
    },
    list: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    songContainer: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
        flex: 1,
    },
    songImage: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        width: 60,
        height: 60,
        borderRadius: 12,
        overflow: 'hidden',
    },
    songTextContainer: {
        flex: 1,
        gap: 4,
    },
    songTitle: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 18,
        opacity: 0.85,
    },
    songSubtitle: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 14,
        opacity: 0.6,
    },
});

