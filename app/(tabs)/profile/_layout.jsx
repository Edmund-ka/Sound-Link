import { Stack } from 'expo-router';

export default function ProfileLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
            }}
        >
            <Stack.Screen 
                name="index" 
                options={{
                    headerShown: false,
                }}
            />
            <Stack.Screen 
                name="[id]" 
                options={{
                    headerShown: false,
                    presentation: 'card',
                }}
            />
            <Stack.Screen 
                name="notifications" 
                options={{
                    headerShown: false,
                    presentation: 'card',
                }}
            />
            <Stack.Screen 
                name="notification/[id]" 
                options={{
                    headerShown: false,
                    presentation: 'card',
                }}
            />
        </Stack>
    );
}

