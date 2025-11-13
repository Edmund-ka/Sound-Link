import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useLayoutEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors.js';

const mediaLibrary = {
    song: {
        type: 'song',
        title: 'Song Title',
        artist: 'Artist Name',
        isSingle: false,
        album: {
            title: 'Album Title',
            artist: 'Artist Name',
            tracks: ['Track One', 'Track Two', 'Track Three', 'Track Four', 'Track Five', 'Track Six'],
        },
    },
    single: {
        type: 'song',
        title: 'Single Title',
        artist: 'Artist Name',
        isSingle: true,
        album: null,
    },
    album: {
        type: 'album',
        title: 'Album Title',
        artist: 'Artist Name',
        tracks: ['Track One', 'Track Two', 'Track Three', 'Track Four', 'Track Five', 'Track Six', 'Track Seven'],
    },
};

export default function MediaOverlay() {
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();
    const params = useLocalSearchParams();
    const { media = 'song', variant = 'default' } = params;

    const content = useMemo(() => {
        if (media === 'song' && variant === 'single') {
            return mediaLibrary.single;
        }
        if (media === 'album') {
            return mediaLibrary.album;
        }
        return mediaLibrary.song;
    }, [media, variant]);

    useLayoutEffect(() => {
        navigation.setOptions({
            headerShown: false,
            headerTransparent: true,
        });
    }, [navigation]);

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
                <View style={styles.headerSection}>
                    <View
                        style={[
                            styles.coverBase,
                            content.isSingle ? styles.coverLarge : styles.coverMedium,
                        ]}
                    />
                    <Text style={styles.mediaTitle}>{content.title}</Text>
                    <View style={styles.artistMetaRow}>
                        <View style={styles.artistAvatar} />
                        <Text style={styles.mediaSubtitle}>{content.artist}</Text>
                    </View>
                </View>

                {content.type === 'song' && !content.isSingle && content.album && (
                    <View style={styles.albumSection}>
                        <Text style={styles.sectionTitle}>From the album</Text>
                        <View style={styles.albumHighlight}>
                            <View
                                style={[
                                    styles.coverBase,
                                    styles.coverSmall,
                                ]}
                            />
                            <View style={styles.albumTextBlock}>
                                <Text style={styles.albumTitle}>{content.album.title}</Text>
                                <View style={styles.albumArtistRow}>
                                    <Text style={styles.albumSubtitle}>{content.album.artist}</Text>
                                </View>
                            </View>
                        </View>
                        <View style={styles.trackListContainer}>
                            <ScrollView
                                style={styles.trackListScroll}
                                showsVerticalScrollIndicator={false}
                                nestedScrollEnabled
                            >
                                {content.album.tracks.map((track, index) => (
                                    <View key={`${track}-${index}`} style={styles.trackRow}>
                                        <View style={styles.trackThumbnail} />
                                        <View style={styles.trackTextBlock}>
                                            <Text style={styles.trackTitle}>{track}</Text>
                                            <Text style={styles.trackSubtitle}>{content.album.artist}</Text>
                                        </View>
                                    </View>
                                ))}
                            </ScrollView>
                        </View>
                    </View>
                )}

                {content.type === 'album' && (
                    <View style={styles.albumTracks}>
                        <View style={styles.trackListContainer}>
                            <ScrollView
                                style={styles.trackListScroll}
                                showsVerticalScrollIndicator={false}
                                nestedScrollEnabled
                            >
                                {content.tracks.map((track, index) => (
                                    <View key={`${track}-${index}`} style={styles.trackRow}>
                                        <View style={styles.trackThumbnail} />
                                        <View style={styles.trackTextBlock}>
                                            <Text style={styles.trackTitle}>{track}</Text>
                                            <Text style={styles.trackSubtitle}>{content.artist}</Text>
                                        </View>
                                    </View>
                                ))}
                            </ScrollView>
                        </View>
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
        backgroundColor: '#BDBDBD',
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
        backgroundColor: 'white',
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
        flexDirection: 'row',
        gap: 20,
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    albumTextBlock: {
        flex: 1,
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
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    trackThumbnail: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#4A4A4A',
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

