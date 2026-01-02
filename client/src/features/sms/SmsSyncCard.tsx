import React, { useState } from 'react';
import { YStack, Text, Button, XStack, Card } from 'tamagui';
import { requestSmsPermission, readSms } from '../../services/smsService';
import { Platform } from 'react-native';

export default function SmsSyncCard() {
    const [synced, setSynced] = useState(false);

    if (Platform.OS !== 'android') return null;

    const handleSync = async () => {
        const granted = await requestSmsPermission();
        if (granted) {
            readSms();
            setSynced(true);
        }
    };

    return (
        <Card p="$4" bordered elevated backgroundColor="$blue2">
            <YStack space="$2">
                <Text fontWeight="bold" fontSize="$5">🤖 AI Auto-Tracking</Text>
                <Text fontSize="$3" color="$gray10">
                    Sync transaction SMS to automatically add expenses.
                    Your data stays private and is processed locally.
                </Text>
                <Button
                    onPress={handleSync}
                    themeInverse
                    size="$3"
                    alignSelf="flex-start"
                    disabled={synced}
                >
                    {synced ? 'Scanning...' : 'Enable SMS Sync'}
                </Button>
            </YStack>
        </Card>
    );
}
