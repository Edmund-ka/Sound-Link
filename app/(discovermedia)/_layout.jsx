import { Stack } from 'expo-router';
import React from 'react';

export default function DiscoverMediaLayout() {
    return (
        <Stack 
            screenOptions={{ 
                header: () => null,
                headerShown: false, 
                presentation: 'transparentModal',
                headerTransparent: true,
                contentStyle: { backgroundColor: 'transparent' }
            }}
        >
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


