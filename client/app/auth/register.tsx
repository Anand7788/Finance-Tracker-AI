import React, { useState } from 'react';
import { View } from 'react-native';
import { YStack, XStack, Input, Button, Text, Spinner } from 'tamagui';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useAuth } from '../../src/context/AuthContext';
import { Alert } from 'react-native';

export default function RegisterScreen() {
    const router = useRouter();
    const { registerWithEmail } = useAuth();

    // State
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [isLoading, setIsLoading] = useState(false);

    const handleRegister = async () => {
        // Validation
        if (!name || !email || !password || !confirmPassword) return Alert.alert('Missing Fields', 'Please fill in all details.');
        if (password.length < 6) return Alert.alert('Weak Password', 'Password must be at least 6 characters.');
        if (password !== confirmPassword) return Alert.alert('Mismatch', 'Passwords do not match.');

        setIsLoading(true);
        try {
            await registerWithEmail(name, email, password);
            // AuthContext state change triggers auto-redirect in _layout
        } catch (error: any) {
            Alert.alert('Registration Failed', error.message);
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
                        <Text color="white" fontSize="$9" fontWeight="900" mb="$2">Create Account</Text>
                        <Text color="$gray8" fontSize="$4" opacity={0.8}>Start managing your finances smarter</Text>
                    </Animated.View>

                    {/* Form */}
                    <Animated.View entering={FadeInDown.delay(400).duration(1000)}>
                        <YStack space="$4">

                            {/* Name Input */}
                            <XStack
                                ai="center"
                                bg="rgba(255,255,255,0.1)"
                                br={100} // Pill
                                px="$4"
                                h={56}
                                borderWidth={1}
                                borderColor="rgba(255,255,255,0.1)"
                            >
                                <Ionicons name="person-outline" size={20} color="#7B4DFF" />
                                <Input
                                    f={1}
                                    unstyled
                                    color="white"
                                    placeholder="Full Name"
                                    placeholderTextColor="rgba(255,255,255,0.4)"
                                    ml="$3"
                                    value={name}
                                    onChangeText={(text: any) => setName(text)}
                                />
                            </XStack>

                            {/* Email Input */}
                            <XStack
                                ai="center"
                                bg="rgba(255,255,255,0.1)"
                                br={100} // Pill
                                px="$4"
                                h={56}
                                borderWidth={1}
                                borderColor="rgba(255,255,255,0.1)"
                            >
                                <Ionicons name="mail-outline" size={20} color="#7B4DFF" />
                                <Input
                                    f={1}
                                    unstyled
                                    color="white"
                                    placeholder="Email"
                                    placeholderTextColor="rgba(255,255,255,0.4)"
                                    ml="$3"
                                    value={email}
                                    onChangeText={(text: any) => setEmail(text)}
                                    autoCapitalize="none"
                                />
                            </XStack>

                            {/* Password Input */}
                            <XStack
                                ai="center"
                                bg="rgba(255,255,255,0.1)"
                                br={100} // Pill
                                px="$4"
                                h={56}
                                borderWidth={1}
                                borderColor="rgba(255,255,255,0.1)"
                            >
                                <Ionicons name="lock-closed-outline" size={20} color="#7B4DFF" />
                                <Input
                                    f={1}
                                    unstyled
                                    color="white"
                                    placeholder="Password"
                                    placeholderTextColor="rgba(255,255,255,0.4)"
                                    ml="$3"
                                    value={password}
                                    onChangeText={(text: any) => setPassword(text)}
                                    secureTextEntry={!showPassword}
                                />
                                <Ionicons
                                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                                    size={20}
                                    color="rgba(255,255,255,0.6)"
                                    onPress={() => setShowPassword(!showPassword)}
                                />
                            </XStack>

                            {/* Confirm Password Input */}
                            <YStack space="$2">
                                <XStack
                                    ai="center"
                                    bg="rgba(255,255,255,0.1)"
                                    br={100} // Pill
                                    px="$4"
                                    h={56}
                                    borderWidth={1}
                                    borderColor="rgba(255,255,255,0.1)"
                                >
                                    <Ionicons name="lock-closed-outline" size={20} color="#7B4DFF" />
                                    <Input
                                        f={1}
                                        unstyled
                                        color="white"
                                        placeholder="Confirm Password"
                                        placeholderTextColor="rgba(255,255,255,0.4)"
                                        ml="$3"
                                        value={confirmPassword}
                                        onChangeText={(text: any) => setConfirmPassword(text)}
                                        secureTextEntry={!showPassword}
                                    />
                                </XStack>
                                <Text color="$gray8" fontSize="$3" ml="$2" opacity={0.8}>Minimum 6 characters</Text>
                            </YStack>

                            {/* Register Button */}
                            <Button
                                onPress={handleRegister}
                                h={56}
                                bg="#7B4DFF"
                                br={100}
                                mt="$2"
                                pressStyle={{ opacity: 0.9, bg: '#6d28d9' }}
                                disabled={isLoading}
                                borderWidth={0}
                            >
                                {isLoading ? <Spinner color="white" /> : <Text color="white" fontSize="$4" fontWeight="bold">Create Account</Text>}
                            </Button>

                            {/* Disabled Social Section */}
                            <XStack space="$4" mt="$2">
                                <Button f={1} bg="rgba(255,255,255,0.05)" borderColor="rgba(255,255,255,0.1)" borderWidth={1} h={56} br={100} opacity={0.5} disabled>
                                    <XStack space="$2" ai="center">
                                        <Ionicons name="logo-google" size={20} color="white" />
                                        <Text adjustsFontSizeToFit={true} numberOfLines={1} color="white">Google</Text>
                                    </XStack>
                                </Button>
                                <Button f={1} bg="rgba(255,255,255,0.05)" borderColor="rgba(255,255,255,0.1)" borderWidth={1} h={56} br={100} opacity={0.5} disabled>
                                    <XStack space="$2" ai="center">
                                        <Ionicons name="logo-apple" size={20} color="white" />
                                        <Text adjustsFontSizeToFit={true} numberOfLines={1} color="white">Apple</Text>
                                    </XStack>
                                </Button>
                            </XStack>

                            {/* Footer */}
                            <XStack jc="center" mt="$4" space="$2">
                                <Text mt={12} adjustsFontSizeToFit={true} numberOfLines={1} color="white" opacity={0.6}>Already have an account?</Text>
                                <Button bg="rgba(255,255,255,0.05)" borderColor="rgba(255,255,255,0.1)" borderWidth={1} h={40} br={100} opacity={0.8} onPress={() => router.push('/auth/login')}>
                                    <Text
                                        color="#d8b4fe"
                                        fontWeight="bold"

                                    >
                                        Log In
                                    </Text>
                                </Button>
                            </XStack>

                        </YStack>
                    </Animated.View>
                </YStack>
            </LinearGradient>
        </View>
    );
}
