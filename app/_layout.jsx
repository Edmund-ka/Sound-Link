import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider,
} from '@react-navigation/native';
import * as Font from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import { useColorScheme } from '../hooks/use-color-scheme.jsx';
import { AuthProvider } from '../hooks/useAuth';

export const unstable_settings = {
    anchor: '(auth)/landing',
};

export default function RootLayout() {
    const colorScheme = useColorScheme();
    const [fontsLoaded, setFontsLoaded] = useState(false);

    useEffect(() => {
        async function loadFonts() {
            try {
                await Font.loadAsync({
                    'InstrumentSerif-Regular': require('../assets/fonts/InstrumentSerif-Regular.ttf'),
                    'InstrumentSerif-Italic': require('../assets/fonts/InstrumentSerif-Italic.ttf'),
                    'Inter-VariableFont': require('../assets/fonts/Inter-VariableFont.ttf'),
                    'Inter-Italic-Variable': require('../assets/fonts/Inter-Italic-Variable.ttf'),
                });
                setFontsLoaded(true);
                console.log('Custom fonts loaded successfully');
            } catch (error) {
                console.error('Error loading fonts:', error);
                setFontsLoaded(true); // Continue anyway
            }
        }

        loadFonts();
    }, []);

    if (!fontsLoaded) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text>Loading fonts...</Text>
            </View>
        );
    }

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <AuthProvider>
                <ThemeProvider
                    value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}
                >
                    <Stack>
                        <Stack.Screen
                            name="(auth)"
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="(tabs)"
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="(discovermedia)"
                            options={{ 
                                headerShown: false,
                                presentation: 'transparentModal',
                                headerTransparent: true
                            }}
                        />
                    </Stack>
                    <StatusBar style="auto" />
                </ThemeProvider>
            </AuthProvider>
        </GestureHandlerRootView>
    );
}
