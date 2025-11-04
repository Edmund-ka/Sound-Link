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
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>

        {/* Discover, Search, and Profile */}
        <View style = {styles.header}>
            <Text style = {styles.headertext}>Discover</Text>
            <View style = {styles.userandsearch}>
                <TouchableOpacity style = {styles.button}>
                    <Image source = {require("../../assets/images/discover/searchicon.png")} style = {styles.image}/>
                </TouchableOpacity>
                <TouchableOpacity style = {styles.button}>
                    <Image source = {require("../../assets/images/discover/profileicon-removebg-preview.png")} style = {styles.image}/>
                </TouchableOpacity>
            </View>
        </View>

        {/* Add Random Users */}
        <Text style = {styles.headers}>Link Up</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator = {false} contentContainerStyle = {styles.Hscroll}>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/user')}>
                <View style = {styles.container}>
                    <View style = {styles.usersimage}></View>
                    <Text style = {styles.text}>User</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/user')}>
                <View style = {styles.container}>
                    <View style = {styles.usersimage}></View>
                    <Text style = {styles.text}>User</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/user')}>
                <View style = {styles.container}>
                    <View style = {styles.usersimage}></View>
                    <Text style = {styles.text}>User</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/user')}>
                <View style = {styles.container}>
                    <View style = {styles.usersimage}></View>
                    <Text style = {styles.text}>User</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/user')}>
                <View style = {styles.container}>
                    <View style = {styles.usersimage}></View>
                    <Text style = {styles.text}>User</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/user')}>
                <View style = {styles.container}>
                    <View style = {styles.usersimage}></View>
                    <Text style = {styles.text}>User</Text>
                </View>
            </TouchableOpacity>
        </ScrollView>

        {/* Genre Bar */}
        <ScrollView horizontal showsHorizontalScrollIndicator = {false} contentContainerStyle = {styles.Hscroll}>
            {genres.map((genre, index) => (
                <TouchableOpacity 
                    key={index} 
                    style={styles.button}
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
        <Text style = {styles.headers}>Top Artists</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator = {false} contentContainerStyle = {styles.Hscroll}>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/artist')}>
                <View style = {styles.container}>
                    <View style = {styles.artistimage}></View>
                    <Text style = {styles.text}>Artist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/artist')}>
                <View style = {styles.container}>
                    <View style = {styles.artistimage}></View>
                    <Text style = {styles.text}>Artist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/artist')}>
                <View style = {styles.container}>
                    <View style = {styles.artistimage}></View>
                    <Text style = {styles.text}>Artist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/artist')}>
                <View style = {styles.container}>
                    <View style = {styles.artistimage}></View>
                    <Text style = {styles.text}>Artist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/artist')}>
                <View style = {styles.container}>
                    <View style = {styles.artistimage}></View>
                    <Text style = {styles.text}>Artist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/artist')}>
                <View style = {styles.container}>
                    <View style = {styles.artistimage}></View>
                    <Text style = {styles.text}>Artist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/artist')}>
                <View style = {styles.container}>
                    <View style = {styles.artistimage}></View>
                    <Text style = {styles.text}>Artist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/artist')}>
                <View style = {styles.container}>
                    <View style = {styles.artistimage}></View>
                    <Text style = {styles.text}>Artist</Text>
                </View>
            </TouchableOpacity>
        </ScrollView>
        
        {/* Top Playlists */}
        <Text style = {styles.headers}>Top Playlists</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator = {false} contentContainerStyle = {styles.Hscroll}>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/playlist')}>
                <View style = {styles.container}>
                    <View style = {styles.playlistimage}></View>
                    <Text style = {styles.text}>Name of Playlist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/playlist')}>
                <View style = {styles.container}>
                    <View style = {styles.playlistimage}></View>
                    <Text style = {styles.text}>Name of Playlist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/playlist')}>
                <View style = {styles.container}>
                    <View style = {styles.playlistimage}></View>
                    <Text style = {styles.text}>Name of Playlist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/playlist')}>
                <View style = {styles.container}>
                    <View style = {styles.playlistimage}></View>
                    <Text style = {styles.text}>Name of Playlist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/playlist')}>
                <View style = {styles.container}>
                    <View style = {styles.playlistimage}></View>
                    <Text style = {styles.text}>Name of Playlist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/playlist')}>
                <View style = {styles.container}>
                    <View style = {styles.playlistimage}></View>
                    <Text style = {styles.text}>Name of Playlist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/playlist')}>
                <View style = {styles.container}>
                    <View style = {styles.playlistimage}></View>
                    <Text style = {styles.text}>Name of Playlist</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/playlist')}>
                <View style = {styles.container}>
                    <View style = {styles.playlistimage}></View>
                    <Text style = {styles.text}>Name of Playlist</Text>
                </View>
            </TouchableOpacity>
        </ScrollView>

        {/* Top Songs */}
        <Text style = {styles.headers}>Top Songs</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator = {false} contentContainerStyle = {styles.Hscroll}>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/song')}>
                <View style = {styles.container}>
                    <View style = {styles.songimage}></View>
                    <Text style = {styles.text}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/song')}>
                <View style = {styles.container}>
                    <View style = {styles.songimage}></View>
                    <Text style = {styles.text}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/song')}>
                <View style = {styles.container}>
                    <View style = {styles.songimage}></View>
                    <Text style = {styles.text}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/song')}>
                <View style = {styles.container}>
                    <View style = {styles.songimage}></View>
                    <Text style = {styles.text}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/song')}>
                <View style = {styles.container}>
                    <View style = {styles.songimage}></View>
                    <Text style = {styles.text}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/song')}>
                <View style = {styles.container}>
                    <View style = {styles.songimage}></View>
                    <Text style = {styles.text}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/song')}>
                <View style = {styles.container}>
                    <View style = {styles.songimage}></View>
                    <Text style = {styles.text}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/song')}>
                <View style = {styles.container}>
                    <View style = {styles.songimage}></View>
                    <Text style = {styles.text}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/song')}>
                <View style = {styles.container}>
                    <View style = {styles.songimage}></View>
                    <Text style = {styles.text}>Song</Text>
                </View>
            </TouchableOpacity>
            <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/song')}>
                <View style = {styles.container}>
                    <View style = {styles.songimage}></View>
                    <Text style = {styles.text}>Song</Text>
                </View>
            </TouchableOpacity>
        </ScrollView>

        {/* Top Albums */}
        <Text style = {styles.headers}>Top Albums</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator = {false} contentContainerStyle = {styles.Hscroll}>
            <View style = {styles.footer}>
                <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/album')}>
                    <View style = {styles.container}>
                        <View style = {styles.albumimage}></View>
                        <Text style = {styles.text}>Album</Text>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/album')}>
                    <View style = {styles.container}>
                        <View style = {styles.albumimage}></View>
                        <Text style = {styles.text}>Album</Text>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/album')}>
                    <View style = {styles.container}>
                        <View style = {styles.albumimage}></View>
                        <Text style = {styles.text}>Album</Text>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/album')}>
                    <View style = {styles.container}>
                        <View style = {styles.albumimage}></View>
                        <Text style = {styles.text}>Album</Text>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/album')}>
                    <View style = {styles.container}>
                        <View style = {styles.albumimage}></View>
                        <Text style = {styles.text}>Album</Text>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/album')}>
                    <View style = {styles.container}>
                        <View style = {styles.albumimage}></View>
                        <Text style = {styles.text}>Album</Text>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/album')}>
                    <View style = {styles.container}>
                        <View style = {styles.albumimage}></View>
                        <Text style = {styles.text}>Album</Text>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/album')}>
                    <View style = {styles.container}>
                        <View style = {styles.albumimage}></View>
                        <Text style = {styles.text}>Album</Text>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/album')}>
                    <View style = {styles.container}>
                        <View style = {styles.albumimage}></View>
                        <Text style = {styles.text}>Album</Text>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity style = {styles.button} onPress={() => router.push('/(discovermedia)/album')}>
                    <View style = {styles.container}>
                        <View style = {styles.albumimage}></View>
                        <Text style = {styles.text}>Album</Text>
                    </View>
                </TouchableOpacity>
            </View>
        </ScrollView>
    </ScrollView>
</LinearGradient>
        
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginHorizontal: 5,
        alignItems: 'center',
        marginTop: 50,
        marginBottom: 10,
    },

    headertext: {
        color: 'white',
        fontSize: 45,
        fontFamily: 'InstrumentSerif-Regular',
    },

    userandsearch: {
        flexDirection: 'row',
    },

    headers: {
        marginTop: 20,
        marginBottom: 10,
        marginLeft: 10,
        color: 'white',
        fontSize: 35,
        fontFamily: 'InstrumentSerif-Regular',
    },
    
    image: {
        width: 50,
        height: 50,
    },

    container: {
        alignItems: 'center',
    },

    Hscroll: {
        marginLeft: 5,
    },

    usersimage: {
        borderRadius: 100,
        backgroundColor: 'white',
        width: 100,
        height: 100,
        marginHorizontal: 5,
    },

    text: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 12,
        marginTop: 4,
        opacity: 0.7,
    },

    genre: {
        width: 75,
        height: 40,
        backgroundColor: '#9B65E2',
        borderRadius: 50,
        marginHorizontal: 5,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
    },

    genretext: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 12,
    },

    genreSelected: {
        backgroundColor: '#5D3A9B',
    },

    genretextSelected: {
        color: 'white',
        fontWeight: 'bold',
    },

    artistimage: {
        backgroundColor: 'white',
        borderRadius: 100,
        width: 125,
        height: 125,
        marginHorizontal: 5,
    },

    playlistimage: {
        width: 100,
        height: 100,
        backgroundColor: 'white',
        borderRadius: 15,
        marginHorizontal: 5,
    },

    songimage: {
        width: 75,
        height: 75,
        backgroundColor: 'white',
        borderRadius: 15,
        marginHorizontal: 5,
    },

    albumimage: {
        width: 120,
        height: 90,
        backgroundColor: 'white',
        borderRadius: 15,
        marginHorizontal: 5,
    },

    footer: {
        flexDirection: 'row',
        marginBottom: 20,
    },
});
