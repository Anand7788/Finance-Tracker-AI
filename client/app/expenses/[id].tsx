import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { YStack, XStack, Text, Button, Spinner, ScrollView } from 'tamagui';
import { Ionicons } from '@expo/vector-icons';
import { Alert } from 'react-native';
import { useExpenses } from '../../src/context/ExpenseContext';
import { Expense } from '../../src/types/Expense';
import { theme } from '../../src/constants/theme';

export default function ExpenseDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { expenses, deleteExpense } = useExpenses();
    const [expense, setExpense] = useState<Expense | null>(null);

    useEffect(() => {
        if (id && expenses.length > 0) {
            const found = expenses.find(e => e._id === id);
            setExpense(found || null);
        }
    }, [id, expenses]);

    if (!expense) {
        return (
            <YStack f={1} ai="center" jc="center" bg={theme.backgroundPrimary} space="$4">
                <Text color={theme.textSecondary}>Expense not found</Text>
                <Button onPress={() => router.back()} bg={theme.cardBg} color={theme.textPrimary}>Go Back</Button>
            </YStack>
        );
    }

    const handleDelete = () => {
        Alert.alert(
            "Delete Expense",
            "Are you sure?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        if (typeof id === 'string') {
                            await deleteExpense(id);
                            router.back();
                        }
                    }
                }
            ]
        );
    };

    return (
        <YStack f={1} bg={theme.backgroundPrimary} pt="$8" px="$4">
            {/* Header */}
            <XStack ai="center" jc="space-between" mb="$6">
                <Button
                    circular
                    size="$3"
                    bg={theme.cardBg}
                    chromeless
                    icon={<Ionicons name="arrow-back" size={24} color={theme.primaryAccent} />}
                    onPress={() => router.back()}
                />
                <Text fontSize="$6" fontWeight="bold" color={theme.textPrimary}>Details</Text>
                <XStack space="$2">
                    <Button
                        circular
                        size="$3"
                        bg={theme.cardBg}
                        chromeless
                        icon={<Ionicons name="copy-outline" size={24} color={theme.textPrimary} />}
                        onPress={() => router.push({ pathname: '/expenses/add', params: { duplicateId: expense._id } })}
                    />
                    <Button
                        circular
                        size="$3"
                        bg={theme.cardBg}
                        chromeless
                        icon={<Ionicons name="create-outline" size={24} color={theme.textPrimary} />}
                        onPress={() => router.push({ pathname: '/expenses/add', params: { id: expense._id } })}
                    />
                </XStack>
            </XStack>

            <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Main Card */}
                <YStack bg={theme.cardBg} p="$6" br={24} space="$4" ai="center" borderWidth={1} borderColor={theme.divider}>
                    <YStack h={80} w={80} br="$full" bg="rgba(123, 77, 255, 0.1)" ai="center" jc="center" mb="$2">
                        <Ionicons name="receipt-outline" size={40} color={theme.primaryAccent} />
                    </YStack>

                    <Text fontSize={32} fontWeight="900" color={theme.textPrimary}>${expense.amount.toFixed(2)}</Text>
                    <Text fontSize="$5" color={theme.textSecondary} fontWeight="600">{expense.merchant}</Text>

                    <XStack space="$2" mt="$2">
                        <Button size="$2" br="$full" bg="rgba(123, 77, 255, 0.1)" disabled>
                            <Text color={theme.primaryAccent} fontSize="$2" fontWeight="bold">{expense.category}</Text>
                        </Button>
                        <Button size="$2" br="$full" bg={theme.backgroundSecondary} disabled>
                            <Text color={theme.textSecondary} fontSize="$2">{expense.source}</Text>
                        </Button>
                    </XStack>
                </YStack>

                {/* Info List */}
                <YStack mt="$6" space="$1">
                    <InfoRow label="Date" value={new Date(expense.date || expense.createdAt || new Date()).toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} />
                    <InfoRow label="Time" value={new Date(expense.date || expense.createdAt || new Date()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} />
                    <InfoRow label="Transaction ID" value={expense._id.slice(-8).toUpperCase()} />
                    {expense.notes && <InfoRow label="Notes" value={expense.notes} />}
                </YStack>

                {/* Delete Button */}
                <Button
                    mt="$8"
                    bg={theme.danger}
                    color="white"
                    fontWeight="bold"
                    size="$5"
                    br={100}
                    icon={<Ionicons name="trash-outline" size={20} color="white" />}
                    onPress={handleDelete}
                >
                    Delete Expense
                </Button>
            </ScrollView>
        </YStack>
    );
}

function InfoRow({ label, value }: { label: string, value: string }) {
    return (
        <XStack jc="space-between" p="$4" bg={theme.cardBg} br={20} mb="$2" borderWidth={1} borderColor={theme.divider}>
            <Text color={theme.textSecondary}>{label}</Text>
            <Text fontWeight="600" color={theme.textPrimary}>{value}</Text>
        </XStack>
    );
}
