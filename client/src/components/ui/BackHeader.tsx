import React from 'react';
import { XStack, Button, Text } from 'tamagui';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { theme } from '../../constants/theme';

interface BackHeaderProps {
    title: string;
    onBack?: () => void;
}

export const BackHeader = ({ title, onBack }: BackHeaderProps) => {
    const router = useRouter();

    return (
        <XStack ai="center" jc="space-between" mb="$4" pt="$2">
            <Button
                size="$3.5"
                circular
                bg={theme.cardBg}
                onPress={onBack || (() => router.back())}
                icon={<Ionicons name="arrow-back" size={20} color={theme.textPrimary} />}
                borderWidth={0}
            />
            <Text color="$textPrimary" fontSize="$5" fontWeight="bold" f={1} textAlign="center" mr={42}>
                {title}
            </Text>
        </XStack>
    );
};
