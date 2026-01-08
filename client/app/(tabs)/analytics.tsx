import { useState, useMemo } from 'react';
import { Modal } from 'react-native';
import { YStack, XStack, Text, Button, ScrollView, View, Input, Label } from 'tamagui';
import { Ionicons } from '@expo/vector-icons';
import { useExpenses } from '../../src/context/ExpenseContext';
import { useCurrency, useSettings } from '../../src/context/SettingsContext';
import { theme } from '../../src/constants/theme';
import {
    startOfDay, endOfDay, subDays,
    startOfWeek, endOfWeek, subWeeks,
    startOfMonth, endOfMonth, subMonths,
    isWithinInterval, format, differenceInDays, parseISO, isValid
} from 'date-fns';

// 1. UNIFIED DATE MODEL
type DateRange = 'today' | 'yesterday' | 'thisWeek' | 'thisMonth' | 'overall' | 'custom';

// Helper: Consistent Category Icons
const getCategoryIcon = (category: string) => {
    const cat = category.toLowerCase();
    // Translucent backgrounds for dark mode
    if (cat.includes('food') || cat.includes('restaurant')) return { name: 'fast-food', color: '#FF6584', bg: 'rgba(255, 101, 132, 0.15)' };
    if (cat.includes('transport') || cat.includes('fuel') || cat.includes('uber')) return { name: 'car', color: '#3B82F6', bg: 'rgba(59, 130, 246, 0.15)' };
    if (cat.includes('shop')) return { name: 'bag-handle', color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.15)' };
    if (cat.includes('entertainment') || cat.includes('movie')) return { name: 'game-controller', color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.15)' };
    if (cat.includes('health') || cat.includes('gym')) return { name: 'fitness', color: '#10B981', bg: 'rgba(16, 185, 129, 0.15)' };
    if (cat.includes('bill') || cat.includes('utility')) return { name: 'receipt', color: '#EF4444', bg: 'rgba(239, 68, 68, 0.15)' };
    return { name: 'pricetag', color: theme.textSecondary, bg: 'rgba(255, 255, 255, 0.1)' };
};

