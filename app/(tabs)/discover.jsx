import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/Colors.js';
import { StyleSheet, Text, View, Image, ScrollView } from 'react-native';

export default function DiscoverScreen() {
    return (
<LinearGradient
        colors={Colors.gradient.primary}
        style={styles.container}>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>

            <View style = {styles.header}>
                <Image source = {require("../../assets/images/discover/profileicon-removebg-preview.png")} 
                style = {styles.image}/>
                <Text style = {styles.headertext}>
                    Discover
                </Text>
                <Image source = {require("../../assets/images/discover/searchicon.png")}
                style = {styles.image}/>
            </View>

            <Text style = {styles.headers}>
                    Link Up
            </Text>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator = {false}
                contentContainerStyle = {styles.users}>
                    <View style = {styles.people}>
                        <View style = {styles.usersimage}></View>
                        <Text style = {styles.userstext}>
                            User
                        </Text>
                    </View>
                    <View style = {styles.people}>
                        <View style = {styles.usersimage}></View>
                        <Text style = {styles.userstext}>
                            User
                        </Text>
                    </View>
                    <View style = {styles.people}>
                        <View style = {styles.usersimage}></View>
                        <Text style = {styles.userstext}>
                            User
                        </Text>
                    </View>
                    <View style = {styles.people}>
                        <View style = {styles.usersimage}></View>
                        <Text style = {styles.userstext}>
                            User
                        </Text>
                    </View>
                    <View style = {styles.people}>
                        <View style = {styles.usersimage}></View>
                        <Text style = {styles.userstext}>
                            User
                        </Text>
                    </View>
                    <View style = {styles.people}>
                        <View style = {styles.usersimage}></View>
                        <Text style = {styles.userstext}>
                            User
                        </Text>
                    </View>
                    <View style = {styles.people}>
                        <View style = {styles.usersimage}></View>
                        <Text style = {styles.userstext}>
                            User
                        </Text>
                    </View>
                    <View style = {styles.people}>
                        <View style = {styles.usersimage}></View>
                        <Text style = {styles.userstext}>
                            User
                        </Text>
                    </View>  
            </ScrollView>
            
            <Text style = {styles.headers}>
                    Top Playlists
            </Text>
            
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.playlists}
            > 
            <View style = {styles.playlist}>
                <View style = {styles.playlistplaceholder}>
                </View>
                <Text style = {styles.playlisttext}>
                    Name of Playlist
                </Text>
            </View>
            <View style = {styles.playlist}>
                <View style = {styles.playlistplaceholder}>
                </View>
                <Text style = {styles.playlisttext}>
                    Name of Playlist
                </Text>
            </View>
            <View style = {styles.playlist}>
                <View style = {styles.playlistplaceholder}>
                </View>
                <Text style = {styles.playlisttext}>
                    Name of Playlist
                </Text>
            </View>
            <View style = {styles.playlist}>
                <View style = {styles.playlistplaceholder}>
                </View>
                <Text style = {styles.playlisttext}>
                    Name of Playlist
                </Text>
            </View>
            <View style = {styles.playlist}>
                <View style = {styles.playlistplaceholder}>
                </View>
                <Text style = {styles.playlisttext}>
                    Name of Playlist
                </Text>
            </View>
            <View style = {styles.playlist}>
                <View style = {styles.playlistplaceholder}>
                </View>
                <Text style = {styles.playlisttext}>
                    Name of Playlist
                </Text>
            </View>
            <View style = {styles.playlist}>
                <View style = {styles.playlistplaceholder}>
                </View>
                <Text style = {styles.playlisttext}>
                    Name of Playlist
                </Text>
            </View>
            <View style = {styles.playlist}>
                <View style = {styles.playlistplaceholder}>
                </View>
                <Text style = {styles.playlisttext}>
                    Name of Playlist
                </Text>
            </View>
            </ScrollView>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator = {false}
                contentContainerStyle = {styles.genres}
                >
                <View style = {styles.genrePill}>
                    <Text style = {styles.genreText}>Genre</Text>
                </View>
                <View style = {styles.genrePill}>
                    <Text style = {styles.genreText}>Genre</Text>
                </View>
                <View style = {styles.genrePill}>
                    <Text style = {styles.genreText}>Genre</Text>
                </View>

                <View style = {styles.genrePill}>
                    <Text style = {styles.genreText}>Genre</Text>
                </View>
                <View style = {styles.genrePill}>
                    <Text style = {styles.genreText}>Genre</Text>
                </View>

                <View style = {styles.genrePill}>
                    <Text style = {styles.genreText}>Genre</Text>
                </View>
                <View style = {styles.genrePill}>
                    <Text style = {styles.genreText}>Genre</Text>
                </View>

                <View style = {styles.genrePill}>
                    <Text style = {styles.genreText}>Genre</Text>
                </View>
                <View style = {styles.genrePill}>
                    <Text style = {styles.genreText}>Genre</Text>
                </View>

                <View style = {styles.genrePill}>
                    <Text style = {styles.genreText}>Genre</Text>
                </View>
            </ScrollView>

            <Text style = {styles.headers}>
                    Today's Hits
            </Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} 
            contentContainerStyle = {styles.hits}>
            <View>
                <View style={{ flexDirection: 'row' }}>
                <View style={styles.songcontainer}>
                    <View style={styles.song} />
                    <Text style={styles.songtext}>Song</Text>
                </View>
                <View style={styles.albumcontainer}>
                    <View style={styles.album} />
                    <Text style={styles.albumtext}>Album</Text>
                </View>
                <View style={styles.songcontainer}>
                    <View style={styles.song} />
                    <Text style={styles.songtext}>Song</Text>
                </View>
                <View style={styles.albumcontainer}>
                    <View style={styles.album} />
                    <Text style={styles.albumtext}>Album</Text>
                </View>
                <View style={styles.songcontainer}>
                    <View style={styles.song} />
                    <Text style={styles.songtext}>Song</Text>
                </View>
                <View style={styles.albumcontainer}>
                    <View style={styles.album} />
                    <Text style={styles.albumtext}>Album</Text>
                </View>
                <View style={styles.songcontainer}>
                    <View style={styles.song} />
                    <Text style={styles.songtext}>Song</Text>
                </View>
                <View style={styles.albumcontainer}>
                    <View style={styles.album} />
                    <Text style={styles.albumtext}>Album</Text>
                </View>
                <View style={styles.songcontainer}>
                    <View style={styles.song} />
                    <Text style={styles.songtext}>Song</Text>
                </View>
                <View style={styles.albumcontainer}>
                    <View style={styles.album} />
                    <Text style={styles.albumtext}>Album</Text>
                    
                </View>
                </View>

                <View style={{ flexDirection: 'row', marginTop: 8 }}>
                <View style={styles.albumcontainer}>
                    <View style={styles.album} />
                    <Text style={styles.albumtext}>Album</Text>
                </View>
                <View style={styles.songcontainer}>
                    <View style={styles.song} />
                    <Text style={styles.songtext}>Song</Text>
                </View>
                <View style={styles.albumcontainer}>
                    <View style={styles.album} />
                    <Text style={styles.albumtext}>Album</Text>
                </View>
                <View style={styles.songcontainer}>
                    <View style={styles.song} />
                    <Text style={styles.songtext}>Song</Text>
                </View>
                <View style={styles.albumcontainer}>
                    <View style={styles.album} />
                    <Text style={styles.albumtext}>Album</Text>
                </View>
                <View style={styles.songcontainer}>
                    <View style={styles.song} />
                    <Text style={styles.songtext}>Song</Text>
                </View>
                <View style={styles.albumcontainer}>
                    <View style={styles.album} />
                    <Text style={styles.albumtext}>Album</Text>
                </View>
                <View style={styles.songcontainer}>
                    <View style={styles.song} />
                    <Text style={styles.songtext}>Song</Text>
                </View>
                <View style={styles.albumcontainer}>
                    <View style={styles.album} />
                    <Text style={styles.albumtext}>Album</Text>
                </View>
                <View style={styles.songcontainer}>
                    <View style={styles.song} />
                    <Text style={styles.songtext}>Song</Text>
                </View>
                </View>
            </View>
            </ScrollView>

            <Text style = {styles.headers}>
                    Top Artists
            </Text>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator = {false}
                contentContainerStyle = {styles.artists}>
                    <View style = {styles.artistcontainer}>
                        <View style = {styles.artistpicture}></View>
                        <Text style = {styles.artisttext}>
                            Artist
                        </Text>
                    </View>
                    <View style = {styles.artistcontainer}>
                        <View style = {styles.artistpicture}></View>
                        <Text style = {styles.artisttext}>
                            Artist
                        </Text>
                    </View>
                    <View style = {styles.artistcontainer}>
                        <View style = {styles.artistpicture}></View>
                        <Text style = {styles.artisttext}>
                            Artist
                        </Text>
                    </View>
                    <View style = {styles.artistcontainer}>
                        <View style = {styles.artistpicture}></View>
                        <Text style = {styles.artisttext}>
                            Artist
                        </Text>
                    </View>
                    <View style = {styles.artistcontainer}>
                        <View style = {styles.artistpicture}></View>
                        <Text style = {styles.artisttext}>
                            Artist
                        </Text>
                    </View>
                    <View style = {styles.artistcontainer}>
                        <View style = {styles.artistpicture}></View>
                        <Text style = {styles.artisttext}>
                            Artist
                        </Text>
                    </View>
                    <View style = {styles.artistcontainer}>
                        <View style = {styles.artistpicture}></View>
                        <Text style = {styles.artisttext}>
                            Artist
                        </Text>
                    </View>
                    <View style = {styles.artistcontainer}>
                        <View style = {styles.artistpicture}></View>
                        <Text style = {styles.artisttext}>
                            Artist
                        </Text>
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
        justifyContent: 'space-around',
        alignItems: 'center',
        marginTop: 40,
    },
    
    image: {
        width: 50,
        height: 50,
    },

    headertext: {
        color: 'white',
        fontSize: 45,
        fontFamily: 'InstrumentSerif-Regular',
    },

    users: {
        alignItems: 'center',
    },

    people: {
        alignItems: 'center',
    },

    usersimage: {
        borderRadius: 100,
        backgroundColor: 'white',
        width: 100,
        height: 100,
        marginHorizontal: 5,
    },

    userstext: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 12,
    },

    playlists: {
        flexDirection: 'row',
        marginLeft: 5,
        marginBottom: 20,
    },

    headers: {
        marginTop: 20,
        marginBottom: 10,
        marginLeft: 10,
        color: 'white',
        fontSize: 35,
        fontFamily: 'InstrumentSerif-Regular',
    },

    playlist: {
        alignItems: 'center',
    },

    playlistplaceholder: {
        width: 100,
        height: 130,
        backgroundColor: 'white',
        borderRadius: 15,
        marginHorizontal: 5,
    },

    playlisttext: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 12,
        marginTop: 8,
    },

    genres: {
        flexDirection: 'row',
        marginLeft: 5,
    },

    genrePill: {
        width: 75,
        height: 40,
        backgroundColor: '#9B65E2',
        borderRadius: 50,
        marginHorizontal: 3,
        justifyContent: 'center',
        alignItems: 'center',
    },

    genreText: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 12,
    },

    hits: {
        marginLeft: 5,
    },

    songcontainer: {
        alignItems: 'center',
    },

    albumcontainer: {
        alignItems: 'center',
    },

    song: {
        width: 75,
        height: 75,
        backgroundColor: 'white',
        borderRadius: 15,
        marginHorizontal: 5,
    },

    album: {
        width: 100,
        height: 75,
        backgroundColor: 'white',
        borderRadius: 15,
        marginHorizontal: 5,
    },

    songtext: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 12,
        marginTop: 8,
    },

    albumtext: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 12,
        marginTop: 8,
    },

    artistcontainer: {
        alignItems: 'center',
        marginBottom: 30,
        marginLeft: 5,
    },

    artistpicture: {
        backgroundColor: 'white',
        borderRadius: 100,
        width: 125,
        height: 125,
        marginHorizontal: 5,
    },

    artisttext: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 12,
        marginTop: 8,
    },
});
