import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';

export default function AuthLayout() {
    const { user, loading, initializing } = useAuth();
    const router = useRouter();
    const segments = useSegments();

    useEffect(() => {
        if (!initializing && !loading && user) {
            // Check if user is on music-linking page or signup page
            const isOnMusicLinking = segments.includes('music-linking');
            const isOnSignup = segments.includes('signup');
            
            // Only redirect if user is not on music-linking or signup pages
            if (!isOnMusicLinking && !isOnSignup) {
                // User is authenticated and not on music-linking or signup page, redirect to main app
                router.replace('/(tabs)');
            }
        }
    }, [user, loading, initializing, router, segments]);

    if (initializing || loading) {
        return null; // Loading screen
    }

    return (
        <Stack>
            <Stack.Screen
                name="landing"
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="auth-choice"
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="signup"
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="login"
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="music-linking"
                options={{ headerShown: false }}
            />
        </Stack>
    );
}