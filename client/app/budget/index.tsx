import React, { useEffect, useState, useCallback } from 'react';
import { YStack, XStack, Text, ScrollView, Spinner, Button, Progress } from 'tamagui';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { Alert } from 'react-native';
import api from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';

// Helper: Consistent Category Icons (Copied across features for consistency)
const getCategoryIcon = (category: string) => {
    const cat = category.toLowerCase();
    if (cat.includes('food') || cat.includes('restaurant')) return { name: 'fast-food', color: '#FF6584', bg: '#FFF0F3' };
    if (cat.includes('transport') || cat.includes('fuel') || cat.includes('uber')) return { name: 'car', color: '#3B82F6', bg: '#EFF6FF' };
    if (cat.includes('shop')) return { name: 'bag-handle', color: '#F59E0B', bg: '#FFFBEB' };
    if (cat.includes('entertainment') || cat.includes('movie')) return { name: 'game-controller', color: '#8B5CF6', bg: '#F3F0FF' };
    if (cat.includes('health') || cat.includes('gym')) return { name: 'fitness', color: '#10B981', bg: '#ECFDF5' };
    if (cat.includes('bill') || cat.includes('utility')) return { name: 'receipt', color: '#EF4444', bg: '#FEF2F2' };
    return { name: 'pricetag', color: '#6B7280', bg: '#F3F4F6' };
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
        <YStack f={1} bg="white" pt="$8" px="$4" pb="$4" space="$4">
            {/* Header - Purple Theme */}
            <XStack ai="center" jc="space-between" mb="$2">
                <Button circular size="$3" bg="#F3F0FF" icon={<Ionicons name="arrow-back" size={24} color="#6C63FF" />} onPress={() => router.back()} />
                <Text fontSize="$6" fontWeight="bold" color="#1A1D1E">My Budgets</Text>
                <Button circular size="$3" bg="#F3F0FF" icon={<Ionicons name="add" size={24} color="#6C63FF" />} onPress={() => router.push('/budget/set')} />
            </XStack>

            {/* Total Budget Card - Fixed UI */}
            <YStack bg="#6C63FF" p="$5" pt="$6" pb="$6" br={24} space="$4" shadowColor="#000" shadowOffset={{ width: 0, height: 4 }} shadowOpacity={0.1} shadowRadius={8}>
                <XStack jc="space-between" ai="center">
                    <Text color="rgba(255,255,255,0.9)" fontSize="$5" fontWeight="700">Total Budget</Text>
                    <YStack bg="rgba(255,255,255,0.2)" px="$3" py="$1.5" br="$full">
                        <Text color="white" fontSize="$3" fontWeight="bold">{new Date().toLocaleString('default', { month: 'long' })}</Text>
                    </YStack>
                </XStack>

                <XStack ai="flex-end" space="$2" mt="$1">
                    <Text color="white" fontSize={42} lineHeight={46} fontWeight="900">${totalSpent.toFixed(0)}</Text>
                    <Text color="rgba(255,255,255,0.6)" fontSize="$6" pb="$1.5" fontWeight="600">/ ${totalBudget.toFixed(0)}</Text>
                </XStack>

                <YStack space="$3" mt="$1">
                    {/* Manual Progress Bar for Reliability */}
                    <YStack h={16} bg="rgba(0,0,0,0.2)" br="$full" overflow="hidden" w="100%">
                        <YStack
                            h="100%"
                            width={`${Math.min(Number(totalPercentage) || 0, 100)}%`}
                            bg={totalPercentage > 100 ? '#FF6B6B' : 'white'}
                        />
                    </YStack>
                    <Text color={totalPercentage > 100 ? '#FF6B6B' : 'white'} fontSize="$6" alignSelf="flex-end" fontWeight="900">
                        {totalPercentage.toFixed(0)}% Used
                    </Text>
                </YStack>
            </YStack>

            {/* List */}
            <ScrollView showsVerticalScrollIndicator={false}>
                <YStack space="$3" pb="$10" mt="$4">
                    <Text fontSize="$4" color="#1A1D1E" fontWeight="600" mb="$2">Categories</Text>

                    {loading && budgets.length === 0 ? (
                        <Spinner color="#6C63FF" size="large" />
                    ) : budgets.length === 0 ? (
                        <YStack ai="center" p="$8" space="$4" bg="#F9FAFB" br="$xl">
                            <Ionicons name="wallet-outline" size={48} color="#D1D5DB" />
                            <Text color="#6B7280" textAlign="center">No budgets set. Tap + to create one.</Text>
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
    const isRed = budget.percentage >= 100;
    const isYellow = budget.percentage >= 80 && !isRed;

    // Status Logic
    const statusText = isRed ? 'Over Budget' : isYellow ? 'Near Limit' : 'On Track';
    const statusColor = isRed ? '#EF4444' : isYellow ? '#F59E0B' : '#10B981'; // Tailwind Red, Amber, Emerald
    const trackBackgroundColor = isRed ? '#FEE2E2' : '#F3F4F6'; // Light red bg if critical

    const iconData = getCategoryIcon(budget.category);

    return (
        <YStack bg="white" p="$4" br="$lg" space="$3" borderWidth={1} borderColor="#F3F4F6" shadowColor="black" shadowOpacity={0.05} shadowRadius={8}>
            <XStack jc="space-between" ai="center">
                <XStack space="$3" ai="center">
                    {/* Consistent Category Icon */}
                    <YStack h={44} w={44} bg={iconData.bg} br="$full" ai="center" jc="center">
                        <Ionicons name={iconData.name as any} size={22} color={iconData.color} />
                    </YStack>

                    <YStack>
                        <Text color="#1A1D1E" fontSize="$4" fontWeight="bold" textTransform="capitalize">{budget.category}</Text>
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
                        bg="#F3F4F6"
                        onPress={onEdit}
                        icon={<Ionicons name="create-outline" size={16} color="#6B7280" />}
                    />
                    <Button
                        size="$2"
                        circular
                        bg="#FEF2F2"
                        onPress={onDelete}
                        icon={<Ionicons name="trash-outline" size={16} color="#EF4444" />}
                    />
                </XStack>
            </XStack>

            {/* Metrics Row */}
            <XStack jc="space-between" ai="flex-end">
                <YStack>
                    <Text fontSize="$2" color="#6B7280">Spent</Text>
                    <Text fontSize="$5" fontWeight="bold" color="#1A1D1E">${budget.spent.toFixed(0)}</Text>
                </YStack>
                <YStack ai="flex-end">
                    <Text fontSize="$2" color="#6B7280">Limit</Text>
                    <Text fontSize="$5" fontWeight="bold" color="#6B7280">${budget.limit.toFixed(0)}</Text>
                </YStack>
            </XStack>

            {/* Progress Bar */}
            <Progress value={Math.min(budget.percentage, 100)} h={8} bg="#F3F4F6">
                <Progress.Indicator animation="bouncy" bg={statusColor} />
            </Progress>
        </YStack>
    )
}
