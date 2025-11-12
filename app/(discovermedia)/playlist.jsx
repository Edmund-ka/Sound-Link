import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useLayoutEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors.js';

export default function PlaylistOverlay() {
    const router = useRouter();
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();
    const songs = Array.from({ length: 50 }, (_, index) => index + 1);
    const [showStickyHeader, setShowStickyHeader] = useState(false);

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
                <Text style={styles.stickyHeaderTitle}>
                    {showStickyHeader ? 'Playlist Name' : ''}
                </Text>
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
                <View style={styles.headerSection}>
                    <View style={styles.playlistImage}></View>
                    <Text style={styles.playlistTitle}>Playlist Name</Text>
                    <View style={styles.creatorRow}>
                        <View style={styles.creatorImage}></View>
                        <Text style={styles.creatorName}>Curated by User</Text>
                    </View>
                </View>

                <View style={styles.songsSection}>
                    <Text style={styles.sectionTitle}>Songs</Text>
                    <View style={styles.listContainer}>
                        {songs.map((songNumber) => (
                            <View key={songNumber} style={styles.list}>
                                <View style={styles.songContainer}>
                                    <View style={styles.songImage}></View>
                                    <View style={styles.songTextContainer}>
                                        <Text style={styles.songTitle}>Song {songNumber}</Text>
                                        <Text style={styles.songSubtitle}>Artist Name</Text>
                                    </View>
                                </View>
                            </View>
                        ))}
                    </View>
                </View>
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
    headerSection: {
        alignItems: 'center',
        gap: 12,
    },
    playlistImage: {
        backgroundColor: 'white',
        width: 200,
        height: 200,
        borderRadius: 18,
        marginTop: 30,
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
    creatorImage: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'white',
    },
    creatorName: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 14,
        opacity: 0.7,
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
        backgroundColor: 'white',
        width: 60,
        height: 60,
        borderRadius: 12,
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

