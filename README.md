# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

    ```bash
    npm install
    ```

2. Start the app

    ```bash
    npx expo start
    ```

In the output, you'll find options to open the app in a

-   [development build](https://docs.expo.dev/develop/development-builds/introduction/)
-   [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
-   [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
-   [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

-   [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
-   [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Colors

This project uses a universal color system defined in `constants/Colors.ts`. Import and use these colors throughout your app for consistency.

### Available Colors

-   **Gradient Colors**: A 3-color linear gradient
    -   Start: `#0F0C39` (Dark Blue)
    -   Middle: `#20244E` (Medium Blue)
    -   End: `#24243E` (Dark Purple)
-   **Secondary Color**: `#9B65E2` (Purple)

### How to Use Colors

#### 1. Import the Colors

```typescript
import { Colors } from '../constants/Colors';
```

#### 2. Using the Gradient

```typescript
// For LinearGradient component
import { LinearGradient } from 'expo-linear-gradient';

<LinearGradient
  colors={Colors.gradient.primary}
  style={styles.gradient}
>
  {/* Your content */}
</LinearGradient>

// Or using individual gradient colors
<LinearGradient
  colors={[Colors.gradient.gradientStart, Colors.gradient.gradientMiddle, Colors.gradient.gradientEnd]}
  style={styles.gradient}
>
  {/* Your content */}
</LinearGradient>
```

#### 3. Using the Secondary Color

```typescript
// In StyleSheet
const styles = StyleSheet.create({
    button: {
        backgroundColor: Colors.secondary,
        // other styles...
    },
    text: {
        color: Colors.secondary,
        // other styles...
    },
});

// In component directly
<View style={{ backgroundColor: Colors.secondary }}>
    <Text style={{ color: Colors.secondary }}>Purple text</Text>
</View>;
```

#### 4. Example Usage in Components

```typescript
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/Colors';

export default function ExampleComponent() {
    return (
        <LinearGradient
            colors={Colors.gradient.primary}
            style={styles.container}
        >
            <View style={styles.content}>
                <Text style={styles.text}>
                    Content with gradient background
                </Text>
                <View style={styles.button}>
                    <Text style={styles.buttonText}>
                        Button with secondary color
                    </Text>
                </View>
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        color: Colors.common.white,
        fontSize: 18,
    },
    button: {
        backgroundColor: Colors.secondary,
        padding: 15,
        borderRadius: 8,
        marginTop: 20,
    },
    buttonText: {
        color: Colors.common.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
});
```

## Fonts

This project includes custom fonts that are configured and ready to use throughout your app.

### Available Fonts

-   **Instrument Serif**: For headings and emphasis
    -   `InstrumentSerif-Regular.ttf` - Regular weight
    -   `InstrumentSerif-Italic.ttf` - Italic weight
-   **Inter**: For body text and UI elements
    -   `Inter-VariableFont.ttf` - Variable font with multiple weights
    -   `Inter-Italic-Variable.ttf` - Italic variable font

### How to Use Fonts

#### 1. Using the Custom Text Component (Recommended)

Import and use the custom `Text` component for consistent typography:

```typescript
import { Text, Heading, Subheading, BodyText, Caption } from '@/components/ui/Text';

// Basic usage
<Text>Regular body text</Text>

// With custom properties
<Text variant="heading" size="3xl" weight="bold" italic>
  Custom Heading
</Text>

// Predefined components
<Heading size="4xl">Large Heading</Heading>
<Subheading size="xl">Subheading</Subheading>
<BodyText size="lg">Body text</BodyText>
<Caption size="sm">Caption text</Caption>
```

#### 2. Using Fonts Directly in StyleSheet

```typescript
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
    title: {
        fontFamily: 'InstrumentSerif-Regular',
        fontSize: 24,
        fontWeight: 'bold',
    },
    body: {
        fontFamily: 'Inter-VariableFont',
        fontSize: 16,
        fontWeight: '400',
    },
    italicText: {
        fontFamily: 'InstrumentSerif-Italic',
        fontSize: 18,
    },
});
```

#### 3. Using Fonts with Font Weights (Variable Fonts)

For Inter fonts, you can use different font weights:

```typescript
const styles = StyleSheet.create({
    light: {
        fontFamily: 'Inter-VariableFont',
        fontWeight: '300', // Light
    },
    normal: {
        fontFamily: 'Inter-VariableFont',
        fontWeight: '400', // Normal
    },
    medium: {
        fontFamily: 'Inter-VariableFont',
        fontWeight: '500', // Medium
    },
    semibold: {
        fontFamily: 'Inter-VariableFont',
        fontWeight: '600', // Semibold
    },
    bold: {
        fontFamily: 'Inter-VariableFont',
        fontWeight: '700', // Bold
    },
    extrabold: {
        fontFamily: 'Inter-VariableFont',
        fontWeight: '800', // Extrabold
    },
});
```

#### 4. Font Configuration Reference

```typescript
import { Fonts, FontSizes, FontWeights } from '@/components/ui/fonts';

// Available font families
Fonts.heading.regular; // 'InstrumentSerif-Regular'
Fonts.heading.italic; // 'InstrumentSerif-Italic'
Fonts.body.regular; // 'Inter-VariableFont'
Fonts.body.italic; // 'Inter-Italic-Variable'

// Available font sizes
FontSizes.xs; // 12
FontSizes.sm; // 14
FontSizes.base; // 16
FontSizes.lg; // 18
FontSizes.xl; // 20
FontSizes['2xl']; // 24
FontSizes['3xl']; // 30
FontSizes['4xl']; // 36
FontSizes['5xl']; // 48
FontSizes['6xl']; // 60

// Available font weights
FontWeights.light; // '300'
FontWeights.normal; // '400'
FontWeights.medium; // '500'
FontWeights.semibold; // '600'
FontWeights.bold; // '700'
FontWeights.extrabold; // '800'
```

#### 5. Example Component with Fonts

```typescript
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Heading, BodyText, Caption } from '@/components/ui/Text';

export default function ExampleComponent() {
    return (
        <View style={styles.container}>
            <Heading
                size="3xl"
                style={styles.title}
            >
                Welcome to SoundLink
            </Heading>

            <BodyText
                size="lg"
                style={styles.description}
            >
                Connect through the power of sound with our innovative platform.
            </BodyText>

            <Caption
                size="sm"
                style={styles.footer}
            >
                Built with custom typography
            </Caption>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
    },
    title: {
        marginBottom: 16,
        textAlign: 'center',
    },
    description: {
        marginBottom: 20,
        textAlign: 'center',
        lineHeight: 24,
    },
    footer: {
        textAlign: 'center',
        opacity: 0.7,
    },
});
```

#### 6. Font Examples Component

To see all available font combinations in action, check out the `examples/FontExamples.tsx` component which demonstrates:

-   All heading sizes
-   All body text sizes
-   Different font weights
-   Italic variations
-   Styled combinations

## Join the community

Join our community of developers creating universal apps.

-   [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
-   [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
