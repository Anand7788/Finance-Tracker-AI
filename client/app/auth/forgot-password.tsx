import React, { useState } from 'react';
import { View } from 'react-native';
import { YStack, XStack, Input, Button, Text, Spinner } from 'tamagui';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { auth } from '../../src/config/firebase'; // Direct firebase auth usage for reset
import { Alert } from 'react-native';

export default function ForgotPasswordScreen() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleReset = async () => {
        if (!email) return Alert.alert('Error', 'Please enter your email.');

        setIsLoading(true);
        try {
            await auth.sendPasswordResetEmail(email);
            Alert.alert('Email Sent', 'Check your inbox for password reset instructions.', [
                { text: 'OK', onPress: () => router.back() }
            ]);
        } catch (error: any) {
            Alert.alert('Error', error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={{ flex: 1 }}>
            <LinearGradient
                colors={['#2e026d', '#151515', '#000000']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 0.8 }}
                style={{ flex: 1 }}
            >
                <YStack f={1} jc="center" px="$5" space="$5">

                    {/* Header */}
                    <Animated.View entering={FadeInUp.delay(200).duration(1000)}>
                        <Button
                            icon={<Ionicons name="arrow-back" size={24} color="white" />}
                            unstyled
                            onPress={() => router.back()}
                            mb="$4"
                        />
                        <Text color="white" fontSize="$9" fontWeight="900" mb="$2">Forgot Password?</Text>
                        <Text color="$gray8" fontSize="$4" opacity={0.8}>Enter your email to receive reset instructions</Text>
                    </Animated.View>

                    {/* Form */}
                    <Animated.View entering={FadeInDown.delay(400).duration(1000)}>
                        <YStack space="$4">

                            {/* Email Input */}
                            <YStack space="$2">
                                <Text color="white" fontSize="$3" opacity={0.8} ml="$2">Email</Text>
                                <XStack
                                    ai="center"
                                    bg="rgba(255,255,255,0.1)"
                                    br={100}
                                    px="$4"
                                    h={56}
                                    borderWidth={1}
                                    borderColor="rgba(255,255,255,0.1)"
                                >
                                    <Ionicons name="mail-outline" size={20} color="#a78bfa" />
                                    <Input
                                        f={1}
                                        unstyled
                                        color="white"
                                        placeholder="Enter your email"
                                        placeholderTextColor="rgba(255,255,255,0.4)"
                                        ml="$3"
                                        value={email}
                                        onChangeText={setEmail}
                                        autoCapitalize="none"
                                        keyboardType="email-address"
                                    />
                                </XStack>
                            </YStack>

                            {/* Reset Button */}
                            <Button
                                onPress={handleReset}
                                h={56}
                                bg="#7c3aed"
                                br={100}
                                mt="$4"
                                pressStyle={{ opacity: 0.9, bg: '#6d28d9' }}
                                disabled={isLoading}
                                borderWidth={0}
                            >
                                {isLoading ? <Spinner color="white" /> : <Text color="white" fontSize="$4" fontWeight="bold">Send Reset Link</Text>}
                            </Button>

                        </YStack>
                    </Animated.View>
                </YStack>
            </LinearGradient>
        </View>
    );
}
