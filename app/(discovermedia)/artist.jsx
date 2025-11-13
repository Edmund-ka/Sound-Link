import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useLayoutEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors.js';

export default function ArtistOverlay() {
    const router = useRouter();
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();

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
                {/* Artist Image and Name */}
                <View style = {styles.container}>
                    <View style = {styles.artistimage}></View>
                    <Text style = {styles.artisttext}>Artist</Text>
                </View>
                
                {/* Top Songs */}
                <View style = {styles.songsSection}>
                    <Text style = {styles.sectionTitle}>Top Songs</Text>
                    <View style = {styles.listContainer}>
                        <View style = {styles.list}>
                            <Text style = {styles.number}>1</Text>
                                <View style = {styles.songContainer}>
                                    <View style = {styles.songImage}></View>
                                    <Text style = {styles.text}>Song</Text>
                                </View>
                        </View>
                        <View style = {styles.list}>
                            <Text style = {styles.number}>2</Text>
                                <View style = {styles.songContainer}>
                                    <View style = {styles.songImage}></View>
                                    <Text style = {styles.text}>Song</Text>
                                </View>
                        </View>
                        <View style = {styles.list}>
                            <Text style = {styles.number}>3</Text>
                                <View style = {styles.songContainer}>
                                    <View style = {styles.songImage}></View>
                                    <Text style = {styles.text}>Song</Text>
                                </View>
                        </View>
                        <View style = {styles.list}>
                            <Text style = {styles.number}>4</Text>
                                <View style = {styles.songContainer}>
                                    <View style = {styles.songImage}></View>
                                    <Text style = {styles.text}>Song</Text>
                                </View>
                        </View>
                        <View style = {styles.list}>
                            <Text style = {styles.number}>5</Text>
                                <View style = {styles.songContainer}>
                                    <View style = {styles.songImage}></View>
                                    <Text style = {styles.text}>Song</Text>
                                </View>
                        </View>
                    </View>
                </View>

                {/* Top Albums */}
                <View style = {styles.albumSection}>
                    <Text style = {styles.sectionTitle}>Top Albums</Text>
                    <ScrollView 
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.albumScrollContent}
                    >
                        <View style = {styles.albumCard}>
                            <View style = {styles.albumCardImage}></View>
                            <Text style = {styles.albumCardText}>Album</Text>
                        </View>
                        <View style = {styles.albumCard}>
                            <View style = {styles.albumCardImage}></View>
                            <Text style = {styles.albumCardText}>Album</Text>
                        </View>
                        <View style = {styles.albumCard}>
                            <View style = {styles.albumCardImage}></View>
                            <Text style = {styles.albumCardText}>Album</Text>
                        </View>
                        <View style = {styles.albumCard}>
                            <View style = {styles.albumCardImage}></View>
                            <Text style = {styles.albumCardText}>Album</Text>
                        </View>
                        <View style = {styles.albumCard}>
                            <View style = {styles.albumCardImage}></View>
                            <Text style = {styles.albumCardText}>Album</Text>
                        </View>
                    </ScrollView>
                </View>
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

    artistimage: {
        borderRadius: 100,
        backgroundColor: 'white',
        width: 200,
        height: 200,
        marginTop: 30,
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

    text: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 20,
        opacity: 0.7,
    },

    songImage: {
        backgroundColor: 'white',
        width: 60,
        height: 60,
        borderRadius: 10,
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
        backgroundColor: 'white',
        width: 110,
        height: 110,
        borderRadius: 14,
    },

    albumCardText: {
        color: 'white',
        fontFamily: 'Inter-VariableFont',
        fontSize: 16,
        opacity: 0.75,
        marginTop: 10,
        textAlign: 'center',
        width: 110,
    }
});