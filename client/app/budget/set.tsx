import React, { useState } from 'react';
import { YStack, XStack, Text, ScrollView, Button } from 'tamagui';
import { useRouter, useLocalSearchParams } from 'expo-router';
import api from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import { Alert } from 'react-native';
import { DarkScreenContainer } from '../../src/components/ui/DarkScreenContainer';
import { BackHeader } from '../../src/components/ui/BackHeader';
import { DarkInput } from '../../src/components/ui/DarkInput';
import { DarkButton } from '../../src/components/ui/DarkButton';
import { theme } from '../../src/constants/theme';

export default function SetBudgetScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const params = useLocalSearchParams();

    const [category, setCategory] = useState<string>(params.category as string || '');
    const [limit, setLimit] = useState<string>(params.limit as string || '');
    const [loading, setLoading] = useState(false);

    const isEditing = !!params.id;

    const handleSave = async () => {
        if (!category || !limit) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        try {
            setLoading(true);

            if (isEditing) {
                // Update
                await api.put(`/budgets/${params.id}`, { limit: parseFloat(limit) });
            } else {
                // Create
                await api.post('/budgets', {
                    user: user?._id,
                    category: category.trim(),
                    limit: parseFloat(limit)
                });
            }

            Alert.alert('Success', 'Budget saved successfully');
            router.back();
        } catch (error) {
            Alert.alert('Error', 'Failed to save budget');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <DarkScreenContainer useSafeArea px="$4" pt="$2" mt="$7">
            <BackHeader title={isEditing ? 'Edit Limit' : 'Set Budget'} />

            <YStack space="$4" mt="$4">
                <YStack space="$2">
                    <Text color={theme.textSecondary} ml="$2" fontWeight="600">Category Name</Text>
                    <DarkInput
                        placeholder="e.g. Food, Transport"
                        value={category}
                        onChangeText={setCategory}
                        editable={!isEditing}
                        opacity={isEditing ? 0.5 : 1}
                    />

                    {/* Quick Suggestions */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} mt="$2">
                        <XStack space="$2">
                            {['Food', 'Transport', 'Utilities', 'Shopping', 'Entertainment', 'Health'].map((cat) => (
                                <Button
                                    key={cat}
                                    size="$3"
                                    bg={category === cat ? theme.primaryAccent : theme.backgroundSecondary}
                                    onPress={() => setCategory(cat)}
                                    pressStyle={{ opacity: 0.8 }}
                                    br="$pill"
                                    borderWidth={1}
                                    borderColor="transparent"
                                >
                                    <Text color={category === cat ? 'white' : theme.textSecondary} fontWeight="600">{cat}</Text>
                                </Button>
                            ))}
                        </XStack>
                    </ScrollView>
                </YStack>

                <YStack space="$2">
                    <Text color={theme.textSecondary} ml="$2" fontWeight="600">Monthly Limit ($)</Text>
                    <DarkInput
                        placeholder="0.00"
                        value={limit}
                        onChangeText={setLimit}
                        keyboardType="numeric"
                    />
                </YStack>

                <DarkButton
                    text="Save Budget"
                    onPress={handleSave}
                    loading={loading}
                    mt="$4"
                />
            </YStack>
        </DarkScreenContainer>
    );
}
