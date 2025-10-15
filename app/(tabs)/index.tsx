import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
    return (
        <View style={styles.container}>
            <Text style={[styles.title, styles.titleText]}>Home</Text>
            <Text style={styles.subtitle}>Main Feed</Text>
            <Text style={styles.description}>
                Your main music feed will appear here
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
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
    },
    subtitle: {
        marginBottom: 16,
        opacity: 0.7,
    },
    description: {
        textAlign: 'center',
        opacity: 0.6,
    },
});
