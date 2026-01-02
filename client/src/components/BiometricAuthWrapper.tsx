import React, { useEffect, useState, useRef } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { YStack, Text, Button } from 'tamagui';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';

export default function BiometricAuthWrapper({ children }: { children: React.ReactNode }) {
    const { isBiometricEnabled } = useSettings();
    const [isAuthenticated, setIsAuthenticated] = useState(true); // Default to true initially to avoid lock on fresh load unless needed
    const [isBiometricSupported, setIsBiometricSupported] = useState(false);

    // We want to lock ON PURPOSE if enabled and app starts. 
    // But usually apps give a grace period or only lock on background.
    // For simplicity: If enabled, we lock on mount and on background->foreground.

    const appState = useRef(AppState.currentState);

    useEffect(() => {
        (async () => {
            const compatible = await LocalAuthentication.hasHardwareAsync();
            setIsBiometricSupported(compatible);

            // If biometric is enabled in settings, we should start locked?
            // Actually, let's start locked ONLY if we are sure we enabled it.
            // But we can't read settings instantly synchronously. 
            // So we rely on `isBiometricEnabled` from context which loads async.
            // If it loads as TRUE, we should trigger auth.
        })();
    }, []);

    useEffect(() => {
        if (isBiometricEnabled) {
            // Trigger auth immediately on mount if enabled
            setIsAuthenticated(false); // LOCK immediately
            authenticate();
        }
    }, [isBiometricEnabled]);

    useEffect(() => {
        const subscription = AppState.addEventListener('change', nextAppState => {
            if (
                appState.current.match(/inactive|background/) &&
                nextAppState === 'active'
            ) {
                // App coming to foreground
                if (isBiometricEnabled) {
                    setIsAuthenticated(false);
                    authenticate();
                }
            }
            appState.current = nextAppState;
        });

        return () => {
            subscription.remove();
        };
    }, [isBiometricEnabled]);

    const authenticate = async () => {
        try {
            const hasHardware = await LocalAuthentication.hasHardwareAsync();
            if (!hasHardware) {
                setIsAuthenticated(true); // Fallback if no hardware
                return;
            }

            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Unlock your finances',
                fallbackLabel: 'Use Passcode',
                disableDeviceFallback: false,
                cancelLabel: 'Cancel'
            });

            if (result.success) {
                setIsAuthenticated(true);
            }
        } catch (error) {
            console.log('Biometric auth error', error);
        }
    };

    if (isBiometricEnabled && !isAuthenticated) {
        return (
            <YStack f={1} bg="#6C63FF" ai="center" jc="center" space="$4">
                <Ionicons name="lock-closed" size={64} color="white" />
                <Text color="white" fontSize="$6" fontWeight="bold">App Locked</Text>
                <Button
                    onPress={authenticate}
                    bg="white"
                    color="#6C63FF"
                    size="$5"
                    fontWeight="bold"
                    mt="$4"
                >
                    Unlock
                </Button>
            </YStack>
        );
    }

    return <>{children}</>;
}
