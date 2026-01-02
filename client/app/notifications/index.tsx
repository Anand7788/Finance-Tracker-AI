import React, { useState, useCallback } from 'react';
import { YStack, XStack, Text, ScrollView, Spinner } from 'tamagui';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import api from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import { RefreshControl } from 'react-native';
import { DarkScreenContainer } from '../../src/components/ui/DarkScreenContainer';
import { BackHeader } from '../../src/components/ui/BackHeader';
import { DarkCard } from '../../src/components/ui/DarkCard';
import { theme } from '../../src/constants/theme';

interface Notification {
    _id: string;
    title: string;
    message: string;
    type: string;
    isRead: boolean;
    createdAt: string;
}

export default function NotificationsScreen() {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchNotifications = useCallback(async () => {
        if (!user) return;
        try {
            const response = await api.get(`/notifications/${user._id}`);
            setNotifications(response.data);
        } catch (error) {
            console.error('Failed to fetch notifications', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [user]);

    useFocusEffect(
        useCallback(() => {
            fetchNotifications();
        }, [fetchNotifications])
    );

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchNotifications();
    }, [fetchNotifications]);

    const markAsRead = async (id: string) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
        } catch (error) {
            console.error('Failed to mark read', error);
        }
    };

    return (
        <DarkScreenContainer useSafeArea px="$4" pt="$2">
            <BackHeader title="Notifications" />

            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primaryAccent} />
                }
            >
                <YStack space="$3" pb="$10" mt="$2">
                    {loading && !refreshing ? (
                        <Spinner color={theme.primaryAccent} size="large" />
                    ) : notifications.length === 0 ? (
                        <YStack ai="center" p="$8" space="$4">
                            <YStack w={80} h={80} br={40} bg="rgba(255,255,255,0.05)" ai="center" jc="center">
                                <Ionicons name="notifications-off-outline" size={32} color={theme.textSecondary} />
                            </YStack>
                            <Text color={theme.textSecondary} textAlign="center" fontSize="$4">No notifications yet.</Text>
                        </YStack>
                    ) : (
                        notifications.map((item, index) => (
                            <NotificationCard key={index} item={item} onPress={() => markAsRead(item._id)} />
                        ))
                    )}
                </YStack>
            </ScrollView>
        </DarkScreenContainer>
    );
}

function NotificationCard({ item, onPress }: { item: Notification, onPress: () => void }) {
    const isBudgetAlert = item.type === 'budget_alert';
    const iconName = isBudgetAlert ? 'alert-circle' : 'information-circle';
    const iconColor = isBudgetAlert ? theme.danger : theme.primaryAccent;
    // Translucent backgrounds for icons
    const iconBg = isBudgetAlert ? 'rgba(239, 68, 68, 0.15)' : 'rgba(123, 77, 255, 0.15)';

    return (
        <DarkCard
            p="$4"
            onPress={onPress}
            pressStyle={{ opacity: 0.9, scale: 0.98 }}
            animation="quick"
        >
            <XStack space="$3" ai="flex-start">
                <YStack h={48} w={48} bg={iconBg} br="$md" ai="center" jc="center">
                    <Ionicons name={iconName} size={24} color={iconColor} />
                </YStack>
                <YStack f={1} space="$1">
                    <XStack jc="space-between" ai="flex-start">
                        <Text color={theme.textPrimary} fontSize="$4" fontWeight="bold" ls={0.5} numberOfLines={1} f={1} mr="$2">
                            {item.title}
                        </Text>
                        {!item.isRead && (
                            <YStack h={8} w={8} br="$full" bg={theme.danger} mt="$1.5" />
                        )}
                    </XStack>
                    <Text color={theme.textSecondary} fontSize="$3" numberOfLines={2} lineHeight={20}>
                        {item.message}
                    </Text>
                    <Text color={theme.textSecondary} fontSize="$2" mt="$1" opacity={0.6}>
                        {new Date(item.createdAt).toLocaleDateString()}
                    </Text>
                </YStack>
            </XStack>
        </DarkCard>
    )
}
