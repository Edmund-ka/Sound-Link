import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useLayoutEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors.js';

export default function UserOverlay() {
    const router = useRouter();
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();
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

    const handleAddUser = () => {
        // TODO: Implement add user functionality
        console.log('Add user pressed');
    };

    const headerInset = insets.top + 52;
    const stickyThreshold = 40;
    const topSongs = Array.from({ length: 5 }, (_, index) => index + 1);
    const topArtists = Array.from({ length: 5 }, (_, index) => index + 1);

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
                    {showStickyHeader ? 'Username' : ''}
                </Text>
                <TouchableOpacity 
                    style={styles.stickyHeaderAddButton}
                    onPress={handleAddUser}
                    activeOpacity={0.7}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <View style={styles.addUserIconContainer}>
                        <Ionicons name="add" size={20} color="white" style={styles.plusIcon} />
                        <Ionicons name="person-outline" size={28} color="white" />
                    </View>
                </TouchableOpacity>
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
                    <View style={styles.userImage}></View>
                    <Text style={styles.userName}>Username</Text>
                </View>

                <View style={styles.songsSection}>
                    <Text style={styles.sectionTitle}>Top Songs</Text>
                    <View style={styles.listContainer}>
                        {topSongs.map((songNumber) => (
                            <View key={songNumber} style={styles.list}>
                                <Text style={styles.number}>{songNumber}</Text>
                                <View style={styles.songContainer}>
                                    <View style={styles.songImage}></View>
                                    <View style={styles.songTextContainer}>
                                        <Text style={styles.songTitle}>Song Title</Text>
                                        <Text style={styles.songSubtitle}>Artist Name</Text>
                                    </View>
                                </View>
                            </View>
                        ))}
                    </View>
                </View>

                <View style={styles.topArtistsSection}>
                    <Text style={styles.sectionTitle}>Top Artists</Text>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.topArtistsScrollContent}
                    >
                        {topArtists.map((artistNumber) => (
                            <View key={artistNumber} style={styles.artistCard}>
                                <View style={styles.artistCardImage}></View>
                                <Text style={styles.artistCardText}>Artist {artistNumber}</Text>
                            </View>
                        ))}
                    </ScrollView>
                </View>

                <View style={styles.playlistSection}>
                    <Text style={styles.sectionTitle}>Created Playlist</Text>
                    <View style={styles.playlistCard}>
                        <View style={styles.playlistImage}></View>
                        <Text style={styles.playlistTitle}>Roadtrip Vibes</Text>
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
    stickyHeaderAddButton: {
        width: 44,
        paddingVertical: 8,
        paddingLeft: 12,
        paddingRight: 0,
        alignItems: 'flex-end',
        justifyContent: 'center',
    },
    addUserIconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    plusIcon: {
        position: 'absolute',
        top: -6,
        left: -14,
        zIndex: 1,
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
    userImage: {
        backgroundColor: 'white',
        width: 200,
        height: 200,
        borderRadius: 100,
        marginTop: 30,
    },
    userName: {
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        fontSize: 36,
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
    number: {
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        fontSize: 28,
        width: 30,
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
    topArtistsSection: {
        marginTop: 40,
        gap: 16,
    },
    topArtistsScrollContent: {
        paddingHorizontal: 20,
        gap: 16,
    },
    artistCard: {
        width: 120,
        alignItems: 'center',
        gap: 12,
    },
    artistCardImage: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'white',
    },
    artistCardText: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 16,
        opacity: 0.75,
        textAlign: 'center',
    },
    playlistSection: {
        marginTop: 40,
        gap: 16,
    },
    playlistCard: {
        flexDirection: 'row',
        gap: 16,
        alignItems: 'center',
        marginHorizontal: 20,
    },
    playlistImage: {
        width: 100,
        height: 100,
        borderRadius: 16,
        backgroundColor: 'white',
    },
    playlistTitle: {
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        fontSize: 24,
    },
});

