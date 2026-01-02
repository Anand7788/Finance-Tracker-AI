import React, { useState, useMemo } from 'react';
import { YStack, XStack, Text, Spinner, ScrollView, Button } from 'tamagui';
import { Ionicons } from '@expo/vector-icons';
import { useExpenses } from '../../context/ExpenseContext';
import { useCurrency } from '../../context/SettingsContext';
import { RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { DarkInput } from '../../components/ui/DarkInput';
import { DarkCard } from '../../components/ui/DarkCard';
import { theme } from '../../constants/theme';
import { DarkButton } from '../../components/ui/DarkButton';

export default function ExpenseList() {
    const router = useRouter();
    const { expenses, loading, refreshExpenses } = useExpenses();
    const { symbol } = useCurrency();
    const [searchText, setSearchText] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    const onRefresh = refreshExpenses;

    const uniqueCategories = useMemo(() => Array.from(new Set(expenses.map(e => e.category))).filter(Boolean).sort(), [expenses]);

    const filteredExpenses = useMemo(() => {
        return expenses.filter(e => {
            const search = searchText.toLowerCase();
            if (search && !e.merchant.toLowerCase().includes(search) && !e.category.toLowerCase().includes(search)) return false;
            if (selectedCategory && e.category !== selectedCategory) return false;
            return true;
        }).sort((a, b) => {
            const dateA = new Date(a.date || a.createdAt || new Date()).getTime();
            const dateB = new Date(b.date || b.createdAt || new Date()).getTime();
            return dateB - dateA;
        });
    }, [expenses, searchText, selectedCategory]);

    const handleCategorySelect = (cat: string | null) => {
        setSelectedCategory(cat);
    };

    if (loading && expenses.length === 0) return <Spinner color={theme.primaryAccent} />;

    return (
        <YStack f={1} bg="transparent">
            {/* Header Section */}
            <YStack px="$4" py="$2">
                {/* Search Bar */}
                <YStack mb="$4">
                    <DarkInput
                        placeholder="Search transactions..."
                        value={searchText}
                        onChangeText={(text: any) => setSearchText(text)}
                    />
                    <YStack position="absolute" right={12} top={14} pointerEvents="none">
                        <Ionicons name="search-outline" size={24} color={theme.textSecondary} />
                    </YStack>
                </YStack>

                {/* Filter Row */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 16 }}>
                    <XStack ai="center" h={40} space="$2">
                        <Button
                            size="$3"
                            br="$pill"
                            bg={selectedCategory === null ? theme.primaryAccent : theme.backgroundSecondary}
                            onPress={() => handleCategorySelect(null)}
                            borderWidth={1}
                            borderColor="transparent"
                        >
                            <Text color={selectedCategory === null ? 'white' : theme.textSecondary} fontWeight="600">All</Text>
                        </Button>

                        {uniqueCategories.map(cat => (
                            <Button
                                key={cat}
                                size="$3"
                                br="$pill"
                                bg={selectedCategory === cat ? theme.primaryAccent : theme.backgroundSecondary}
                                onPress={() => handleCategorySelect(cat)}
                                borderWidth={1}
                                borderColor="transparent"
                            >
                                <Text color={selectedCategory === cat ? 'white' : theme.textSecondary} fontWeight="600">{cat}</Text>
                            </Button>
                        ))}
                    </XStack>
                </ScrollView>
            </YStack>

            {/* List Section */}
            <ScrollView
                refreshControl={<RefreshControl refreshing={loading} onRefresh={onRefresh} tintColor={theme.primaryAccent} />}
                contentContainerStyle={{ paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
            >
                <YStack space="$3" px="$4" mt="$2">
                    {filteredExpenses.length === 0 ? (
                        <YStack ai="center" mt="$10" space="$4">
                            <YStack w={64} h={64} br={32} bg={theme.backgroundSecondary} ai="center" jc="center">
                                <Ionicons name="file-tray-outline" size={32} color={theme.textSecondary} />
                            </YStack>
                            <Text color={theme.textSecondary} fontSize="$4">No transactions found</Text>
                        </YStack>
                    ) : (
                        filteredExpenses.map((expense) => {
                            let iconName = 'receipt-outline';
                            let iconColor = theme.primaryAccent;
                            let iconBg = 'rgba(123, 77, 255, 0.1)';

                            if (expense.category === 'Food') { iconName = 'fast-food'; iconColor = '#F472B6'; iconBg = 'rgba(244, 114, 182, 0.1)'; }
                            else if (expense.category === 'Transport') { iconName = 'car'; iconColor = '#60A5FA'; iconBg = 'rgba(96, 165, 250, 0.1)'; }
                            else if (expense.category === 'Shopping') { iconName = 'bag-handle'; iconColor = '#FBBF24'; iconBg = 'rgba(251, 191, 36, 0.1)'; }
                            else if (expense.category === 'Entertainment') { iconName = 'game-controller'; iconColor = '#A78BFA'; iconBg = 'rgba(167, 139, 250, 0.1)'; }
                            else if (expense.category === 'Income') { iconName = 'wallet'; iconColor = theme.success; iconBg = 'rgba(0, 208, 156, 0.1)'; }

                            return (
                                <DarkCard
                                    key={expense._id}
                                    onPress={() => router.push(`/expenses/${expense._id}`)}
                                    pressStyle={{ opacity: 0.95 }}
                                    p="$4"
                                    animation="quick"
                                >
                                    <XStack ai="center" jc="space-between">
                                        <XStack ai="center" space="$3">
                                            <YStack h={48} w={48} br="$md" bg={iconBg} ai="center" jc="center">
                                                <Ionicons name={iconName as any} size={24} color={iconColor} />
                                            </YStack>
                                            <YStack>
                                                <Text fontWeight="700" fontSize="$4" color={theme.textPrimary} mb={2}>{expense.merchant}</Text>
                                                <Text fontSize="$3" color={theme.textSecondary} fontWeight="400">
                                                    {new Date(expense.date || expense.createdAt || new Date()).toLocaleString('en-US', {
                                                        month: 'numeric',
                                                        day: 'numeric',
                                                        hour: 'numeric',
                                                        minute: 'numeric',
                                                        hour12: true
                                                    })}
                                                </Text>
                                            </YStack>
                                        </XStack>
                                        <Text fontWeight="700" fontSize="$4" color={expense.category === 'Income' ? theme.success : theme.danger}>
                                            {expense.category === 'Income' ? '+' : '-'}{symbol}{Math.abs(expense.amount).toFixed(2)}
                                        </Text>
                                    </XStack>
                                </DarkCard>
                            );
                        })
                    )}
                </YStack>
            </ScrollView>
        </YStack>
    );
}
