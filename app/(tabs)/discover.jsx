import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { doc, onSnapshot } from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { IconSymbol } from '../../components/ui/icon-symbol.jsx';
import { Colors } from '../../constants/Colors.js';
import { useAuth } from '../../hooks/useAuth.js';
import { db } from '../../utils/firebase.js';

export default function DiscoverScreen() {
    const { user } = useAuth();
    const [searchExpanded, setSearchExpanded] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [userData, setUserData] = useState(null);
    const searchInputRef = useRef(null);
    const searchHeight = useRef(new Animated.Value(0)).current;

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

    return (
        <LinearGradient
            colors={Colors.gradient.primary}
            style={styles.container}>
            <View style={styles.headerContainer}>
                {/* Discover, Search, and Profile */}
                <View style={styles.header}>
                    <Text style={styles.headertext}>Discover</Text>
                    <View style={styles.userandsearch}>
                        <TouchableOpacity 
                            style={[styles.iconButton, searchExpanded && styles.iconButtonActive]} 
                            onPress={toggleSearch}
                        >
                            <IconSymbol name="magnifyingglass" size={24} color="white" />
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={[styles.iconButton, styles.iconButtonSpacing]}
                            onPress={() => router.push('/(tabs)/profile')}
                        >
                            {userData?.profilePicture && (
                                <Image source={{ uri: userData.profilePicture }} style={styles.iconImage} />
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {/* Search Bar - Appears below header when expanded */}
            <Animated.View style={[styles.searchBarContainer, { height: searchHeight, opacity: searchHeight.interpolate({ inputRange: [0, 60], outputRange: [0, 1] }) }]}>
                <View style={styles.searchInputContainer}>
                    <IconSymbol name="magnifyingglass" size={20} color="rgba(255, 255, 255, 0.6)" />
                    <TextInput
                        ref={searchInputRef}
                        style={styles.searchInput}
                        placeholder="Search discover..."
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

        {/* Add Random Users */}
        <Text style={styles.sectionHeader}>Link Up</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/user')}>
                <View style={styles.cardContainer}>
                    <View style={styles.usersimage}></View>
                    <Text style={styles.cardText}>User</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/user')}>
                <View style={styles.cardContainer}>
                    <View style={styles.usersimage}></View>
                    <Text style={styles.cardText}>User</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/user')}>
                <View style={styles.cardContainer}>
                    <View style={styles.usersimage}></View>
                    <Text style={styles.cardText}>User</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/user')}>
                <View style={styles.cardContainer}>
                    <View style={styles.usersimage}></View>
                    <Text style={styles.cardText}>User</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/user')}>
                <View style={styles.cardContainer}>
                    <View style={styles.usersimage}></View>
                    <Text style={styles.cardText}>User</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/user')}>
                <View style={styles.cardContainer}>
                    <View style={styles.usersimage}></View>
                    <Text style={styles.cardText}>User</Text>
                </View>
            </TouchableOpacity>
        </ScrollView>

        {/* Top Artists */}
        <Text style={styles.sectionHeader}>Top Artists</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/artist')}>
                <View style={styles.cardContainer}>
                    <View style={styles.artistimage}></View>
                    <Text style={styles.cardText}>Artist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/artist')}>
                <View style={styles.cardContainer}>
                    <View style={styles.artistimage}></View>
                    <Text style={styles.cardText}>Artist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/artist')}>
                <View style={styles.cardContainer}>
                    <View style={styles.artistimage}></View>
                    <Text style={styles.cardText}>Artist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/artist')}>
                <View style={styles.cardContainer}>
                    <View style={styles.artistimage}></View>
                    <Text style={styles.cardText}>Artist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/artist')}>
                <View style={styles.cardContainer}>
                    <View style={styles.artistimage}></View>
                    <Text style={styles.cardText}>Artist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/artist')}>
                <View style={styles.cardContainer}>
                    <View style={styles.artistimage}></View>
                    <Text style={styles.cardText}>Artist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/artist')}>
                <View style={styles.cardContainer}>
                    <View style={styles.artistimage}></View>
                    <Text style={styles.cardText}>Artist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/artist')}>
                <View style={styles.cardContainer}>
                    <View style={styles.artistimage}></View>
                    <Text style={styles.cardText}>Artist</Text>
                </View>
            </TouchableOpacity>
        </ScrollView>
        
        {/* Top Playlists */}
        <Text style={styles.sectionHeader}>Top Playlists</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/playlist')}>
                <View style={styles.cardContainer}>
                    <View style={styles.playlistimage}></View>
                    <Text style={styles.cardText}>Name of Playlist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/playlist')}>
                <View style={styles.cardContainer}>
                    <View style={styles.playlistimage}></View>
                    <Text style={styles.cardText}>Name of Playlist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/playlist')}>
                <View style={styles.cardContainer}>
                    <View style={styles.playlistimage}></View>
                    <Text style={styles.cardText}>Name of Playlist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/playlist')}>
                <View style={styles.cardContainer}>
                    <View style={styles.playlistimage}></View>
                    <Text style={styles.cardText}>Name of Playlist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/playlist')}>
                <View style={styles.cardContainer}>
                    <View style={styles.playlistimage}></View>
                    <Text style={styles.cardText}>Name of Playlist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/playlist')}>
                <View style={styles.cardContainer}>
                    <View style={styles.playlistimage}></View>
                    <Text style={styles.cardText}>Name of Playlist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/playlist')}>
                <View style={styles.cardContainer}>
                    <View style={styles.playlistimage}></View>
                    <Text style={styles.cardText}>Name of Playlist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/playlist')}>
                <View style={styles.cardContainer}>
                    <View style={styles.playlistimage}></View>
                    <Text style={styles.cardText}>Name of Playlist</Text>
                </View>
            </TouchableOpacity>
        </ScrollView>

        {/* Top Songs */}
        <Text style={styles.sectionHeader}>Top Songs</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/song')}>
                <View style={styles.cardContainer}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.cardText}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.cardButton}
                onPress={() => router.push({ pathname: '/(discovermedia)/song', params: { variant: 'single' } })}
            >
                <View style={styles.cardContainer}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.cardText}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/song')}>
                <View style={styles.cardContainer}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.cardText}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/song')}>
                <View style={styles.cardContainer}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.cardText}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/song')}>
                <View style={styles.cardContainer}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.cardText}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/song')}>
                <View style={styles.cardContainer}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.cardText}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/song')}>
                <View style={styles.cardContainer}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.cardText}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/song')}>
                <View style={styles.cardContainer}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.cardText}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/song')}>
                <View style={styles.cardContainer}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.cardText}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/song')}>
                <View style={styles.cardContainer}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.cardText}>Song</Text>
                </View>
            </TouchableOpacity>
        </ScrollView>

        {/* Top Albums */}
        <Text style={styles.sectionHeader}>Top Albums</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/album')}>
                <View style={styles.cardContainer}>
                    <View style={styles.albumimage}></View>
                    <Text style={styles.cardText}>Album</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/album')}>
                <View style={styles.cardContainer}>
                    <View style={styles.albumimage}></View>
                    <Text style={styles.cardText}>Album</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/album')}>
                <View style={styles.cardContainer}>
                    <View style={styles.albumimage}></View>
                    <Text style={styles.cardText}>Album</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/album')}>
                <View style={styles.cardContainer}>
                    <View style={styles.albumimage}></View>
                    <Text style={styles.cardText}>Album</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/album')}>
                <View style={styles.cardContainer}>
                    <View style={styles.albumimage}></View>
                    <Text style={styles.cardText}>Album</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/album')}>
                <View style={styles.cardContainer}>
                    <View style={styles.albumimage}></View>
                    <Text style={styles.cardText}>Album</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/album')}>
                <View style={styles.cardContainer}>
                    <View style={styles.albumimage}></View>
                    <Text style={styles.cardText}>Album</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/album')}>
                <View style={styles.cardContainer}>
                    <View style={styles.albumimage}></View>
                    <Text style={styles.cardText}>Album</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/album')}>
                <View style={styles.cardContainer}>
                    <View style={styles.albumimage}></View>
                    <Text style={styles.cardText}>Album</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => router.push('/(discovermedia)/album')}>
                <View style={styles.cardContainer}>
                    <View style={styles.albumimage}></View>
                    <Text style={styles.cardText}>Album</Text>
                </View>
            </TouchableOpacity>
        </ScrollView>
    </ScrollView>
