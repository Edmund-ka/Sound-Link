import { Tabs, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, TouchableOpacity, View } from 'react-native';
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
                tabBarInactiveTintColor: 'rgba(255, 255, 255, 0.8)',
                tabBarLabelStyle: {
                    fontWeight: 'bold',
                    fontSize: 12,
                },
                tabBarStyle: {
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    elevation: 0,
                    shadowOpacity: 0,
                    height: 80,
                    paddingBottom: 20,
                    paddingTop: 10,
                    borderTopColor: 'rgba(255, 255, 255, 0.2)',
                    borderTopWidth: 1,
                },
                tabBarButton: (props) => (
                    <TouchableOpacity {...props} activeOpacity={0.7} />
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
                        <IconSymbol
                            size={30}
                            name="magnifyingglass"
                            color={color}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="chat"
                options={{
                    title: 'Chat',
                    tabBarIcon: ({ color }) => (
                        <IconSymbol
                            size={30}
                            name="message.fill"
                            color={color}
                        />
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
        </Tabs>
    );
}
