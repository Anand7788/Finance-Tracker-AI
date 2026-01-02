import { useEffect, useState } from 'react';
import { YStack, XStack, Text, Button, Spinner, ScrollView, View, Input, Separator } from 'tamagui';
import { TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { useExpenses } from '../../src/context/ExpenseContext';
import ExpenseList from '../../src/features/expenses/ExpenseList';
import { LinearGradient } from 'expo-linear-gradient';
import { useCurrency, useSettings } from '../../src/context/SettingsContext';
import { theme } from '../../src/constants/theme';

export default function HomeScreen() {
    const { user, loading } = useAuth();
    const { summary } = useExpenses();
    const router = useRouter();
    const { currencySymbol: symbol, hideValues, setHideValues, setMonthlyIncome } = useSettings();

    // Local State for Income Modal
    const [showIncomeModal, setShowIncomeModal] = useState(false);
    const [incomeInput, setIncomeInput] = useState('');

    useEffect(() => {
        if (!loading && !user) {
            router.replace('/auth/welcome');
        }
    }, [user, loading]);

    // Handle Income Update
    const handleSaveIncome = async () => {
        const amount = parseFloat(incomeInput);
        if (!isNaN(amount)) {
            await setMonthlyIncome(amount);
            setShowIncomeModal(false);
        }
    };

    // Helper to mask values
    const displayValue = (val: number) => {
        return hideValues ? '****' : `${symbol}${val.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    };

    if (loading) {
        return (
            <YStack f={1} ai="center" jc="center" bg={theme.backgroundPrimary}>
                <Spinner size="large" color={theme.primaryAccent} />
            </YStack>
        );
    }

    if (!user) return null;

    return (
        <ScrollView backgroundColor={theme.backgroundPrimary} contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}>
            <YStack f={1} p="$4" pt="$8" space="$5">

                {/* Header */}
                <XStack jc="space-between" ai="center">
                    <XStack space="$3" ai="center">
                        <Button
                            circular
                            size="$3"
                            bg={theme.cardBg}
                            chromeless
                            pressStyle={{ scale: 0.95, opacity: 0.8 }}
                            icon={<Ionicons name="grid-outline" size={20} color={theme.primaryAccent} />}
                            onPress={() => router.push('/(tabs)/analytics')}
                        />
                        <Text fontSize="$6" fontWeight="bold" color={theme.textPrimary}>Home</Text>
                    </XStack>
                    <Button
                        circular
                        size="$3"
                        chromeless
                        bg={theme.cardBg}
                        pressStyle={{ scale: 0.95, opacity: 0.8 }}
                        icon={<Ionicons name="notifications-outline" size={24} color={theme.textSecondary} />}
                        onPress={() => router.push('/notifications')}
                    />
                </XStack>

                {/* Gradient Balance Card */}
                <LinearGradient
                    colors={[theme.primaryAccent, '#2e026d']} // Purple to Dark Purple
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{ borderRadius: 28, padding: 24, shadowColor: theme.primaryAccent, shadowOpacity: 0.3, shadowRadius: 15, shadowOffset: { width: 0, height: 8 }, elevation: 10 }}
                >
                    <YStack space="$4">
                        {/* Card Header: Title + Eye */}
                        <XStack jc="space-between" ai="flex-start">
                            <YStack>
                                <XStack ai="center" space="$2">
                                    <Text color="white" fontSize="$3" fontWeight="600" opacity={0.8}>Available Balance</Text>
                                    <Button
                                        chromeless
                                        size="$2"
                                        p={0}
                                        icon={<Ionicons name={hideValues ? "eye-off-outline" : "eye-outline"} size={20} color="white" />}
                                        onPress={() => setHideValues(!hideValues)}
                                    />
                                </XStack>
                                {/* Balance Value */}
                                <Text color="white" fontSize={36} fontWeight="900" mt="$1">
                                    {displayValue(summary.totalBalance)}
                                </Text>
                            </YStack>
                        </XStack>

                        {/* This Month Section */}
                        <YStack space="$3">
                            <Text color="white" fontSize="$3" fontWeight="600" opacity={0.8}>This Month</Text>
                            <XStack jc="space-between">
                                {/* Income Action */}
                                <Button
                                    unstyled
                                    onPress={() => router.push('/income/set')}
                                    pressStyle={{ opacity: 0.7, scale: 0.98 }}
                                >
                                    <YStack bg="rgba(255,255,255,0.1)" p="$3" br="$4" minWidth="48%">
                                        <XStack space="$2" ai="center" mb="$1">
                                            <YStack bg="rgba(0,255,0,0.2)" p="$1.5" br="$full">
                                                <Ionicons name="arrow-down" size={12} color="#4ADE80" />
                                            </YStack>
                                            <Text color="white" fontSize="$3" fontWeight="600">Income</Text>
                                        </XStack>
                                        <Text color="white" fontSize="$5" fontWeight="bold">
                                            {displayValue(summary.totalIncome)}
                                        </Text>
                                    </YStack>
                                </Button>

                                {/* Expenses Action */}
                                <Button
                                    unstyled
                                    onPress={() => router.push('/(tabs)/analytics')}
                                    pressStyle={{ opacity: 0.7, scale: 0.98 }}
                                >
                                    <YStack bg="rgba(255,255,255,0.1)" p="$3" br="$4" minWidth="48%">
                                        <XStack space="$2" ai="center" mb="$1">
                                            <YStack bg="rgba(255,0,0,0.2)" p="$1.5" br="$full">
                                                <Ionicons name="arrow-up" size={12} color="#F87171" />
                                            </YStack>
                                            <Text color="white" fontSize="$3" fontWeight="600">Expenses</Text>
                                        </XStack>
                                        <Text color="white" fontSize="$5" fontWeight="bold">
                                            {displayValue(summary.totalSpending)}
                                        </Text>
                                    </YStack>
                                </Button>
                            </XStack>
                        </YStack>
                    </YStack>
                </LinearGradient>

                {/* Transactions Header */}
                <XStack jc="space-between" ai="flex-end" mt="$2">
                    <Text fontSize="$5" fontWeight="bold" color={theme.textPrimary}>Recent Transactions</Text>
                    <Button chromeless p={0} onPress={() => router.push('/(tabs)/budget')}>
                        <Text fontSize="$3" color={theme.secondaryAccent} fontWeight="600">See All</Text>
                    </Button>
                </XStack>

                {/* Recent Activity List */}
                <ExpenseList />

            </YStack>

            {/* Income Management Modal - Themed */}
            <Modal visible={showIncomeModal} transparent animationType="fade">
                <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center' }} activeOpacity={1} onPress={() => setShowIncomeModal(false)}>
                    <TouchableOpacity activeOpacity={1} style={{ width: '85%' }}>
                        <YStack bg={theme.cardBg} p="$5" br={24} space="$4" borderWidth={1} borderColor={theme.divider}>
                            <Text fontSize="$5" fontWeight="bold" textAlign="center" color={theme.textPrimary}>Set Monthly Income</Text>
                            <Separator borderColor={theme.divider} />
                            <Text fontSize="$3" color={theme.textSecondary} textAlign="center">
                                Enter your expected monthly income.
                            </Text>
                            <View bg={theme.backgroundSecondary} h={56} br={100} jc="center" px="$4" borderWidth={1} borderColor={theme.divider}>
                                <Input
                                    unstyled
                                    f={1}
                                    placeholder="0.00"
                                    placeholderTextColor="rgba(255,255,255,0.3)"
                                    keyboardType="numeric"
                                    fontSize="$5"
                                    fontWeight="600"
                                    color="white"
                                    value={incomeInput}
                                    onChangeText={setIncomeInput}
                                />
                            </View>
                            <Button bg={theme.primaryAccent} color="white" fontWeight="bold" size="$4" br={100} onPress={handleSaveIncome}>
                                Save Income
                            </Button>
                        </YStack>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>
        </ScrollView>
    );
}
