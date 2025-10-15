import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
    Heading
} from '../../components/ui/Text.jsx';
import { Colors } from '../../constants/Colors.js';

export default function LandingScreen() {
    return (
        <LinearGradient
            colors={Colors.gradient.primary}
            style={styles.container}
        >
            <Image 
                source={require("../../assets/images/landing/landing.png")}
                style={{width: 300, height: 300}}
            />
       
            <Heading italic style={styles.header}>SOUND LINK</Heading>

            <View>
                <Text>
                    enjoy your music with friends and loved-ones  
                </Text>

                <Text>
                    Listen to your favorite music playlist  and connect to people around the world
                </Text>
            </View>

            <View>
                <View>
                    <TouchableOpacity>
                        <Text>Create Account</Text>
                    </TouchableOpacity>

                    <TouchableOpacity>
                        <Text>Create Account</Text>
                    </TouchableOpacity>
                </View>

                <View>
                    <Text>
                        Terms and conditions apply
                    </Text>
                </View>
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    header:{
        color: "white"
    }
});