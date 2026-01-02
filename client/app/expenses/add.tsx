import React, { useState, useEffect } from 'react';
import { YStack, XStack, Input, Button, Text, TextArea, Switch, ScrollView, Spinner, Label } from 'tamagui';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Alert } from 'react-native';
import { useAuth } from '../../src/context/AuthContext';
import { useExpenses } from '../../src/context/ExpenseContext';
import { normalizeExpense } from '../../src/utils/expenseNormalizer';
import { aiService } from '../../src/services/aiService';
import { parseNaturalExpense } from '../../src/utils/expenseParser';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../src/constants/theme';

export default function AddExpenseScreen() {
    const { id, duplicateId } = useLocalSearchParams();
    const router = useRouter();
    const { user } = useAuth();
    const { addExpense, updateExpense, expenses } = useExpenses();
    const [isNaturalLanguage, setIsNaturalLanguage] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [isParsing, setIsParsing] = useState(false);

    // Form State
    const [naturalInput, setNaturalInput] = useState('');
    const [amount, setAmount] = useState('');
    const [merchant, setMerchant] = useState('');
    const [category, setCategory] = useState('');
    const [notes, setNotes] = useState('');

    const [selectedDate, setSelectedDate] = useState(new Date());
    const [dateInput, setDateInput] = useState(() => {
        const d = new Date();
        return d.toISOString().slice(0, 10);
    });

    useEffect(() => {
        const timer = setTimeout(async () => {
            if (merchant.length > 2 && (!category || category === 'Uncategorized')) {
                const result = await aiService.categorize(merchant, parseFloat(amount) || 0);
                if (result.confidence > 0.7) setCategory(result.category);
            }
        }, 800);
        return () => clearTimeout(timer);
    }, [merchant, amount]);

    useEffect(() => {
        const targetId = id || duplicateId;
        if (targetId && expenses.length > 0) {
            const expenseToLoad = expenses.find(e => e._id === targetId);
            if (expenseToLoad) {
                setIsNaturalLanguage(false);
                setAmount(expenseToLoad.amount.toString());
                setMerchant(expenseToLoad.merchant);
                setCategory(expenseToLoad.category);
                setNotes(expenseToLoad.notes || '');
                const d = id ? new Date(expenseToLoad.date || expenseToLoad.createdAt || new Date()) : new Date();
                setSelectedDate(d);
                setDateInput(d.toISOString().split('T')[0]);
            }
        }
    }, [id, duplicateId, expenses]);

    const handleParse = async () => {
        if (!naturalInput) return;
        setIsParsing(true);
        try {
            const parsed = parseNaturalExpense(naturalInput);
            if (parsed.amount !== undefined) setAmount(parsed.amount.toString());
            if (parsed.merchant) setMerchant(parsed.merchant);
            if (parsed.category) setCategory(parsed.category);
            if (parsed.date) {
                const dateStr = parsed.date.toISOString().split('T')[0];
                setDateInput(dateStr);
                setSelectedDate(parsed.date);
            }
            setIsNaturalLanguage(false);
        } catch (error) {
            Alert.alert('Parser Error', 'Could not find an amount. Please enter manually.');
            setIsNaturalLanguage(false);
        } finally {
            setIsParsing(false);
        }
    };

    const handleSubmit = async () => {
        let finalDate = selectedDate;
        const parsedInput = new Date(dateInput);
        if (!isNaN(parsedInput.getTime())) finalDate = parsedInput;

        if (!amount || !merchant) return Alert.alert('Error', 'Amount and Merchant are required');

        setIsLoading(true);
        try {
            const normalized = normalizeExpense({
                amount: Number(amount),
                merchant: merchant.trim(),
                category: category || 'Uncategorized',
                date: finalDate,
                source: 'manual',
                notes: notes.trim() || undefined,
            });

            if (typeof id === 'string') {
                await updateExpense(id, normalized);
                Alert.alert('Success', 'Expense updated!');
            } else {
                await addExpense(normalized);
                Alert.alert('Success', 'Expense saved!');
            }
            router.back();
        } catch (error) {
            Alert.alert('Error', (error as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" backgroundColor={theme.backgroundPrimary}>
            <YStack f={1} p="$4" space="$5" pt="$8">

                {/* Header */}
                <XStack ai="center" jc="space-between">
                    <Text fontSize="$6" fontWeight="bold" color={theme.textPrimary}>{id ? 'Edit Expense' : 'Add Expense'}</Text>

                    {/* AI Toggle */}
                    <XStack ai="center" space="$2" bg={theme.cardBg} px="$3" py="$2" br={100} borderWidth={1} borderColor={theme.divider}>
                        <Text fontSize="$3" color={theme.textPrimary} fontWeight="600">AI Mode</Text>
                        <Switch
                            size="$3"
                            checked={isNaturalLanguage}
                            onCheckedChange={setIsNaturalLanguage}
                            backgroundColor={isNaturalLanguage ? theme.success : theme.backgroundSecondary}
                        >
                            <Switch.Thumb animation="quicker" backgroundColor="white" />
                        </Switch>
                    </XStack>
                </XStack>

                {isNaturalLanguage ? (
                    <YStack space="$4" marginTop="$6" p="$4" br={24} bg={theme.cardBg} borderWidth={1} borderColor={theme.divider}>
                        <XStack ai="center" space="$2" mb="$2">
                            <Ionicons name="sparkles" size={20} color={theme.success} />
                            <Text fontSize="$4" color={theme.textPrimary} fontWeight="600">Smart Input</Text>
                        </XStack>
                        <Text fontSize="$3" color={theme.textSecondary}>
                            Type naturally like "Spent ₹50 on groceries at Walmart"
                        </Text>
                        <TextArea
                            placeholder="e.g. Lunch at McDonald's ₹50"
                            placeholderTextColor={theme.textSecondary}
                            numberOfLines={4}
                            value={naturalInput}
                            onChangeText={setNaturalInput}
                            backgroundColor={theme.backgroundSecondary}
                            color={theme.textPrimary}
                            br={20}
                            borderColor={theme.divider}
                            borderWidth={1}
                            fontSize="$4"
                        />
                        <Button
                            onPress={handleParse}
                            disabled={isParsing}
                            bg={theme.success}
                            color="white"
                            fontWeight="bold"
                            size="$5"
                            br={100}
                            icon={isParsing ? <Spinner color="white" /> : <Ionicons name="arrow-forward" color="white" size={18} />}
                        >
                            {isParsing ? 'Parsing...' : 'Analyze with AI'}
                        </Button>
                    </YStack>
                ) : (
                    <YStack space="$4">
                        <YStack space="$2">
                            <Label color={theme.textSecondary} fontSize="$3" fontWeight="bold">Amount</Label>
                            <Input
                                placeholder="0.00"
                                placeholderTextColor={theme.textSecondary}
                                value={amount}
                                onChangeText={setAmount}
                                keyboardType="numeric"
                                bg={theme.cardBg} color={theme.textPrimary} borderColor={theme.divider} borderWidth={1}
                                fontSize="$5" fontWeight="bold" br={20} h={56}
                            />
                        </YStack>

                        <YStack space="$2">
                            <Label color={theme.textSecondary} fontSize="$3" fontWeight="bold">Merchant</Label>
                            <Input
                                placeholder="e.g. Starbucks"
                                placeholderTextColor={theme.textSecondary}
                                value={merchant}
                                onChangeText={setMerchant}
                                bg={theme.cardBg} color={theme.textPrimary} borderColor={theme.divider} borderWidth={1}
                                br={20} h={56}
                            />
                        </YStack>

                        <YStack space="$2">
                            <Label color={theme.textSecondary} fontSize="$3" fontWeight="bold">Category</Label>
                            <Input
                                placeholder="e.g. Food"
                                placeholderTextColor={theme.textSecondary}
                                value={category}
                                onChangeText={setCategory}
                                bg={theme.cardBg} color={theme.textPrimary} borderColor={theme.divider} borderWidth={1}
                                br={20} h={56}
                            />
                        </YStack>

                        <XStack space="$3">
                            <YStack f={1} space="$2">
                                <Label color={theme.textSecondary} fontSize="$3" fontWeight="bold">Date</Label>
                                <Input
                                    placeholder="YYYY-MM-DD"
                                    placeholderTextColor={theme.textSecondary}
                                    value={dateInput}
                                    onChangeText={(text) => {
                                        setDateInput(text);
                                        const isValidFormat = /^\d{4}-\d{2}-\d{2}$/.test(text);
                                        if (isValidFormat) {
                                            const parsed = new Date(text + 'T00:00:00');
                                            if (!isNaN(parsed.getTime())) setSelectedDate(parsed);
                                        }
                                    }}
                                    bg={theme.cardBg} color={theme.textPrimary} borderColor={theme.divider} borderWidth={1}
                                    br={20} h={56}
                                />
                            </YStack>
                        </XStack>

                        <YStack space="$2">
                            <Label color={theme.textSecondary} fontSize="$3" fontWeight="bold">Notes (Optional)</Label>
                            <Input
                                placeholder="Add any details..."
                                placeholderTextColor={theme.textSecondary}
                                value={notes}
                                onChangeText={setNotes}
                                bg={theme.cardBg} color={theme.textPrimary} borderColor={theme.divider} borderWidth={1}
                                br={20} h={56}
                            />
                        </YStack>

                        <Button
                            onPress={handleSubmit}
                            disabled={isLoading}
                            bg={theme.primaryAccent}
                            color="white"
                            fontWeight="bold"
                            size="$5"
                            mt="$4"
                            br={100}
                            pressStyle={{ opacity: 0.9 }}
                        >
                            {isLoading ? <Spinner color="white" /> : (id ? 'Update Expense' : 'Save Expense')}
                        </Button>
                    </YStack>
                )}

                <Button onPress={() => router.back()} bg={theme.danger} color="white" fontWeight="bold" mt="$2" w="$15" br={100} ml="$11">
                    Cancel
                </Button>
            </YStack>
        </ScrollView>
    );
}
