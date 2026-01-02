import React, { useEffect, useState, useCallback } from 'react';
import { YStack, XStack, Text, ScrollView, Spinner, Button, Progress } from 'tamagui';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import { useCurrency } from '../../src/context/SettingsContext';
import { theme } from '../../src/constants/theme';

// Helper: Dark Theme Friendly Category Icons
const getCategoryIcon = (category: string) => {
    const cat = category.toLowerCase();
    // Using translucent backgrounds for dark mode
    if (cat.includes('food') || cat.includes('restaurant')) return { name: 'fast-food', color: '#FF6584', bg: 'rgba(255, 101, 132, 0.15)' };
    if (cat.includes('transport') || cat.includes('fuel') || cat.includes('uber')) return { name: 'car', color: '#3B82F6', bg: 'rgba(59, 130, 246, 0.15)' };
    if (cat.includes('shop')) return { name: 'bag-handle', color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.15)' };
    if (cat.includes('entertainment') || cat.includes('movie')) return { name: 'game-controller', color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.15)' };
    if (cat.includes('health') || cat.includes('gym')) return { name: 'fitness', color: '#10B981', bg: 'rgba(16, 185, 129, 0.15)' };
    if (cat.includes('bill') || cat.includes('utility')) return { name: 'receipt', color: '#EF4444', bg: 'rgba(239, 68, 68, 0.15)' };
    return { name: 'pricetag', color: theme.textSecondary, bg: 'rgba(255, 255, 255, 0.1)' };
};

interface Budget {
    id?: string;
    _id: string;
    category: string;
    limit: number;
    spent: number;
    percentage: number;
    isOverBudget: boolean;
    remaining: number;
}

export default function BudgetScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { symbol } = useCurrency();
    const [budgets, setBudgets] = useState<Budget[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchBudgets = useCallback(async () => {
        if (!user) return;
        try {
            setLoading(true);
            const response = await api.get(`/budgets/${user._id}`);
            setBudgets(response.data);
        } catch (error) {
            console.error('Failed to fetch budgets', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useFocusEffect(
        useCallback(() => {
            fetchBudgets();
        }, [fetchBudgets])
    );

    const handleDelete = async (id: string) => {
        Alert.alert(
            "Delete Budget",
            "Are you sure you want to remove this budget category?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setLoading(true);
                            await api.delete(`/budgets/${id}`);
                            fetchBudgets(); // Refresh list
                        } catch (error) {
                            Alert.alert("Error", "Failed to delete budget");
                        } finally {
                            setLoading(false);
                        }
                    }
                }
            ]
        );
    };

    const totalBudget = budgets.reduce((acc, b) => acc + b.limit, 0);
    const totalSpent = budgets.reduce((acc, b) => acc + b.spent, 0);
    const totalPercentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

    return (
        <YStack f={1} bg={theme.backgroundPrimary} pt="$8" px="$4" pb="$4" space="$4">
            {/* Header */}
            <XStack ai="center" jc="space-between" mb="$2">
                <Button
                    circular
                    size="$3"
                    bg={theme.cardBg}
                    chromeless
                    icon={<Ionicons name="arrow-back" size={24} color={theme.primaryAccent} />}
                    onPress={() => router.back()}
                />
                <Text fontSize="$6" fontWeight="bold" color={theme.textPrimary}>My Budgets</Text>
                <Button
                    circular
                    size="$3"
                    bg={theme.cardBg}
                    chromeless
                    icon={<Ionicons name="add" size={24} color={theme.primaryAccent} />}
                    onPress={() => router.push('/budget/set')}
                />
            </XStack>

            {/* Total Budget Card - Gradient */}
            <LinearGradient
                colors={[theme.primaryAccent, '#C026D3']} // Purple to Pink/Magenta
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ borderRadius: 28, padding: 24, shadowColor: theme.primaryAccent, shadowOpacity: 0.3, shadowRadius: 15, shadowOffset: { width: 0, height: 8 }, elevation: 10 }}
            >
                <YStack space="$4">
                    <XStack jc="space-between" ai="center">
                        <Text color="rgba(255,255,255,0.9)" fontSize="$3.5" fontWeight="700">Total Budget</Text>
                        <YStack bg="rgba(0,0,0,0.2)" px="$4" py="$2" br={30}>
                            <Text color="white" fontSize="$2.5" fontWeight="bold">{new Date().toLocaleString('default', { month: 'long' })}</Text>
                        </YStack>
                    </XStack>

                    <XStack ai="flex-end" space="$2" mt="$1">
                        <Text color="white" fontSize={25} lineHeight={38} fontWeight="900">{symbol}{totalSpent.toFixed(0)}</Text>
                        <Text color="rgba(255,255,255,0.6)" fontSize="$5" pb="$1.5" fontWeight="600">/ {symbol}{totalBudget.toFixed(0)}</Text>
                    </XStack>

                    <YStack space="$3" mt="$1">
                        {/* Progress Bar */}
                        <YStack h={13} bg="rgba(0,0,0,0.3)" br={100} overflow="hidden" w="100%">
                            <YStack
                                h="100%"
                                width={`${Math.min(Number(totalPercentage) || 0, 100)}%`}
                                bg={totalPercentage > 100 ? '#FF5252' : 'white'}
                                br={100}
                            />
                        </YStack>
                        <Text color={totalPercentage > 100 ? '#FFC107' : 'white'} fontSize="$3" alignSelf="flex-end" fontWeight="900">
                            {totalPercentage.toFixed(0)}% Used
                        </Text>
                    </YStack>
                </YStack>
            </LinearGradient>

            {/* List */}
            <ScrollView showsVerticalScrollIndicator={false}>
                <YStack space="$3" pb="$10" mt="$4">
                    <Text fontSize="$4" color={theme.textPrimary} fontWeight="600" mb="$2">Categories</Text>

                    {loading && budgets.length === 0 ? (
                        <Spinner color={theme.primaryAccent} size="large" />
                    ) : budgets.length === 0 ? (
                        <YStack ai="center" p="$8" space="$4" bg={theme.cardBg} br="$xl" borderWidth={1} borderColor={theme.divider}>
                            <Ionicons name="wallet-outline" size={48} color={theme.textSecondary} />
                            <Text color={theme.textSecondary} textAlign="center">No budgets set. Tap + to create one.</Text>
                        </YStack>
                    ) : (
                        budgets.map((budget, index) => (
                            <BudgetCard
                                key={index}
                                budget={budget}
                                onDelete={() => handleDelete(budget._id)}
                                onEdit={() => router.push({
                                    pathname: '/budget/set',
                                    params: {
                                        id: budget.id || budget._id,
                                        category: budget.category,
                                        limit: budget.limit.toString()
                                    }
                                })}
                            />
                        ))
                    )}
                </YStack>
            </ScrollView>
        </YStack>
    );
}