</LinearGradient>
        
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerContainer: {
        zIndex: 10,
    },
    scrollContent: {
        paddingBottom: 120,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 50,
        paddingHorizontal: 20,
    },
    headertext: {
        color: 'white',
        fontSize: 30,
        fontWeight: 'bold',
        fontFamily: 'InstrumentSerif-Regular',
    },
    userandsearch: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconButtonActive: {
        backgroundColor: Colors.secondary,
    },
    iconButtonSpacing: {
        marginLeft: 15,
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
    sectionHeader: {
        marginTop: 32,
        marginBottom: 20,
        paddingLeft: 20,
        color: 'white',
        fontSize: 32,
        fontFamily: 'InstrumentSerif-Regular',
        letterSpacing: -0.3,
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
        backgroundColor: 'white',
        width: 110,
        height: 110,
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
        backgroundColor: 'white',
        borderRadius: 100,
        width: 140,
        height: 140,
    },
    playlistimage: {
        width: 140,
        height: 140,
        backgroundColor: 'white',
        borderRadius: 12,
    },
    songimage: {
        width: 140,
        height: 140,
        backgroundColor: 'white',
        borderRadius: 12,
    },
    albumimage: {
        width: 140,
        height: 140,
        backgroundColor: 'white',
        borderRadius: 12,
    },
});
