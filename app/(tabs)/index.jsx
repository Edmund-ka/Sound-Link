import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/Colors.js';

export default function HomeScreen() {
    return (
        <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
            <View style={styles.content}>
                <Text style={[styles.title, styles.titleText]}>Home</Text>
                <Text style={styles.subtitle}>Main Feed</Text>
                <Text style={styles.description}>
                    Your main music feed will appear here
                </Text>
                <TouchableOpacity style={styles.button}>
                    <Text style={styles.buttonText}>Login</Text>
                    
                </TouchableOpacity>

                <TouchableOpacity style={styles.button}>
                    <Link 
                    href= "/(auth)/landing"
                    style={styles.buttonText}>
                    Landing Page
                    </Link>      
                </TouchableOpacity>
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    title: {
        marginBottom: 8,
    },
    titleText: {
        fontSize: 32,
        fontWeight: 'bold',
        lineHeight: 32,
        color: "white",
    },
    subtitle: {
        marginBottom: 16,
        opacity: 0.7,
        color: "white",

    },
    description: {
        textAlign: 'center',
        opacity: 0.6,
        color: "white",
    },
    button:{
        color: "white",
        backgroundColor: "#9B65E2",
        marginTop: 20,
        paddingVertical: 20,
        paddingHorizontal: 50,
        borderRadius: 30,

    },
    buttonText: {
        color: "white"
    }
});
