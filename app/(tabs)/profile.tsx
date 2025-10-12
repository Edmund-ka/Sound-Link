import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import React from 'react';
import { StyleSheet } from 'react-native';

export default function ProfileScreen() {
    return (
        <ThemedView style={styles.container}>
            <ThemedText
                type="title"
                style={styles.title}
            >
                 Profile
            </ThemedText>
            <ThemedText style={styles.subtitle}>User Info</ThemedText>
            <ThemedText style={styles.description}>
                Edit your info, see linked accounts, and log out
            </ThemedText>
        </ThemedView>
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
    subtitle: {
        marginBottom: 16,
        opacity: 0.7,
    },
    description: {
        textAlign: 'center',
        opacity: 0.6,
    },
});
