import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/Colors.js';
import { StyleSheet, Text, View, Image, ScrollView } from 'react-native';

export default function DiscoverScreen() {
    return (
<LinearGradient colors={Colors.gradient.primary} style={styles.container}>
    <ScrollView showsVerticalScrollIndicator={false}>

        {/* Discover, Search, and Profile */}
        <View style = {styles.header}>
            <Text style = {styles.headertext}>Discover</Text>
            <View style = {styles.userandsearch}>
                <Image source = {require("../../assets/images/discover/searchicon.png")} style = {styles.image}/>
                <Image source = {require("../../assets/images/discover/profileicon-removebg-preview.png")} style = {styles.image}/>
            </View>
        </View>

        {/* Add Random Users */}
        <Text style = {styles.headers}>Link Up</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator = {false} contentContainerStyle = {styles.Hscroll}>
            <View style = {styles.container}>
                <View style = {styles.usersimage}></View>
                <Text style = {styles.text}>User</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.usersimage}></View>
                <Text style = {styles.text}>User</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.usersimage}></View>
                <Text style = {styles.text}>User</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.usersimage}></View>
                <Text style = {styles.text}>User</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.usersimage}></View>
                <Text style = {styles.text}>User</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.usersimage}></View>
                <Text style = {styles.text}>User</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.usersimage}></View>
                <Text style = {styles.text}>User</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.usersimage}></View>
                <Text style = {styles.text}>User</Text>
            </View>
        </ScrollView>

        {/* Genre Bar */}
        <ScrollView horizontal showsHorizontalScrollIndicator = {false} contentContainerStyle = {styles.Hscroll}>
            <View style = {styles.genre}>
                <Text style = {styles.genretext}>Genre</Text>
            </View>
            <View style = {styles.genre}>
                <Text style = {styles.genretext}>Genre</Text>
            </View>
            <View style = {styles.genre}>
                <Text style = {styles.genretext}>Genre</Text>
            </View>
            <View style = {styles.genre}>
                <Text style = {styles.genretext}>Genre</Text>
            </View>
            <View style = {styles.genre}>
                <Text style = {styles.genretext}>Genre</Text>
            </View>
            <View style = {styles.genre}>
                <Text style = {styles.genretext}>Genre</Text>
            </View>
            <View style = {styles.genre}>
                <Text style = {styles.genretext}>Genre</Text>
            </View>
            <View style = {styles.genre}>
                <Text style = {styles.genretext}>Genre</Text>
            </View>
            <View style = {styles.genre}>
                <Text style = {styles.genretext}>Genre</Text>
            </View>
            <View style = {styles.genre}>
                <Text style = {styles.genretext}>Genre</Text>
            </View>
            <View style = {styles.genre}>
                <Text style = {styles.genretext}>Genre</Text>
            </View>
            <View style = {styles.genre}>
                <Text style = {styles.genretext}>Genre</Text>
            </View>
        </ScrollView>

        {/* Top Artists */}
        <Text style = {styles.headers}>Top Artists</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator = {false} contentContainerStyle = {styles.Hscroll}>
            <View style = {styles.container}>
                <View style = {styles.artistimage}></View>
                <Text style = {styles.text}>Artist</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.artistimage}></View>
                <Text style = {styles.text}>Artist</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.artistimage}></View>
                <Text style = {styles.text}>Artist</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.artistimage}></View>
                <Text style = {styles.text}>Artist</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.artistimage}></View>
                <Text style = {styles.text}>Artist</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.artistimage}></View>
                <Text style = {styles.text}>Artist</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.artistimage}></View>
                <Text style = {styles.text}>Artist</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.artistimage}></View>
                <Text style = {styles.text}>Artist</Text>
            </View>
        </ScrollView>
        
        {/* Top Playlists */}
        <Text style = {styles.headers}>Top Playlists</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator = {false} contentContainerStyle = {styles.Hscroll}>
            <View style = {styles.container}>
                <View style = {styles.playlistimage}></View>
                <Text style = {styles.text}>Name of Playlist</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.playlistimage}></View>
                <Text style = {styles.text}>Name of Playlist</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.playlistimage}></View>
                <Text style = {styles.text}>Name of Playlist</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.playlistimage}></View>
                <Text style = {styles.text}>Name of Playlist</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.playlistimage}></View>
                <Text style = {styles.text}>Name of Playlist</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.playlistimage}></View>
                <Text style = {styles.text}>Name of Playlist</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.playlistimage}></View>
                <Text style = {styles.text}>Name of Playlist</Text>
            </View>
            <View style = {styles.container}>
                <View style = {styles.playlistimage}></View>
                <Text style = {styles.text}>Name of Playlist</Text>
            </View>
        </ScrollView>

        {/* Top Songs */}
        <Text style = {styles.headers}>Top Songs</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator = {false} contentContainerStyle = {styles.Hscroll}>
                <View style = {styles.container}>
                    <View style = {styles.songimage}></View>
                    <Text style = {styles.text}>Song</Text>
                </View>
                <View style={styles.container}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.text}>Song</Text>
                </View>
                <View style={styles.container}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.text}>Song</Text>
                </View>
                <View style={styles.container}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.text}>Song</Text>
                </View>
                <View style={styles.container}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.text}>Song</Text>
                </View>
                <View style={styles.container}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.text}>Song</Text>
                </View>
                <View style={styles.container}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.text}>Song</Text>
                </View>
                <View style={styles.container}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.text}>Song</Text>
                </View>
                <View style={styles.container}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.text}>Song</Text>
                </View>
                <View style={styles.container}>
                    <View style={styles.songimage}></View>
                    <Text style={styles.text}>Song</Text>
                </View>
        </ScrollView>

        {/* Top Albums */}
        <Text style = {styles.headers}>Top Albums</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator = {false} contentContainerStyle = {styles.Hscroll}>
            <ScrollView horizontal showsHorizontalScrollIndicator = {false} contentContainerStyle = {styles.Hscroll}>
            <View style = {styles.footer}>
                <View style = {styles.container}>
                    <View style = {styles.albumimage}></View>
                    <Text style = {styles.text}>Album</Text>
                </View>
                <View style={styles.container}>
                    <View style={styles.albumimage}></View>
                    <Text style={styles.text}>Album</Text>
                </View>
                <View style = {styles.container}>
                    <View style = {styles.albumimage}></View>
                    <Text style = {styles.text}>Album</Text>
                </View>
                <View style={styles.container}>
                    <View style={styles.albumimage}></View>
                    <Text style={styles.text}>Album</Text>
                </View>
                <View style = {styles.container}>
                    <View style = {styles.albumimage}></View>
                    <Text style = {styles.text}>Album</Text>
                </View>
                <View style={styles.container}>
                    <View style={styles.albumimage}></View>
                    <Text style={styles.text}>Album</Text>
                </View>
                <View style = {styles.container}>
                    <View style = {styles.albumimage}></View>
                    <Text style = {styles.text}>Album</Text>
                </View>
                <View style={styles.container}>
                    <View style={styles.albumimage}></View>
                    <Text style={styles.text}>Album</Text>
                </View>
                <View style = {styles.container}>
                    <View style = {styles.albumimage}></View>
                    <Text style = {styles.text}>Album</Text>
                </View>
                <View style={styles.container}>
                    <View style={styles.albumimage}></View>
                    <Text style={styles.text}>Album</Text>
                </View>
            </View>
        </ScrollView>
        </ScrollView>
    </ScrollView>
</LinearGradient>
        
    );
}

const styles = StyleSheet.create({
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
        width: 90,
        height: 120,
        backgroundColor: 'white',
        borderRadius: 15,
        marginHorizontal: 5,
    },

    footer: {
        flexDirection: 'row',
        marginBottom: 100,
    },
});
