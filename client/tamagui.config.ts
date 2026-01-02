import { createTamagui } from 'tamagui';
import { createInterFont } from '@tamagui/font-inter';
import { shorthands } from '@tamagui/shorthands';
import { themes, tokens } from '@tamagui/themes';
import { theme } from './src/constants/theme';

const headingFont = createInterFont();
const bodyFont = createInterFont();

// Custom Premium Colors based on "Purple/Black" aesthetic
const customTokens = {
    ...tokens,
    color: {
        ...tokens.color,
        // Override with our custom theme
        primary: theme.primaryAccent,
        primaryDark: '#5B35D1',
        primaryLight: theme.secondaryAccent,

        background: theme.backgroundPrimary,
        cardBg: theme.cardBg,

        textPrimary: theme.textPrimary,
        textSecondary: theme.textSecondary,

        success: theme.success,
        danger: theme.danger,
        warning: theme.warning,

        // Add specific semantic tokens
        bgPrimary: theme.backgroundPrimary,
        bgSecondary: theme.backgroundSecondary,
        divider: theme.divider,
    },
    radius: {
        ...tokens.radius,
        xl: 24, // Card Radius
        lg: 20, // Input Radius
        md: 16, // Icon Radius
        sm: 12,
        pill: 999, // Button Radius
    }
};

const config = createTamagui({
    fonts: {
        heading: headingFont,
        body: bodyFont,
    },
    themes,
    tokens: customTokens,
    shorthands,
    defaultProps: {
        Text: { color: '$textPrimary' },
    },
});

export type AppConfig = typeof config;

declare module 'tamagui' {
    interface TamaguiCustomConfig extends AppConfig { }
}

export default config;
