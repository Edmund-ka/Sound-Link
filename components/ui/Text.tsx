import React from 'react';
import {
    Text as RNText,
    TextProps as RNTextProps,
    StyleSheet,
} from 'react-native';
import { Fonts, FontSizes, FontWeights } from './fonts';

export interface TextProps extends RNTextProps {
    variant?: 'heading' | 'body';
    size?: keyof typeof FontSizes;
    weight?: keyof typeof FontWeights;
    italic?: boolean;
}

export function Text({
    variant = 'body',
    size = 'base',
    weight = 'normal',
    italic = false,
    style,
    ...props
}: TextProps) {
    const fontFamily =
        variant === 'heading'
            ? italic
                ? Fonts.heading.italic
                : Fonts.heading.regular
            : italic
            ? Fonts.body.italic
            : Fonts.body.regular;

    const fontSize = FontSizes[size];
    const fontWeight = FontWeights[weight];

    return (
        <RNText
            style={[styles.text, { fontFamily, fontSize, fontWeight }, style]}
            {...props}
        />
    );
}

const styles = StyleSheet.create({
    text: {
        // Base text styles can be added here
    },
});

// Predefined text components for common use cases
export function Heading({
    size = '3xl',
    ...props
}: Omit<TextProps, 'variant'>) {
    return (
        <Text
            variant="heading"
            size={size}
            weight="bold"
            {...props}
        />
    );
}

export function Subheading({
    size = 'xl',
    ...props
}: Omit<TextProps, 'variant'>) {
    return (
        <Text
            variant="heading"
            size={size}
            weight="semibold"
            {...props}
        />
    );
}

export function BodyText({
    size = 'base',
    ...props
}: Omit<TextProps, 'variant'>) {
    return (
        <Text
            variant="body"
            size={size}
            {...props}
        />
    );
}

export function Caption({ size = 'sm', ...props }: Omit<TextProps, 'variant'>) {
    return (
        <Text
            variant="body"
            size={size}
            weight="normal"
            {...props}
        />
    );
}
