import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import React from 'react';
import { StyleSheet } from 'react-native';

export default function ChatScreen() {
    return (
        <ThemedView style={styles.container}>
            <ThemedText
                type="title"
                style={styles.title}
            >
                 Chat
            </ThemedText>
            <ThemedText style={styles.subtitle}>
                Messages & Group Chat
            </ThemedText>
            <ThemedText style={styles.description}>
                Message friends or chat in music groups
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
