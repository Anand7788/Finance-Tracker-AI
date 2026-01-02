import React, { useState } from 'react';
import { YStack, XStack, Text, Button, ScrollView, Separator, Label, Switch } from 'tamagui';
import { useRouter } from 'expo-router';
import { useSettings } from '../../src/context/SettingsContext';
import { DarkScreenContainer } from '../../src/components/ui/DarkScreenContainer';
import { BackHeader } from '../../src/components/ui/BackHeader';
import { DarkInput } from '../../src/components/ui/DarkInput';
import { DarkButton } from '../../src/components/ui/DarkButton';
import { theme } from '../../src/constants/theme';
import { DarkCard } from '../../src/components/ui/DarkCard';

export default function SetIncomeScreen() {
    const router = useRouter();
    const { monthlyIncome, setMonthlyIncome, currencySymbol } = useSettings();
    const [amount, setAmount] = useState(monthlyIncome.toString());
    const [source, setSource] = useState('Salary');
    const [isRecurring, setIsRecurring] = useState(true);
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    const handleSave = async () => {
        const val = parseFloat(amount);
        if (!isNaN(val)) {
            await setMonthlyIncome(val);
            router.back();
        }
    };

    return (
        <DarkScreenContainer useSafeArea>
            <YStack px="$4" pt="$2">
                <BackHeader title="Monthly Income" />

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                    <YStack space="$6" mt="$4">
                        {/* Amount Input */}
                        <YStack space="$2">
                            <Label color={theme.textSecondary} fontSize="$3" fontWeight="600" ml="$2">AMOUNT</Label>
                            <DarkCard p="$0" overflow="hidden">
                                <XStack ai="center" px="$4" py="$2">
                                    <Text fontSize="$6" fontWeight="bold" color={theme.primaryAccent} mr="$2">{currencySymbol}</Text>
                                    <DarkInput
                                        f={1}
                                        unstyled
                                        bg="transparent"
                                        borderWidth={0}
                                        fontSize={32}
                                        fontWeight="bold"
                                        color={theme.textPrimary}
                                        keyboardType="numeric"
                                        value={amount}
                                        onChangeText={(text: any) => setAmount(text)}
                                        placeholder="0.00"
                                        h={60}
                                    />
                                </XStack>
                            </DarkCard>
                        </YStack>

                        {/* Month Selector */}
                        <YStack space="$2">
                            <Label color={theme.textSecondary} fontSize="$3" fontWeight="600" ml="$2">MONTH</Label>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                <XStack space="$3">
                                    {months.map((m, index) => (
                                        <Button
                                            key={m}
                                            size="$3"
                                            bg={selectedMonth === index ? theme.primaryAccent : theme.backgroundSecondary}
                                            onPress={() => setSelectedMonth(index)}
                                            br="$full"
                                            borderWidth={1}
                                            borderColor={selectedMonth === index ? theme.primaryAccent : 'transparent'}
                                        >
                                            <Text color={selectedMonth === index ? 'white' : theme.textSecondary} fontWeight="600">{m}</Text>
                                        </Button>
                                    ))}
                                </XStack>
                            </ScrollView>
                        </YStack>

                        {/* Source Selection */}
                        <YStack space="$2">
                            <Label color={theme.textSecondary} fontSize="$3" fontWeight="600" ml="$2">SOURCE</Label>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                <XStack space="$3">
                                    {['Salary', 'Business', 'Freelance', 'Investment', 'Other'].map((s) => (
                                        <Button
                                            key={s}
                                            size="$4"
                                            bg={source === s ? theme.primaryAccent : theme.backgroundSecondary}
                                            onPress={() => setSource(s)}
                                            br="$full"
                                            borderWidth={1}
                                            borderColor={source === s ? theme.primaryAccent : 'transparent'}
                                            pressStyle={{ opacity: 0.9 }}
                                        >
                                            <Text color={source === s ? 'white' : theme.textSecondary} fontWeight="600">{s}</Text>
                                        </Button>
                                    ))}
                                </XStack>
                            </ScrollView>
                        </YStack>

                        <Separator borderColor={theme.divider} />

                        {/* Recurring Toggle */}
                        <DarkCard p="$4">
                            <XStack jc="space-between" ai="center">
                                <YStack f={1} mr="$4">
                                    <Text fontSize="$4" fontWeight="bold" color={theme.textPrimary}>Recurring Income</Text>
                                    <Text fontSize="$3" color={theme.textSecondary} mt="$1">Automatically apply this income every month</Text>
                                </YStack>
                                <Switch size="$3" checked={isRecurring} onCheckedChange={setIsRecurring} bg={isRecurring ? theme.primaryAccent : theme.backgroundSecondary}>
                                    <Switch.Thumb animation="quick" bg="white" />
                                </Switch>
                            </XStack>
                        </DarkCard>

                    </YStack>
                </ScrollView>

                <YStack position="absolute" bottom={20} left={20} right={20}>
                    <DarkButton
                        text="Update Income"
                        onPress={handleSave}
                    />
                </YStack>
            </YStack>
        </DarkScreenContainer>
    );
}
