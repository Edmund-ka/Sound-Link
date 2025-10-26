import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/Colors.js';
import { useAuth } from '../../hooks/useAuth';

export default function ProfileScreen() {
    const { user, signOut } = useAuth();

    const handleSignOut = async () => {
        try {
            await signOut();
        } catch (error) {
            Alert.alert('Error', 'Failed to sign out');
        }
    };

    return (
        <LinearGradient colors={Colors.gradient.primary} style={styles.container}>
            <View style={styles.content}>
                <Text style={[styles.title, styles.titleText]}>Profile</Text>
                <Text style={styles.subtitle}>User Info</Text>
                <Text style={styles.description}>
                    Edit your info, see linked accounts, and log out
                </Text>
                
                {user && (
                    <View style={styles.userInfo}>
                        <Text style={styles.userEmail}>{user.email}</Text>
                        <Text style={styles.userId}>UID: {user.uid}</Text>
                    </View>
                )}
                
                <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
                    <Text style={styles.signOutText}>Sign Out</Text>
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
        marginBottom: 30,
    },
    userInfo: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        padding: 20,
        borderRadius: 10,
        marginBottom: 30,
        alignItems: 'center',
    },
    userEmail: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    userId: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: 12,
    },
    signOutButton: {
        backgroundColor: 'rgba(255, 0, 0, 0.2)',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 0, 0, 0.5)',
    },
    signOutText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
