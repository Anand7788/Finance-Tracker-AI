import 'react-native-gesture-handler';
import { Stack, Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { TamaguiProvider, Theme, YStack, Spinner } from 'tamagui';
import config from '../tamagui.config';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { ExpenseProvider } from '../src/context/ExpenseContext';
import { SettingsProvider } from '../src/context/SettingsContext';
import BiometricAuthWrapper from '../src/components/BiometricAuthWrapper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useEffect } from 'react';
import { theme } from '../src/constants/theme';

// Separate component for the App content to use hooks
function InitialLayout() {
    const { user, loading } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (loading) return;

        const inAuthGroup = segments[0] === 'auth';

        if (!user && !inAuthGroup) {
            router.replace('/auth/welcome');
        } else if (user && inAuthGroup) {
            router.replace('/(tabs)');
        }
    }, [user, loading, segments]);

    if (loading) {
        return (
            <YStack f={1} ai="center" jc="center" bg={theme.backgroundPrimary}>
                <Spinner size="large" color={theme.primaryAccent} />
            </YStack>
        );
    }

    return (
        <Stack screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
            gestureEnabled: true,
            animationDuration: 300,
            contentStyle: { backgroundColor: theme.backgroundPrimary }
        }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="auth/welcome" options={{ headerShown: false }} />
            <Stack.Screen name="auth/login" options={{ headerShown: false }} />
            <Stack.Screen name="auth/register" options={{ headerShown: false }} />
            <Stack.Screen name="expenses/[id]" options={{ presentation: 'card', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="income/set" options={{ presentation: 'card', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="notifications/index" options={{ headerShown: false, animation: 'slide_from_right' }} />
        </Stack>
    );
}

export default function RootLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <TamaguiProvider config={config}>
                {/* Force Dark Mode Permanently */}
                <Theme name="dark">
                    <AuthProvider>
                        <SettingsProvider>
                            <BiometricAuthWrapper>
                                <ExpenseProvider>
                                    <InitialLayout />
                                    <StatusBar style="light" />
                                </ExpenseProvider>
                            </BiometricAuthWrapper>
                        </SettingsProvider>
                    </AuthProvider>
                </Theme>
            </TamaguiProvider>
        </GestureHandlerRootView>
    );
}

