import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useLayoutEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors.js';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import { ListFormat } from 'typescript';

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

    return (
        <LinearGradient colors={Colors.gradient.primary} style={[styles.screencontainer, { paddingTop: insets.top + 8 }]}>
            <TouchableOpacity 
                style={styles.backButton}
                onPress={handleBack}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
                <Ionicons name="arrow-back" size={28} color="white" />
            </TouchableOpacity>

            {/* Artist Image and Name */}
            <View style = {styles.container}>
                <View style = {styles.artistimage}></View>
                <Text style = {styles.artisttext}>Artist</Text>
            </View>
            
            {/* Top 5 Songs */}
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
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    screencontainer: {
        flex: 1,
    },
    backButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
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

    number: {
        color: 'white',
        fontFamily: 'InstrumentSerif-Regular',
        fontSize: 28,
    },

    songImage: {
        backgroundColor: 'white',
        width: 60,
        height: 60,
        borderRadius: 10,
    },

    listContainer: {
        marginTop: 30,
        gap: 16,
    },

    list: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },

    songContainer: {
        flexDirection: 'row',
        gap: 10,
        alignItems: 'center',
    }
});