export default function AnalyticsScreen() {
    const { expenses } = useExpenses();
    const { symbol } = useCurrency();
    const { monthlyIncome } = useSettings();
    const [range, setRange] = useState<DateRange>('thisMonth');

    // Custom Range State
    const [isCustomModalOpen, setCustomModalOpen] = useState(false);
    const [customStart, setCustomStart] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
    const [customEnd, setCustomEnd] = useState(format(endOfMonth(new Date()), 'yyyy-MM-dd'));
    const [appliedCustomRange, setAppliedCustomRange] = useState<{ start: Date, end: Date } | null>(null);

    // Advanced Analytics Logic
    const analytics = useMemo(() => {
        const now = new Date();
        let currentStart = new Date(0);
        let currentEnd = now;
        let prevStart = new Date(0);
        let prevEnd = new Date(0);
        let periodLabel = "";
        let prevPeriodLabel = "";
        let showComparison = true;

        switch (range) {
            case 'today':
                currentStart = startOfDay(now);
                currentEnd = endOfDay(now);
                prevStart = startOfDay(subDays(now, 1));
                prevEnd = endOfDay(subDays(now, 1));
                periodLabel = "Today";
                prevPeriodLabel = "Yesterday";
                break;
            case 'yesterday':
                currentStart = startOfDay(subDays(now, 1));
                currentEnd = endOfDay(subDays(now, 1));
                prevStart = startOfDay(subDays(now, 2));
                prevEnd = endOfDay(subDays(now, 2));
                periodLabel = "Yesterday";
                prevPeriodLabel = "Day Before";
                break;
            case 'thisWeek':
                currentStart = startOfWeek(now, { weekStartsOn: 1 });
                currentEnd = endOfWeek(now, { weekStartsOn: 1 });
                prevStart = startOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
                prevEnd = endOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
                periodLabel = "This Week";
                prevPeriodLabel = "Last Week";
                break;
            case 'thisMonth':
                currentStart = startOfMonth(now);
                currentEnd = endOfMonth(now);
                prevStart = startOfMonth(subMonths(now, 1));
                prevEnd = endOfMonth(subMonths(now, 1));
                periodLabel = "This Month";
                prevPeriodLabel = "Last Month";
                break;
            case 'overall':
                currentStart = new Date(0);
                currentEnd = now;
                showComparison = false;
                periodLabel = "All Time";
                break;
            case 'custom':
                if (appliedCustomRange) {
                    currentStart = startOfDay(appliedCustomRange.start);
                    currentEnd = endOfDay(appliedCustomRange.end);
                    const durationDays = differenceInDays(currentEnd, currentStart) + 1;
                    prevEnd = subDays(currentStart, 1);
                    prevStart = subDays(prevEnd, durationDays - 1);
                    periodLabel = `${format(currentStart, 'MMM d')} - ${format(currentEnd, 'MMM d')}`;
                    prevPeriodLabel = "Previous Period";
                } else {
                    currentStart = startOfMonth(now);
                    currentEnd = endOfMonth(now);
                }
                break;
        }

        let income = 0;
        let expense = 0;
        let prevExpense = 0;
        let maxExpenseAmount = 0;

        const catMap = new Map<string, number>();
        const prevCatMap = new Map<string, number>();
        const merchantStatsMap = new Map<string, { total: number, category: string }>();

        expenses.forEach(e => {
            const date = new Date(e.date || e.createdAt || 0);
            const isIncome = e.type === 'income' || e.category === 'Income';

            if (isWithinInterval(date, { start: currentStart, end: currentEnd })) {
                if (isIncome) {
                    income += e.amount;
                } else {
                    expense += e.amount;

                    if (e.amount > maxExpenseAmount) {
                        maxExpenseAmount = e.amount;
                    }

                    const catTotal = catMap.get(e.category) || 0;
                    catMap.set(e.category, catTotal + e.amount);

                    const key = (e.merchant || 'Unknown').trim().toLowerCase();
                    const existing = merchantStatsMap.get(key) || { total: 0, category: e.category };
                    merchantStatsMap.set(key, { total: existing.total + e.amount, category: e.category });
                }
            }
            else if (showComparison && isWithinInterval(date, { start: prevStart, end: prevEnd })) {
                if (!isIncome) {
                    prevExpense += e.amount;
                    const catTotal = prevCatMap.get(e.category) || 0;
                    prevCatMap.set(e.category, catTotal + e.amount);
                }
            }
        });

        const categories = Array.from(catMap.entries())
            .map(([name, total]) => {
                const prevTotal = prevCatMap.get(name) || 0;
                let trend = 0;
                if (showComparison) {
                    if (prevTotal > 0) trend = ((total - prevTotal) / prevTotal) * 100;
                    else if (total > 0) trend = 100;
                }

                return {
                    name,
                    total,
                    previous: prevTotal,
                    trend,
                    percentage: total / (expense || 1)
                };
            })
            .sort((a, b) => b.total - a.total);

        const merchants = Array.from(merchantStatsMap.entries())
            .map(([key, stats]) => {
                const match = expenses.find(e => (e.merchant || 'Unknown').trim().toLowerCase() === key);
                return { name: match?.merchant || key, total: stats.total, category: stats.category };
            })
            .sort((a, b) => b.total - a.total)
            .slice(0, 5);

        let percentChange = 0;
        let direction: 'up' | 'down' | 'same' = 'same';
        let comparisonText = "";

        if (showComparison) {
            if (prevExpense > 0) {
                percentChange = ((expense - prevExpense) / prevExpense) * 100;
                comparisonText = `${Math.abs(percentChange).toFixed(1)}% vs ${prevPeriodLabel}`;
            } else if (expense > 0 && prevExpense === 0) {
                percentChange = 100;
                comparisonText = `New spending vs ${prevPeriodLabel}`;
                direction = 'up';
            } else {
                comparisonText = "No previous data";
            }

            if (prevExpense > 0) {
                if (percentChange > 0) direction = 'up';
                if (percentChange < 0) direction = 'down';
            }
        } else {
            comparisonText = "Total Spending";
        }

        const insightsList: string[] = [];
        insightsList.push(`You spent $${expense.toLocaleString()} ${periodLabel.toLowerCase()}.`);

        if (showComparison) {
            if (direction === 'up' && prevExpense > 0) {
                insightsList.push(`Spending is ${Math.abs(percentChange).toFixed(0)}% higher than ${prevPeriodLabel.toLowerCase()}.`);
            } else if (direction === 'down') {
                insightsList.push(`Spending is ${Math.abs(percentChange).toFixed(0)}% lower than ${prevPeriodLabel.toLowerCase()}.`);
            }
        }

        if (categories.length > 0) {
            const topCat = categories[0];
            const contribution = (topCat.percentage * 100).toFixed(0);
            insightsList.push(`${topCat.name} makes up ${contribution}% of spending.`);
        }

        if (showComparison) {
            const droppedCategories = Array.from(prevCatMap.keys()).filter(cat => !catMap.has(cat));
            if (droppedCategories.length > 0) {
                insightsList.push(`You haven't spent on ${droppedCategories[0]} ${periodLabel.toLowerCase()}!`);
            }
        }

        if (range === 'thisMonth') {
            income = Math.max(income, monthlyIncome);
        }

        return {
            periodLabel,
            showComparison,
            stats: { income, expense, net: income - expense },
            comparison: { prevExpense, percentChange, direction, text: comparisonText },
            categories,
            merchants,
            insights: insightsList
        };
    }, [expenses, range, appliedCustomRange, monthlyIncome]);

    const handleApplyCustom = () => {
        const start = parseISO(customStart);
        const end = parseISO(customEnd);
        if (isValid(start) && isValid(end) && start <= end) {
            setAppliedCustomRange({ start, end });
            setRange('custom');
            setCustomModalOpen(false);
        } else {
            alert('Invalid Date Range');
        }
    };

    return (
        <ScrollView backgroundColor={theme.backgroundPrimary} contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}>
            <YStack f={1} p="$4" pt="$8" space="$5">

                {/* A) DATE SELECTOR */}
                <YStack space="$4">
                    <XStack jc="space-between" ai="center">
                        <Text fontSize="$6" fontWeight="bold" color={theme.textPrimary}>Analytics</Text>
                        <Button
                            circular
                            size="$3"
                            bg={range === 'custom' ? theme.primaryAccent : theme.cardBg}
                            chromeless={range !== 'custom'}
                            onPress={() => setCustomModalOpen(true)}
                            icon={<Ionicons name="calendar" size={20} color={range === 'custom' ? 'white' : theme.textSecondary} />}
                        />
                    </XStack>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <XStack space="$2">
                            {(['today', 'yesterday', 'thisWeek', 'thisMonth', 'overall'] as const).map((r) => (
                                <Button
                                    key={r}
                                    size="$3"
                                    br={50}
                                    bg={range === r ? theme.primaryAccent : theme.cardBg}
                                    onPress={() => setRange(r)}
                                    pressStyle={{ opacity: 0.8 }}
                                >
                                    <Text color={range === r ? 'white' : theme.textSecondary} fontWeight="600">
                                        {r === 'today' ? 'Today' :
                                            r === 'yesterday' ? 'Yesterday' :
                                                r === 'thisWeek' ? 'This Week' :
                                                    r === 'thisMonth' ? 'This Month' : 'Overall'}
                                    </Text>
                                </Button>
                            ))}
                        </XStack>
                    </ScrollView>
                </YStack>

                {/* B) INSIGHTS SUMMARY (Dark Amber Theme) */}
                <YStack bg="rgba(245, 158, 11, 0.1)" p="$4" br={24} space="$2" borderWidth={1} borderColor="rgba(245, 158, 11, 0.2)">
                    <XStack space="$2" ai="center">
                        <Ionicons name="sparkles" size={18} color="#F59E0B" />
                        <Text fontWeight="bold" color="#F59E0B" fontSize="$4">Insights</Text>
                    </XStack>
                    <YStack ml="$2">
                        {analytics.insights.slice(0, 4).map((insight, idx) => (
                            <Text key={idx} color="#FCD34D" fontSize="$3" mb="$1">• {insight.replace('$', symbol)}</Text>
                        ))}
                    </YStack>
                </YStack>

                {/* C) KEY METRICS CARDS */}
                <XStack space="$3">
                    {/* Income */}
                    <YStack f={1} bg={theme.cardBg} p="$4" br={24} space="$2" borderWidth={1} borderColor={theme.divider}>
                        <Text fontSize="$3" color={theme.textSecondary}>Income</Text>
                        <Text fontSize="$6" fontWeight="bold" color={theme.textPrimary}>{symbol}{analytics.stats.income.toLocaleString()}</Text>
                        <Text fontSize="$2.5" color={theme.success} fontWeight="600">
                            Net: {analytics.stats.net >= 0 ? '+' : ''}{symbol}{Math.abs(analytics.stats.net).toLocaleString()}
                        </Text>
                    </YStack>

                    {/* Expense */}
                    <YStack f={1} bg={theme.cardBg} p="$4" br={24} space="$2" borderWidth={1} borderColor={theme.divider}>
                        <Text fontSize="$3" color={theme.textSecondary}>Expenses</Text>
                        <Text fontSize="$6" fontWeight="bold" color={theme.textPrimary}>{symbol}{analytics.stats.expense.toLocaleString()}</Text>

                        {analytics.showComparison && (
                            <XStack ai="center" space="$1" mt="$1">
                                <Ionicons
                                    name={analytics.comparison.direction === 'up' ? "trending-up" : analytics.comparison.direction === 'down' ? "trending-down" : "remove"}
                                    size={14}
                                    color={analytics.comparison.direction === 'up' ? theme.danger : theme.success}
                                />
                                <Text fontSize="$2.5" color={analytics.comparison.direction === 'up' ? theme.danger : theme.success} fontWeight="600">
                                    {analytics.comparison.text}
                                </Text>
                            </XStack>
                        )}
                        {!analytics.showComparison && (
                            <Text fontSize="$2" color={theme.textSecondary} mt="$1">Total Spent</Text>
                        )}
                    </YStack>
                </XStack>

                {/* D) SPENDING BY CATEGORY */}
                <YStack space="$4">
                    <Text fontSize="$5" fontWeight="bold" color={theme.textPrimary}>Spending by Category</Text>

                    <YStack space="$3" br={100}>
                        {analytics.categories.length === 0 ? (
                            <Text color={theme.textSecondary} fontSize="$3">No spending in this period.</Text>
                        ) : (
                            analytics.categories.map((cat, index) => {
                                const iconData = getCategoryIcon(cat.name);
                                const isTrendingUp = cat.trend > 0;
                                return (
                                    <YStack key={index} space="$2" br={100}>
                                        <XStack jc="space-between" ai="center" br={100}>
                                            <XStack space="$2" ai="center" br={100}>
                                                <YStack w={32} h={32} br={10} bg={iconData.bg} ai="center" jc="center">
                                                    <Ionicons name={iconData.name as any} size={16} color={iconData.color} />
                                                </YStack>
                                                <YStack>
                                                    <Text fontWeight="600" br={100} color={theme.textPrimary}>{cat.name}</Text>
                                                    {analytics.showComparison && cat.trend !== 0 && (
                                                        <Text fontSize="$2" br={100} color={isTrendingUp ? theme.danger : theme.success}>
                                                            {isTrendingUp ? '↑' : '↓'} {Math.abs(cat.trend).toFixed(0)}%
                                                        </Text>
                                                    )}
                                                </YStack>
                                            </XStack>
                                            <Text fontWeight="600" br={100} color={theme.textPrimary}>${cat.total.toLocaleString()}</Text>
                                        </XStack>
                                        <View h={6} bg="rgba(255,255,255,0.1)" br={100} overflow="hidden">
                                            <View h="100%" width={`${(cat.percentage * 100).toFixed(1)}%`} bg={iconData.color} br="$full" />
                                        </View>
                                    </YStack>
                                );
                            })
                        )}
                    </YStack>
                </YStack>

                {/* E) TOP MERCHANTS */}
                <YStack space="$4" br={100}>
                    <Text fontSize="$5" fontWeight="bold" color={theme.textPrimary}>Top Merchants</Text>
                    <YStack space="$3">
                        {analytics.merchants.length === 0 ? (
                            <Text color={theme.textSecondary} fontSize="$3">No merchants found.</Text>
                        ) : (
                            analytics.merchants.map((merchant, index) => {
                                // Dynamic Merchant Icon based on Category
                                const iconData = getCategoryIcon(merchant.category || 'Shop');
                                return (
                                    <XStack key={index} jc="space-between" ai="center" p="$3" bg={theme.cardBg} br={100} borderWidth={1} borderColor={theme.divider}>
                                        <XStack space="$3" ai="center">
                                            <Text color={theme.textSecondary} fontWeight="bold" w={14}>{index + 1}</Text>
                                            <YStack w={32} h={32} bg={iconData.bg} ai="center" jc="center" br={10}>
                                                <Ionicons name={iconData.name as any} size={16} color={iconData.color} />
                                            </YStack>
                                            <Text fontWeight="600" color={theme.textPrimary} numberOfLines={1} w={140}>{merchant.name}</Text>
                                        </XStack>
                                        <Text fontWeight="700" color={theme.textPrimary}>${merchant.total.toLocaleString()}</Text>
                                    </XStack>
                                );
                            })
                        )}
                    </YStack>
                </YStack>

                {/* CUSTOM DATE MODAL - THEMED */}
                <Modal visible={isCustomModalOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setCustomModalOpen(false)}>
                    <YStack f={1} bg={theme.backgroundSecondary} p="$5" pt="$8" space="$4">
                        <Text fontSize="$6" fontWeight="bold" color={theme.textPrimary}>Select Custom Range</Text>

                        <YStack space="$2">
                            <Label color={theme.textSecondary}>Start Date (YYYY-MM-DD)</Label>
                            <Input
                                value={customStart}
                                onChangeText={setCustomStart}
                                bg={theme.cardBg}
                                color={theme.textPrimary}
                                placeholder="2024-01-01"
                                placeholderTextColor={theme.textSecondary}
                                size="$4"
                                borderColor={theme.divider}
                            />
                        </YStack>

                        <YStack space="$2">
                            <Label color={theme.textSecondary}>End Date (YYYY-MM-DD)</Label>
                            <Input
                                value={customEnd}
                                onChangeText={setCustomEnd}
                                bg={theme.cardBg}
                                color={theme.textPrimary}
                                placeholder="2024-01-31"
                                placeholderTextColor={theme.textSecondary}
                                size="$4"
                                borderColor={theme.divider}
                            />
                        </YStack>

                        <YStack space="$3" mt="$4">
                            <Button theme="active" size="$4" bg={theme.primaryAccent} color="white" onPress={handleApplyCustom} br={100}>
                                Apply Range
                            </Button>
                            <Button size="$4" chromeless color={theme.danger} onPress={() => setCustomModalOpen(false)}>
                                Cancel
                            </Button>
                        </YStack>
                    </YStack>
                </Modal>

            </YStack>
        </ScrollView>
    );
}
