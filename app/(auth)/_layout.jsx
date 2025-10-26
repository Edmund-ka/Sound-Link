import { Stack, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';

export default function AuthLayout() {
    const { user, loading, initializing } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!initializing && !loading && user) {
            // User is authenticated, redirect to main app
            router.replace('/(tabs)');
        }
    }, [user, loading, initializing, router]);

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
        </Stack>
    );
}