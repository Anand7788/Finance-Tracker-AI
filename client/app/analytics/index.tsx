import React, { useEffect, useState, useMemo } from 'react';
import { YStack, XStack, Text, Button, Spinner, ScrollView, Card } from 'tamagui';
import { useRouter } from 'expo-router';
import { PolarChart, Pie } from 'victory-native';
import { useExpenses } from '../../src/context/ExpenseContext';
import { useCurrency } from '../../src/context/SettingsContext';
import { Dimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format, subMonths, isSameMonth } from 'date-fns';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

const AnimatedIonicons = Animated.createAnimatedComponent(Ionicons);

const screenWidth = Dimensions.get('window').width;

interface ChartData {
    x: string;
    y: number;
    label: string;
    percentage?: string;
    color?: string;
    [key: string]: any; // Fix for Victory Native XL type constraint
}

export default function AnalyticsScreen() {
    const router = useRouter();
    const { expenses, loading } = useExpenses();
    const { symbol } = useCurrency();
    const [chartData, setChartData] = useState<ChartData[]>([]);

    // MoM Animation
    const scale = useSharedValue(1);
    useEffect(() => {
        scale.value = withRepeat(
            withSequence(
                withTiming(1.2, { duration: 800 }),
                withTiming(1, { duration: 800 })
            ),
            -1,
            true
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }]
    }));

    // 1. Current Month Filter
    const currentMonthExpenses = useMemo(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        return expenses.filter(e => {
            const d = new Date(e.date || e.createdAt || new Date());
            return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        });
    }, [expenses]);

    // 2. Calculate Totals (Step 9.1 & 9.4)
    const { totalSpent, totalIncome, netBalance, comparisonStats } = useMemo(() => {
        let spent = 0;
        let income = 0;
        currentMonthExpenses.forEach(e => {
            if (e.type === 'income') income += e.amount;
            else spent += e.amount;
        });

        // 9.4 MoM Comparison
        const now = new Date();
        const lastMonthDate = subMonths(now, 1);

        const lastMonthExpenses = expenses.filter(e => {
            const d = new Date(e.date || e.createdAt || new Date());
            return isSameMonth(d, lastMonthDate);
        });

        const lastMonthSpent = lastMonthExpenses.reduce((acc, e) => (e.type !== 'income' ? acc + e.amount : acc), 0);

        let percentageChange = 0;
        if (lastMonthSpent > 0) {
            percentageChange = ((spent - lastMonthSpent) / lastMonthSpent) * 100;
        } else if (spent > 0) {
            percentageChange = 100; // 100% increase if last month was 0
        }

        const lastMonthNameStr = format(lastMonthDate, 'MMM');

        return {
            totalSpent: spent,
            totalIncome: income,
            netBalance: income - spent,
            comparisonStats: {
                lastMonthSpent,
                percentageChange: percentageChange.toFixed(0),
                isIncrease: spent >= lastMonthSpent,
                lastMonthName: lastMonthNameStr || 'Prev Month'
            }
        };
    }, [currentMonthExpenses, expenses]);

    // 3. Prepare Chart Data (Step 9.2)
    useEffect(() => {
        if (totalSpent === 0) {
            setChartData([]);
            return;
        }

        const catMap: Record<string, number> = {};
        currentMonthExpenses.forEach(e => {
            if (e.type !== 'income') {
                const cat = e.category || 'Uncategorized';
                catMap[cat] = (catMap[cat] || 0) + e.amount;
            }
        });

        const sorted = Object.keys(catMap)
            .map(key => ({
                label: key,
                y: catMap[key],
                x: key,
                percentage: ((catMap[key] / totalSpent) * 100).toFixed(1)
            }))
            .sort((a, b) => b.y - a.y);

        // Assign colors cyclically
        const colors = ['#FF6B6B', '#FFD43B', '#D0F288', '#66D9E8', '#748FFC', '#FCC2D7'];
        setChartData(sorted.map((item, index) => ({
            ...item,
            color: colors[index % colors.length]
        })));

    }, [currentMonthExpenses, totalSpent]);

    // 4. Top Merchants (Step 9.3)
    const topMerchants = useMemo(() => {
        const merchantMap: Record<string, number> = {};

        currentMonthExpenses.forEach(e => {
            if (e.type !== 'income') {
                const name = e.merchant || 'Unknown';
                merchantMap[name] = (merchantMap[name] || 0) + e.amount;
            }
        });

        return Object.keys(merchantMap)
            .map(key => ({ name: key, amount: merchantMap[key] }))
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 5);
    }, [currentMonthExpenses]);

    // 5. Rule-Based Insights (Step 9.5 - No AI)
    const insights = useMemo(() => {
        const msgs: string[] = [];

        // Insight 1: MoM Comparison
        if (comparisonStats.percentageChange !== '0') {
            const direction = comparisonStats.isIncrease ? 'higher' : 'lower';
            msgs.push(`Spending is ${Math.abs(Number(comparisonStats.percentageChange))}% ${direction} than ${comparisonStats.lastMonthName}.`);
        }

        // Insight 2: Top Category
        if (chartData.length > 0) {
            const topCat = chartData[0];
            msgs.push(`${topCat.label} is your highest category ($${topCat.y.toFixed(0)}).`);
        }

        // Insight 3: Transaction Count
        const txCount = currentMonthExpenses.length;
        if (txCount > 0) {
            msgs.push(`You have made ${txCount} transaction${txCount !== 1 ? 's' : ''} this month.`);
        }

        return msgs;
    }, [comparisonStats, chartData, currentMonthExpenses]);

    return (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
            <YStack f={1} bg="#133F2E" pt="$8" px="$4" pb="$4" space="$4">
                {/* Header */}
                <XStack ai="center" space="$4">
                    <Button circular size="$3" bg="rgba(255,255,255,0.1)" icon={<Ionicons name="arrow-back" size={24} color="white" />} onPress={() => router.back()} />
                    <Text fontSize="$6" fontWeight="bold" color="white">Analytics</Text>
                </XStack>

                <Text color="white" opacity={0.7} fontSize="$4" mt="$2">
                    {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
                </Text>

                {/* Insights Card */}
                {insights.length > 0 && (
                    <YStack bg="rgba(255,255,255,0.1)" p="$4" br="$xl" mt="$2" space="$2">
                        <XStack ai="center" space="$2" mb="$1">
                            <Ionicons name="bulb-outline" size={20} color="#FFD43B" />
                            <Text color="white" fontWeight="bold" fontSize="$4">Insights</Text>
                        </XStack>
                        {insights.map((msg, i) => (
                            <XStack key={i} space="$2" ai="flex-start">
                                <Text color="white" opacity={0.7}>•</Text>
                                <Text color="rgba(255,255,255,0.9)" fontSize="$3" opacity={0.9} f={1} style={{ flex: 1 }}>{msg}</Text>
                            </XStack>
                        ))}
                    </YStack>
                )}

                {/* Step 9.1: Monthly Summary */}
                <XStack space="$3" jc="space-between" mt="$2">
                    {/* Spending */}
                    <YStack f={1} bg="rgba(255,255,255,0.1)" p="$3" br="$lg" space="$1">
                        <Text color="rgba(255,255,255,0.6)" fontSize="$2">Spending</Text>
                        <Text color="#FF6B6B" fontSize="$5" fontWeight="bold" numberOfLines={1} adjustsFontSizeToFit>{symbol}{totalSpent.toFixed(0)}</Text>

                        {/* MoM Indicator */}
                        <XStack ai="center" space="$1" opacity={0.7} flexWrap="wrap">
                            <AnimatedIonicons
                                name={comparisonStats.isIncrease ? "arrow-up" : "arrow-down"}
                                size={18}
                                color={comparisonStats.isIncrease ? "#FF6B6B" : "#D0F288"}
                                style={animatedStyle}
                            />
                            <Text fontSize="$2.5" color="rgba(255,255,255,0.8)" ml="$2" flexShrink={1}>
                                {Math.abs(Number(comparisonStats.percentageChange))}% vs {comparisonStats.lastMonthName}
                            </Text>
                        </XStack>
                    </YStack>

                    {/* Income */}
                    <YStack f={1} bg="rgba(255,255,255,0.1)" p="$3" br="$lg" space="$1">
                        <Text color="rgba(255,255,255,0.6)" fontSize="$2">Income</Text>
                        <Text color="#D0F288" fontSize="$5" fontWeight="bold" numberOfLines={1} adjustsFontSizeToFit>{symbol}{totalIncome.toFixed(0)}</Text>
                    </YStack>

                    {/* Net */}
                    <YStack f={1} bg="rgba(255,255,255,0.1)" p="$3" br="$lg" space="$1">
                        <Text color="rgba(255,255,255,0.6)" fontSize="$2">Net Balance</Text>
                        <Text color={netBalance >= 0 ? "#D0F288" : "#FF6B6B"} fontSize="$5" fontWeight="bold" numberOfLines={1} adjustsFontSizeToFit>
                            {netBalance < 0 ? '-' : '+'}{symbol}{Math.abs(netBalance).toFixed(0)}
                        </Text>
                    </YStack>
                </XStack>

                {/* Step 9.2: Category Breakdown */}
                <Text fontSize="$5" fontWeight="bold" color="white" mt="$6" mb="$2">Breakdown</Text>

                {totalSpent > 0 ? (
                    <YStack space="$4">
                        {/* Chart */}
                        <YStack h={220} w="100%" ai="center" jc="center">
                            <View style={{ height: 220, width: '100%' }}>
                                <PolarChart
                                    data={chartData}
                                    labelKey="label"
                                    valueKey="y"
                                    colorKey="color"
                                >
                                    <Pie.Chart />
                                </PolarChart>
                            </View>
                        </YStack>

                        {/* List */}
                        <YStack space="$2">
                            {chartData.map((item, index) => (
                                <XStack key={index} ai="center" jc="space-between" bg="rgba(255,255,255,0.05)" p="$3" br="$lg">
                                    <XStack ai="center" space="$3">
                                        <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: item.color }} />
                                        <Text color="white" fontWeight="600">{item.label}</Text>
                                    </XStack>
                                    <XStack ai="center" space="$3">
                                        <Text color="white" fontWeight="bold">${item.y.toFixed(0)}</Text>
                                        <Text color="rgba(255,255,255,0.5)" w={40} textAlign="right">{item.percentage}%</Text>
                                    </XStack>
                                </XStack>
                            ))}
                        </YStack>
                    </YStack>
                ) : (
                    <Text color="rgba(255,255,255,0.5)" textAlign="center" mt="$4">No spending data for this month.</Text>
                )}

                {/* Step 9.3: Top Merchants */}
                {topMerchants.length > 0 && (
                    <YStack space="$3" mt="$6" pb="$8">
                        <Text fontSize="$5" fontWeight="bold" color="white">Top Merchants</Text>
                        <YStack space="$2">
                            {topMerchants.map((merchant, index) => (
                                <XStack key={index} ai="center" jc="space-between" bg="rgba(255,255,255,0.05)" p="$3" br="$lg">
                                    <XStack ai="center" space="$3">
                                        <YStack w={24} h={24} bg="rgba(255,255,255,0.1)" ai="center" jc="center" br="$full">
                                            <Text color="white" fontSize="$2" fontWeight="bold">{index + 1}</Text>
                                        </YStack>
                                        <Text color="white" fontWeight="600">{merchant.name}</Text>
                                    </XStack>
                                    <Text color="white" fontWeight="bold">${merchant.amount.toFixed(0)}</Text>
                                </XStack>
                            ))}
                        </YStack>
                    </YStack>
                )}

            </YStack>
        </ScrollView>
    );
}