function BudgetCard({ budget, onDelete, onEdit }: { budget: Budget, onDelete: () => void, onEdit: () => void }) {
    const { symbol } = useCurrency();
    const isRed = budget.percentage >= 100;
    const isYellow = budget.percentage >= 80 && !isRed;

    // Status Logic
    const statusText = isRed ? 'Over Budget' : isYellow ? 'Near Limit' : 'On Track';
    const statusColor = isRed ? theme.danger : isYellow ? theme.warning : theme.success;

    const iconData = getCategoryIcon(budget.category);

    return (
        <YStack bg={theme.cardBg} p="$4" br={24} space="$3" borderWidth={1} borderColor={theme.divider}>
            <XStack jc="space-between" ai="center">
                <XStack space="$3" ai="center">
                    {/* Consistent Category Icon */}
                    <YStack h={44} w={44} bg={iconData.bg} br="$full" ai="center" jc="center">
                        <Ionicons name={iconData.name as any} size={22} color={iconData.color} />
                    </YStack>

                    <YStack>
                        <Text color={theme.textPrimary} fontSize="$4" fontWeight="bold" textTransform="capitalize">{budget.category}</Text>
                        <Text fontSize="$2" fontWeight="600" color={statusColor}>
                            {statusText}
                        </Text>
                    </YStack>
                </XStack>

                {/* Right Side: Actions */}
                <XStack space="$1">
                    <Button
                        size="$2"
                        circular
                        bg={theme.backgroundSecondary}
                        onPress={onEdit}
                        icon={<Ionicons name="create-outline" size={16} color={theme.textSecondary} />}
                    />
                    <Button
                        size="$2"
                        circular
                        bg="rgba(239, 68, 68, 0.1)"
                        onPress={onDelete}
                        icon={<Ionicons name="trash-outline" size={16} color={theme.danger} />}
                    />
                </XStack>
            </XStack>

            {/* Metrics Row */}
            <XStack jc="space-between" ai="flex-end">
                <YStack>
                    <Text fontSize="$2" color={theme.textSecondary}>Spent</Text>
                    <Text fontSize="$5" fontWeight="bold" color={theme.textPrimary}>{symbol}{budget.spent.toFixed(0)}</Text>
                </YStack>
                <YStack ai="flex-end">
                    <Text fontSize="$2" color={theme.textSecondary}>Limit</Text>
                    <Text fontSize="$5" fontWeight="bold" color={theme.textSecondary}>{symbol}{budget.limit.toFixed(0)}</Text>
                </YStack>
            </XStack>

            {/* Progress Bar */}
            <Progress value={Math.min(budget.percentage, 100)} h={8} bg="rgba(255,255,255,0.1)">
                <Progress.Indicator animation="bouncy" bg={statusColor} />
            </Progress>
        </YStack>
    )
}
