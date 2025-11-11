import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { Tabs, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, TouchableOpacity, View } from 'react-native';
import { IconSymbol } from '../../components/ui/icon-symbol.jsx';
import { Colors } from '../../constants/Colors.js';
import { useAuth } from '../../hooks/useAuth';

export default function TabLayout() {
    const { user, loading, initializing } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!initializing && !loading && !user) {
            // User is not authenticated, redirect to landing page
            router.replace('/(auth)/landing');
        }
    }, [user, loading, initializing, router]);

    // Show loading screen while checking auth state
    if (initializing || loading || !user) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={Colors.secondary} />
            </View>
        );
    }

    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: Colors.secondary,
                tabBarInactiveTintColor: 'rgba(255, 255, 255, 0.6)',
                tabBarLabelStyle: {
                fontWeight: '600',
                fontSize: 12,
                marginTop: 2,
                textShadowColor: 'rgba(0, 0, 0, 0.3)',
                textShadowOffset: { width: 0, height: 1 },
                textShadowRadius: 2,
                },
                tabBarStyle: {
                position: 'absolute',
                bottom: 20,
                left: 20,
                right: 20,
                height: 75,
                borderRadius: 40,
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                borderWidth: 0,
                borderColor: 'rgba(255, 255, 255, 0.2)',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.35,
                shadowRadius: 16,
                marginHorizontal: 15,
                elevation: 8,
                overflow: 'hidden',
                paddingBottom: Platform.OS === 'ios' ? 20 : 10,
                paddingTop: 10,
                },
                tabBarBackground: () =>
                Platform.OS === 'ios' ? (
                    <BlurView
                    intensity={90}
                    tint="dark"
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        borderRadius: 40,
                        overflow: 'hidden',
                    }}
                    />
                ) : (
                    <View
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(25, 25, 35, 0.85)',
                        borderRadius: 40,
                    }}
                    />
                ),
                tabBarButton: (props) => (
                    <TouchableOpacity {...props} activeOpacity={0.8}>
                        {props.children}
                    </TouchableOpacity>
                ),
                headerShown: false,
            }}
            >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color }) => (
                        <IconSymbol
                            size={30}
                            name="house.fill"
                            color={color}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="discover"
                options={{
                    title: 'Discover',
                    tabBarIcon: ({ color }) => (
                        <Ionicons name="search" size={30} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="chat"
                options={{
                    title: 'Chat',
                    tabBarIcon: ({ color }) => (
                        <Ionicons name="chatbubbles-outline" size={30} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ color }) => (
                        <IconSymbol
                            size={30}
                            name="person.fill"
                            color={color}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="profile2"
                options={{
                    title: 'Profile2',
                    tabBarIcon: ({ color }) => (
                        <IconSymbol
                            size={30}
                            name="person.fill"
                            color={color}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}
