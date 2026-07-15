// Layout for detail screens opened from Discover (artist, playlist, user, etc.)
// Stack = screens stacked on top of each other (like opening a page over the feed)

import { Stack } from 'expo-router';
import React from 'react';

export default function DiscoverMediaLayout() {
    return (
        <Stack 
            screenOptions={{ 
                header: () => null, // hide the default header
                headerShown: false, 
                presentation: 'transparentModal', // opens over the current screen
                headerTransparent: true,
                contentStyle: { backgroundColor: 'transparent' }
            }}
        >
            {/* Each Stack.Screen maps to a file in this folder */}
            <Stack.Screen 
                name="artist" 
                options={{ 
                    header: () => null,
                    headerShown: false,
                    headerTransparent: true,
                    presentation: 'transparentModal',
                    contentStyle: { backgroundColor: 'transparent' },
                    animation: 'none'
                }} 
            />
            <Stack.Screen 
                name="user" 
                options={{ 
                    header: () => null,
                    headerShown: false,
                    headerTransparent: true,
                    presentation: 'transparentModal',
                    contentStyle: { backgroundColor: 'transparent' },
                    animation: 'none'
                }} 
            />
            <Stack.Screen 
                name="playlist" 
                options={{ 
                    header: () => null,
                    headerShown: false,
                    headerTransparent: true,
                    presentation: 'transparentModal',
                    contentStyle: { backgroundColor: 'transparent' },
                    animation: 'none'
                }} 
            />
            <Stack.Screen 
                name="song" 
                options={{ 
                    header: () => null,
                    headerShown: false,
                    headerTransparent: true,
                    presentation: 'transparentModal',
                    contentStyle: { backgroundColor: 'transparent' },
                    animation: 'none'
                }} 
            />
            <Stack.Screen 
                name="album" 
                options={{ 
                    header: () => null,
                    headerShown: false,
                    headerTransparent: true,
                    presentation: 'transparentModal',
                    contentStyle: { backgroundColor: 'transparent' },
                    animation: 'none'
                }} 
            />
        </Stack>
    );
}
