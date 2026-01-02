import React, { useEffect, useState } from 'react';
import { YStack, XStack, Text, ScrollView, Spinner, Button } from 'tamagui';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import axios from 'axios';
import { BASE_URL } from '../../src/services/api';
// import { useAuth } from '../../src/context/AuthContext';
import { useExpenses } from '../../src/context/ExpenseContext';
import { aiService } from '../../src/services/aiService';

// Mock data integration would go here, currently fetching raw from API
export default function InsightsScreen() {
    const router = useRouter();
    const { expenses } = useExpenses(); // Real Data
    const [insights, setInsights] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (expenses.length > 0) {
            fetchInsights();
        } else {
            // If no expenses, show generic or empty
            setInsights(["Add some expenses to get AI-powered insights!"]);
            setLoading(false);
        }
    }, [expenses]);

    const fetchInsights = async () => {
        try {
            setLoading(true);
            // Use Client AI Service
            const tips = await aiService.getInsights(expenses);
            setInsights(tips);
        } catch (error) {
            console.error('Failed to fetch insights', error);
            setInsights(["Could not analyze finances at this moment."]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <YStack f={1} bg="#133F2E" pt="$8" px="$4" pb="$4" space="$4">
            {/* Header */}
            <XStack ai="center" jc="space-between" mb="$4">
                <Button circular size="$3" bg="rgba(255,255,255,0.1)" icon={<Ionicons name="arrow-back" size={24} color="white" />} onPress={() => router.back()} />
                <Text fontSize="$6" fontWeight="bold" color="white">AI Insights</Text>
                <Button circular size="$3" bg="rgba(255,255,255,0.1)" icon={<Ionicons name="refresh" size={24} color="white" />} onPress={fetchInsights} />
            </XStack>

            {/* Content */}
            <ScrollView showsVerticalScrollIndicator={false}>
                <YStack space="$4" pb="$8">
                    {/* Hero Card */}
                    <YStack bg="#D0F288" p="$5" br="$xl" space="$2">
                        <XStack ai="center" space="$2">
                            <Ionicons name="sparkles" size={24} color="#133F2E" />
                            <Text color="#133F2E" fontSize="$5" fontWeight="900">Weekly Analysis</Text>
                        </XStack>
                        <Text color="#133F2E" fontSize="$3" opacity={0.8}>
                            Based on your recent spending, here are some smart ways to optimize your budget.
                        </Text>
                    </YStack>

                    {/* Insights List */}
                    {loading ? (
                        <YStack h={200} ai="center" jc="center">
                            <Spinner size="large" color="#D0F288" />
                            <Text color="white" mt="$4" opacity={0.7}>Crunching numbers...</Text>
                        </YStack>
                    ) : (
                        insights.map((tip, index) => (
                            <InsightCard key={index} index={index} text={tip} />
                        ))
                    )}
                </YStack>
            </ScrollView>
        </YStack>
    );
}

function InsightCard({ text, index }: { text: string, index: number }) {
    return (
        <XStack bg="rgba(255,255,255,0.1)" p="$4" br="$lg" space="$3" ai="flex-start">
            <YStack h={30} w={30} bg="rgba(208, 242, 136, 0.2)" br="$full" ai="center" jc="center" mt={2}>
                <Text color="#D0F288" fontWeight="bold">{index + 1}</Text>
            </YStack>
            <Text color="white" fontSize="$4" f={1} lineHeight={22}>{text}</Text>
        </XStack>
    )
}
