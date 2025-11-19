import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { doc, onSnapshot } from 'firebase/firestore';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors.js';
import { useAuth } from '../../hooks/useAuth.js';
import { addFriend, isFriend, removeFriend } from '../../services/firestoreService.js';
import { db } from '../../utils/firebase.js';

export default function UserOverlay() {
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();
    const { user } = useAuth();
    const params = useLocalSearchParams();
    const userId = params.id;
    const [showStickyHeader, setShowStickyHeader] = useState(false);
    const [userData, setUserData] = useState(null);
    const [friendshipStatus, setFriendshipStatus] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isFriendLoading, setIsFriendLoading] = useState(false);
    
    // Animation values
    const plusOpacity = useRef(new Animated.Value(1)).current;
    const checkOpacity = useRef(new Animated.Value(0)).current;

    useLayoutEffect(() => {
        navigation.setOptions({
            headerShown: false,
            headerTransparent: true,
        });
    }, [navigation]);

    useEffect(() => {
        if (!userId || !user?.uid) return;

        // Fetch user data
        const userRef = doc(db, 'users', userId);
        const unsubscribe = onSnapshot(userRef, (snap) => {
            const data = snap.data();
            setUserData(data);
            setIsLoading(false);
        }, (error) => {
            console.error('Error fetching user data:', error);
            setIsLoading(false);
        });

        // Check friendship status
        const checkFriendship = async () => {
            try {
                const isFriendStatus = await isFriend(user.uid, userId);
                setFriendshipStatus(isFriendStatus);
                // Update animation values based on status
                Animated.parallel([
                    Animated.timing(plusOpacity, {
                        toValue: isFriendStatus ? 0 : 1,
                        duration: 0,
                        useNativeDriver: true,
                    }),
                    Animated.timing(checkOpacity, {
                        toValue: isFriendStatus ? 1 : 0,
                        duration: 0,
                        useNativeDriver: true,
                    }),
                ]).start();
            } catch (error) {
                console.error('Error checking friendship:', error);
            }
        };

        checkFriendship();

        return () => unsubscribe();
    }, [userId, user]);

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

    const handleAddUser = async () => {
        if (!user?.uid || !userId || isFriendLoading) return;
        
        setIsFriendLoading(true);
        try {
            const currentStatus = friendshipStatus;
            
            if (currentStatus) {
                // Remove friend
                await removeFriend(user.uid, userId);
                setFriendshipStatus(false);
                
                // Animate: checkmark -> plus
                Animated.parallel([
                    Animated.timing(checkOpacity, {
                        toValue: 0,
                        duration: 300,
                        useNativeDriver: true,
                    }),
                    Animated.timing(plusOpacity, {
                        toValue: 1,
                        duration: 300,
                        useNativeDriver: true,
                    }),
                ]).start();
            } else {
                // Add friend
                await addFriend(user.uid, userId);
                setFriendshipStatus(true);
                
                // Animate: plus -> checkmark
                Animated.parallel([
                    Animated.timing(plusOpacity, {
                        toValue: 0,
                        duration: 300,
                        useNativeDriver: true,
                    }),
                    Animated.timing(checkOpacity, {
                        toValue: 1,
                        duration: 300,
                        useNativeDriver: true,
                    }),
                ]).start();
            }
        } catch (error) {
            console.error('Error updating friendship:', error);
        } finally {
            setIsFriendLoading(false);
        }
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
                {user?.uid !== userId && (
                    <TouchableOpacity 
                        style={styles.stickyHeaderAddButton}
                        onPress={handleAddUser}
                        activeOpacity={0.7}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        disabled={isFriendLoading || !userData}
                    >
                        <View style={styles.addUserIconContainer}>
                            <Animated.View style={[styles.iconOverlay, { opacity: plusOpacity }]}>
                                <Ionicons name="add" size={18} color="white" style={styles.plusIcon} />
                            </Animated.View>
                            <Animated.View style={[styles.iconOverlay, { opacity: checkOpacity }]}>
                                <Ionicons name="checkmark" size={18} color="white" style={styles.checkIcon} />
                            </Animated.View>
                            <Ionicons name="person-outline" size={28} color="white" />
                        </View>
                    </TouchableOpacity>
                )}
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
                ) : !userData ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>User not found</Text>
                    </View>
                ) : (
                    <>
                        <View style={styles.headerSection}>
                            {userData.profilePicture ? (
                                <Image source={{ uri: userData.profilePicture }} style={styles.userImage} />
                            ) : (
                                <View style={styles.userImage}>
                                    <Ionicons name="person" size={80} color="rgba(255,255,255,0.5)" />
                                </View>
                            )}
                            <Text style={styles.userName}>{userData.displayName || 'User'}</Text>
                        </View>

                        {/* Top Songs */}
                        {userData.homeSnapshot?.topTracks && userData.homeSnapshot.topTracks.length > 0 ? (
                            <View style={styles.songsSection}>
                                <Text style={styles.sectionTitle}>Top Songs</Text>
                                <View style={styles.listContainer}>
                                    {userData.homeSnapshot.topTracks.slice(0, 5).map((track, index) => (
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
                                                        {track.artists?.map(a => a.name).join(', ') || 'Unknown Artist'}
                                                    </Text>
                                                </View>
                                            </View>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        ) : null}

                        {/* Top Artists */}
                        {userData.homeSnapshot?.topArtists && userData.homeSnapshot.topArtists.length > 0 ? (
                            <View style={styles.topArtistsSection}>
                                <Text style={styles.sectionTitle}>Top Artists</Text>
                                <ScrollView
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.topArtistsScrollContent}
                                >
                                    {userData.homeSnapshot.topArtists.slice(0, 10).map((artist) => (
                                        <TouchableOpacity
                                            key={artist.id}
                                            style={styles.artistCard}
                                            onPress={() => router.push(`/(discovermedia)/artist?id=${artist.id}`)}
                                        >
                                            {artist.images?.[0]?.url ? (
                                                <Image 
                                                    source={{ uri: artist.images[0].url }} 
                                                    style={styles.artistCardImage}
                                                />
                                            ) : (
                                                <View style={styles.artistCardImage}>
                                                    <Ionicons name="musical-notes" size={40} color="rgba(255,255,255,0.5)" />
                                                </View>
                                            )}
                                            <Text style={styles.artistCardText} numberOfLines={1}>{artist.name}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>
                        ) : null}

                        {/* Playlists */}
                        {userData.homeSnapshot?.playlists && userData.homeSnapshot.playlists.length > 0 ? (
                            <View style={styles.playlistSection}>
                                <Text style={styles.sectionTitle}>Playlists</Text>
                                <ScrollView
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.playlistsScrollContent}
                                >
                                    {userData.homeSnapshot.playlists.slice(0, 5).map((playlist) => (
                                        <TouchableOpacity
                                            key={playlist.id}
                                            style={styles.playlistCard}
                                            onPress={() => router.push(`/(discovermedia)/playlist?id=${playlist.id}`)}
                                        >
                                            {playlist.images?.[0]?.url ? (
                                                <Image 
                                                    source={{ uri: playlist.images[0].url }} 
                                                    style={styles.playlistImage}
                                                />
                                            ) : (
                                                <View style={styles.playlistImage} />
                                            )}
                                            <Text style={styles.playlistTitle} numberOfLines={2}>{playlist.name}</Text>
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
        flex: 1,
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
    iconOverlay: {
        position: 'absolute',
        top: -6,
        left: -14,
        zIndex: 1,
    },
    plusIcon: {
        // Styles are in iconOverlay
    },
    checkIcon: {
        // Styles are in iconOverlay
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
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        width: 200,
        height: 200,
        borderRadius: 100,
        marginTop: 30,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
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
    },
    emptyText: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 16,
        opacity: 0.6,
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
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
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
    playlistsScrollContent: {
        paddingHorizontal: 20,
        gap: 16,
    },
    playlistCard: {
        width: 140,
        gap: 12,
    },
    playlistImage: {
        width: 140,
        height: 140,
        borderRadius: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        overflow: 'hidden',
    },
    playlistTitle: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 16,
        opacity: 0.85,
        textAlign: 'center',
    },
});

