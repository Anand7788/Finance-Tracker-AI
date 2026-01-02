import * as SecureStore from 'expo-secure-store';
import React, { useState, useEffect } from 'react';
import { View } from 'react-native';
import { YStack, XStack, Input, Button, Text, Spinner, Checkbox } from 'tamagui';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useAuth } from '../../src/context/AuthContext';
import { Alert } from 'react-native';

export default function LoginScreen() {
    const router = useRouter();
    const { loginWithEmail } = useAuth();

    // State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Load saved credentials on mount
    useEffect(() => {
        const loadCredentials = async () => {
            try {
                const savedEmail = await SecureStore.getItemAsync('REMEMBER_ME_EMAIL');
                const savedPassword = await SecureStore.getItemAsync('REMEMBER_ME_PASSWORD');
                if (savedEmail && savedPassword) {
                    setEmail(savedEmail);
                    setPassword(savedPassword);
                    setRememberMe(true);
                }
            } catch (error) {
                console.log('Error loading saved credentials:', error);
            }
        };
        loadCredentials();
    }, []);

    const handleLogin = async () => {
        if (!email || !password) return Alert.alert('Missing Fields', 'Please enter your email and password.');

        setIsLoading(true);
        try {
            await loginWithEmail(email, password);

            // Handle Remember Me logic *after* successful login
            if (rememberMe) {
                await SecureStore.setItemAsync('REMEMBER_ME_EMAIL', email);
                await SecureStore.setItemAsync('REMEMBER_ME_PASSWORD', password);
            } else {
                await SecureStore.deleteItemAsync('REMEMBER_ME_EMAIL');
                await SecureStore.deleteItemAsync('REMEMBER_ME_PASSWORD');
            }

            // AuthContext state change triggers auto-redirect in _layout
        } catch (error: any) {
            Alert.alert('Login Failed', error.message);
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
                        <Text color="white" fontSize="$9" fontWeight="900" mb="$2">Welcome Back</Text>
                        <Text color="$gray8" fontSize="$4" opacity={0.8}>Login to view your daily finance updates</Text>
                    </Animated.View>

                    {/* Form */}
                    <Animated.View entering={FadeInDown.delay(400).duration(1000)}>
                        <YStack space="$4">

                            {/* Email Input */}
                            <XStack
                                ai="center"
                                bg="rgba(255,255,255,0.1)"
                                br={100} // Pill shape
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
                                    placeholderTextColor={"rgba(255,255,255,0.4)" as any}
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
                                br={100} // Pill shape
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
                                    placeholderTextColor={"rgba(255,255,255,0.4)" as any}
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

                            {/* Remember & Forgot */}
                            <XStack jc="space-between" ai="center" px="$2">
                                <XStack space="$2" ai="center" onPress={() => setRememberMe(!rememberMe)}>
                                    <View style={{
                                        width: 20,
                                        height: 20,
                                        borderRadius: 6,
                                        borderWidth: 2,
                                        borderColor: rememberMe ? '#7B4DFF' : 'rgba(255,255,255,0.4)',
                                        backgroundColor: rememberMe ? '#7B4DFF' : 'transparent',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        {rememberMe && <Ionicons name="checkmark" size={14} color="white" />}
                                    </View>
                                    <Text color="white" fontSize="$3" opacity={0.8}>Remember Me</Text>
                                </XStack>
                                <Text color="#d8b4fe" fontWeight="bold" fontSize="$3" onPress={() => router.push('/auth/forgot-password')}>
                                    Forgot Password?
                                </Text>
                            </XStack>

                            {/* Login Button */}
                            <Button
                                onPress={handleLogin}
                                h={56}
                                bg="#7B4DFF"
                                br={100}
                                mt="$4"
                                pressStyle={{ opacity: 0.9, bg: '#6d28d9' }}
                                disabled={isLoading}
                                borderWidth={0}
                            >
                                {isLoading ? <Spinner color="white" /> : <Text color="white" fontSize="$4" fontWeight="bold">Log in</Text>}
                            </Button>

                            {/* Disabled Social Section */}
                            <XStack space="$4" mt="$2">
                                <Button f={1} bg="rgba(255,255,255,0.05)" borderColor="rgba(255,255,255,0.1)" borderWidth={1} h={56} br={100} opacity={0.5} disabled>
                                    <XStack space="$2" ai="center">
                                        <Ionicons name="logo-google" size={20} color="white" />
                                        <Text adjustsFontSizeToFit={true} numberOfLines={1} color="white">Google</Text>
                                    </XStack>
                                </Button>
                                {/* Apple intentionally omitted or can add similarly if requested, focusing on single disabled example for layout balance if preferred, but user prompt said "Social Section" generally. Adding Apple for symmetry if needed, but Prompt only explicitly listed Google under "Disabled social section". I'll add Apple to be safe for "Premium" feel symmetry. */}
                                <Button f={1} bg="rgba(255,255,255,0.05)" borderColor="rgba(255,255,255,0.1)" borderWidth={1} h={56} br={100} opacity={0.5} disabled>
                                    <XStack space="$2" ai="center">
                                        <Ionicons name="logo-apple" size={20} color="white" />
                                        <Text adjustsFontSizeToFit={true} numberOfLines={1} color="white">Apple</Text>
                                    </XStack>
                                </Button>
                            </XStack>

                            {/* Footer */}
                            <XStack jc="center" mt="$4" space="$2">
                                <Text mt={10} fontSize="$3.5" adjustsFontSizeToFit={true} numberOfLines={1} color="white" opacity={0.6}>Don't have an account?</Text>
                                <Button bg="rgba(255,255,255,0.05)" borderColor="rgba(255,255,255,0.1)" borderWidth={1} h={40} br={100} opacity={0.8} onPress={() => router.push('/auth/register')}>
                                    <Text
                                        color="#d8b4fe"
                                        fontWeight="bold"
                                    >
                                        Click here to register
                                    </Text>
                                </Button>
                            </XStack>

                        </YStack>
                    </Animated.View>
                </YStack>
            </LinearGradient >
        </View >
    );
}
