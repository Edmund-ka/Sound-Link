import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function LandingScreen() {
    return (
        <View>
            <Text>Landing</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        paddingHorizontal: 20,
    },
});
