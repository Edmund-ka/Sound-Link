import { Tabs } from 'expo-router';
import React from 'react';
import { IconSymbol } from '../../components/ui/icon-symbol.jsx';
import { Colors } from '../../constants/Colors.js';

export default function TabLayout() {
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
                    borderTopWidth: 0,
                    elevation: 0,
                    shadowOpacity: 0,
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    backdropFilter: 'blur(20px)',
                    borderTopColor: 'rgba(255, 255, 255, 0.2)',
                    borderTopWidth: 1,
                },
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
