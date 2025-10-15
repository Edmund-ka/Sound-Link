import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useColorScheme } from '../../hooks/use-color-scheme.jsx';
import { IconSymbol } from './icon-symbol.jsx';

export function Collapsible({
    children,
    title,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const theme = useColorScheme() ?? 'light';

    return (
        <View>
            <TouchableOpacity
                style={styles.heading}
                onPress={() => setIsOpen((value) => !value)}
                activeOpacity={0.8}
            >
                <IconSymbol
                    name="chevron.right"
                    size={18}
                    weight="medium"
                    color={theme === 'light' ? '#687076' : '#9BA1A6'}
                    style={{
                        transform: [{ rotate: isOpen ? '90deg' : '0deg' }],
                    }}
                />

                <Text style={styles.titleText}>{title}</Text>
            </TouchableOpacity>
            {isOpen && <View style={styles.content}>{children}</View>}
        </View>
    );
}

const styles = StyleSheet.create({
    heading: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    content: {
        marginTop: 6,
        marginLeft: 24,
    },
    titleText: {
        fontSize: 16,
        fontWeight: '600',
        lineHeight: 24,
    },
});
