import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
    BodyText,
    Caption,
    Heading,
    Subheading,
    Text,
} from '../components/ui/Text.jsx';

/**
 * Font Examples Component
 *
 * This component demonstrates how to use the custom fonts in your Sound-Link app.
 * Use this as a reference when implementing text in your components.
 */
export default function FontExamples() {
    return (
        <ScrollView style={styles.container}>
            {/* Heading Examples */}
            <View style={styles.section}>
                <Heading size="6xl">Heading 6xl</Heading>
                <Heading size="5xl">Heading 5xl</Heading>
                <Heading size="4xl">Heading 4xl</Heading>
                <Heading size="3xl">Heading 3xl</Heading>
                <Heading size="2xl">Heading 2xl</Heading>
                <Heading size="xl">Heading xl</Heading>
                <Heading size="lg">Heading lg</Heading>
            </View>

            {/* Subheading Examples */}
            <View style={styles.section}>
                <Subheading size="2xl">Subheading 2xl</Subheading>
                <Subheading size="xl">Subheading xl</Subheading>
                <Subheading size="lg">Subheading lg</Subheading>
            </View>

            {/* Body Text Examples */}
            <View style={styles.section}>
                <BodyText size="lg">Large body text (lg)</BodyText>
                <BodyText size="base">Regular body text (base)</BodyText>
                <BodyText size="sm">Small body text (sm)</BodyText>
                <BodyText size="xs">Extra small body text (xs)</BodyText>
            </View>

            {/* Caption Examples */}
            <View style={styles.section}>
                <Caption size="sm">Small caption text</Caption>
                <Caption size="xs">Extra small caption text</Caption>
            </View>

            {/* Weight Examples */}
            <View style={styles.section}>
                <Text
                    variant="body"
                    weight="light"
                >
                    Light weight text
                </Text>
                <Text
                    variant="body"
                    weight="normal"
                >
                    Normal weight text
                </Text>
                <Text
                    variant="body"
                    weight="medium"
                >
                    Medium weight text
                </Text>
                <Text
                    variant="body"
                    weight="semibold"
                >
                    Semibold weight text
                </Text>
                <Text
                    variant="body"
                    weight="bold"
                >
                    Bold weight text
                </Text>
                <Text
                    variant="body"
                    weight="extrabold"
                >
                    Extrabold weight text
                </Text>
            </View>

            {/* Italic Examples */}
            <View style={styles.section}>
                <Heading italic>Italic heading</Heading>
                <BodyText italic>Italic body text</BodyText>
                <Caption italic>Italic caption</Caption>
            </View>

            {/* Mixed Examples */}
            <View style={styles.section}>
                <Heading
                    size="4xl"
                    italic
                    style={{ color: '#0a7ea4' }}
                >
                    Styled Heading
                </Heading>
                <BodyText
                    size="lg"
                    weight="semibold"
                    style={{ color: '#666' }}
                >
                    Styled body text with custom color and weight
                </BodyText>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
        padding: 20,
    },
    section: {
        marginBottom: 30,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
});
