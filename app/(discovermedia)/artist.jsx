import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors.js';
import { fetchArtistById } from '../../services/spotifyService.js';
import { useAuth } from '../../hooks/useAuth.js';

export default function ArtistOverlay() {
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();
    const { user } = useAuth();
    const params = useLocalSearchParams();
    const artistId = params.id;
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
        if (!artistId || !user?.uid) return;

        const fetchArtist = async () => {
            try {
                setIsLoading(true);
                setError(null);
                const data = await fetchArtistById(user.uid, artistId);
                setArtistData(data);
            } catch (err) {
                console.error('Error fetching artist:', err);
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchArtist();
    }, [artistId, user]);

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
        <LinearGradient colors={Colors.gradient.primary} style={styles.screencontainer}>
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
                contentContainerStyle={[styles.scrollContent, { paddingTop: 24 }]}
                contentInsetAdjustmentBehavior="never"
                showsVerticalScrollIndicator={false}
            >
                {isLoading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="white" />
                    </View>
                ) : error ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>Error loading artist</Text>
                        <Text style={styles.errorText}>{error}</Text>
                    </View>
                ) : !artistData ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>Artist not found</Text>
                    </View>
                ) : (
                    <>
                        {/* Artist Image and Name */}
                        <View style={styles.container}>
                            {artistData.images?.[0]?.url ? (
                                <Image source={{ uri: artistData.images[0].url }} style={styles.artistimage} />
                            ) : (
                                <View style={styles.artistimage}>
                                    <Ionicons name="musical-notes" size={80} color="rgba(255,255,255,0.5)" />
                                </View>
                            )}
                            <Text style={styles.artisttext}>{artistData.name}</Text>
                        </View>
                        
                        {/* Top Songs */}
                        {artistData.topTracks && artistData.topTracks.length > 0 ? (
                            <View style={styles.songsSection}>
                                <Text style={styles.sectionTitle}>Top Songs</Text>
                                <View style={styles.listContainer}>
                                    {artistData.topTracks.map((track, index) => (
                                        <TouchableOpacity
                                            key={track.id}
                                            style={styles.list}
                                            onPress={() => router.push(`/(discovermedia)/song?id=${track.id}`)}
                                        >
                                            <Text style={styles.number}>{index + 1}</Text>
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
                                                    <Text style={styles.songTitle} numberOfLines={1}>{track.name}</Text>
                                                    <Text style={styles.songSubtitle} numberOfLines={1}>
                                                        {track.artistNames?.join(', ') || 'Unknown Artist'}
                                                    </Text>
                                                </View>
                                            </View>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        ) : null}

                        {/* Top Albums */}
                        {artistData.albums && artistData.albums.length > 0 ? (
                            <View style={styles.albumSection}>
                                <Text style={styles.sectionTitle}>Albums</Text>
                                <ScrollView 
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.albumScrollContent}
                                >
                                    {artistData.albums.map((album) => (
                                        <TouchableOpacity
                                            key={album.id}
                                            style={styles.albumCard}
                                            onPress={() => router.push(`/(discovermedia)/album?id=${album.id}`)}
                                        >
                                            {album.images?.[0]?.url ? (
                                                <Image 
                                                    source={{ uri: album.images[0].url }} 
                                                    style={styles.albumCardImage}
                                                />
                                            ) : (
                                                <View style={styles.albumCardImage} />
                                            )}
                                            <Text style={styles.albumCardText} numberOfLines={2}>{album.name}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>
                        ) : null}
                    </>
                )}
            </ScrollView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    screencontainer: {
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
    artistimage: {
        borderRadius: 100,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        width: 200,
        height: 200,
        marginTop: 30,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
    },
    artisttext: {
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        fontSize: 36,
        marginTop: 8,
    },
    container: {
        alignItems: 'center',
    },
    songImage: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        width: 60,
        height: 60,
        borderRadius: 10,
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

    songsSection: {
        marginTop: 40,
        gap: 16,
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

    number: {
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        fontSize: 28,
        width: 30,
    },

    songContainer: {
        flexDirection: 'row',
        gap: 10,
        alignItems: 'center',
        flex: 1,
    },

    albumSection: {
        marginTop: 50,
        gap: 16,
    },

    sectionTitle: {
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        fontSize: 28,
        paddingHorizontal: 20,
    },

    albumScrollContent: {
        paddingHorizontal: 20,
        gap: 16,
    },

    albumCard: {
        alignItems: 'center',
    },

    albumCardImage: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        width: 110,
        height: 110,
        borderRadius: 14,
        overflow: 'hidden',
    },
    albumCardText: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 16,
        opacity: 0.75,
        marginTop: 10,
        textAlign: 'center',
        width: 110,
    },
});