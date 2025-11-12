import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/Colors.js';

export default function DiscoverScreen() {
    const [selectedGenre, setSelectedGenre] = useState(null);

    const genres = [
        'Pop', 'Rock', 'Hip-Hop', 'Electronic', 'Jazz', 'Classical', 
        'Country', 'R&B', 'Reggae', 'Blues', 'Folk', 'Alternative'
    ];

    const handleGenrePress = (genre) => {
        setSelectedGenre(selectedGenre === genre ? null : genre);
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
                        <TouchableOpacity style={styles.iconButton}>
                            <Image source={require("../../assets/images/discover/searchicon.png")} style={styles.iconImage}/>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.iconButton, styles.iconButtonSpacing]}>
                            <Image source={require("../../assets/images/discover/profileicon-removebg-preview.png")} style={styles.iconImage}/>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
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

        {/* Genre Bar */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.genreScroll}>
            {genres.map((genre, index) => (
                <TouchableOpacity 
                    key={index} 
                    style={styles.genreButton}
                    onPress={() => handleGenrePress(genre)}
                >
                    <View style={[
                        styles.genre, 
                        selectedGenre === genre && styles.genreSelected
                    ]}>
                        <Text style={[
                            styles.genretext,
                            selectedGenre === genre && styles.genretextSelected
                        ]}>
                            {genre}
                        </Text>
                    </View>
                </TouchableOpacity>
            ))}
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
        fontSize: 48,
        fontFamily: 'InstrumentSerif-Regular',
        letterSpacing: -0.5,
    },
    userandsearch: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconButton: {
        padding: 8,
    },
    iconButtonSpacing: {
        marginLeft: 4,
    },
    iconImage: {
        width: 50,
        height: 50,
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
    genreScroll: {
        paddingLeft: 20,
        paddingRight: 20,
        paddingVertical: 8,
        marginTop: 8,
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
    genreButton: {
        marginRight: 10,
    },
    genre: {
        minWidth: 85,
        height: 44,
        backgroundColor: '#9B65E2',
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 18,
    },
    genretext: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 13,
        fontWeight: '500',
    },
    genreSelected: {
        backgroundColor: '#5D3A9B',
    },
    genretextSelected: {
        color: 'white',
        fontWeight: '700',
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
