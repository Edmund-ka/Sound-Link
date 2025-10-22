import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function DiscoverScreen() {
    return (
        <View style={styles.container}>
            <Text style={[styles.title, styles.titleText]}>Discover</Text>
            <Text style={styles.subtitle}>Find Friends / Groups</Text>
            <Text style={styles.description}>
                Find new friends or join groups based on music taste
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
        color: 'white',
    },
    subtitle: {
        marginBottom: 16,
        opacity: 0.7,
        color: 'white',
    },
    description: {
        textAlign: 'center',
        opacity: 0.6,
        color: 'white',
    },
});
