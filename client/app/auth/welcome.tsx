import React from 'react';
import { View } from 'react-native';
import { YStack, XStack, Button, Text } from 'tamagui';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

export default function WelcomeScreen() {
    const router = useRouter();

    return (
        <View style={{ flex: 1 }}>
            <LinearGradient
                colors={['#2e026d', '#151515', '#000000']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 0.8 }}
                style={{ flex: 1 }}
            >
                <YStack f={1} jc="center" ai="center" px="$6" space="$6" mt={190}>

                    {/* Abstract Illustration Placeholder */}
                    <Animated.View entering={FadeInUp.delay(200).duration(1000)} style={{ alignItems: 'center' }}>
                        <Ionicons name="pie-chart" size={120} color="#7B4DFF" style={{ opacity: 0.8 }} />
                        <Ionicons name="trending-up" size={60} color="#d8b4fe" style={{ position: 'absolute', bottom: -20, right: -20, opacity: 0.6 }} />
                    </Animated.View>

                    {/* Text Content */}
                    <Animated.View entering={FadeInUp.delay(400).duration(1000)} style={{ alignItems: 'center' }}>
                        <Text
                            color="white"
                            fontSize="$9"
                            fontWeight="900"
                            textAlign="center"
                            mb="$3"
                            lineHeight="$9"
                        >
                            Welcome to the world of Finance
                        </Text>
                        <Text
                            color="$gray8"
                            fontSize="$4"
                            textAlign="center"
                            opacity={0.8}
                            px="$4"
                        >
                            Track expenses, manage budgets, and gain insights effectively.
                        </Text>
                    </Animated.View>

                    {/* Buttons */}
                    <Animated.View entering={FadeInDown.delay(600).duration(1000)} style={{ width: '100%', gap: 16 }}>
                        <Button
                            onPress={() => router.push('/auth/register')}
                            h={56}
                            bg="#7B4DFF"
                            br={100}
                            pressStyle={{ opacity: 0.9, bg: '#6d28d9' }}
                            borderWidth={0}
                        >
                            <Text color="white" fontSize="$4" fontWeight="bold">Continue with Email</Text>
                        </Button>

                        <XStack ai="center" mt={5}>
                            <Text ml={40} adjustsFontSizeToFit={true} numberOfLines={1}
                                color="white"
                                fontSize="$3.5"
                                opacity={0.6}
                            >
                                Already have an account?
                            </Text>
                            <Button bg="rgba(255,255,255,0.05)" borderColor="rgba(255,255,255,0.1)" borderWidth={1} h={40} br={100} opacity={0.8} onPress={() => router.push('/auth/login')}>
                                <Text
                                    ml={5}
                                    color="#d8b4fe"
                                    fontSize="$3.5"
                                    fontWeight="bold"
                                >
                                    Log In
                                </Text>
                            </Button>
                        </XStack>
                    </Animated.View>

                </YStack>
            </LinearGradient>
        </View>
    );
}
