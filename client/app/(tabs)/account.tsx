import React, { useState } from 'react';
import { YStack, XStack, Text, ScrollView, Button, Switch, Separator, Sheet, View } from 'tamagui';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Alert, Modal, TouchableOpacity, Image } from 'react-native';
import { useAuth } from '../../src/context/AuthContext';
import { useSettings } from '../../src/context/SettingsContext';
import * as LocalAuthentication from 'expo-local-authentication';
import { theme } from '../../src/constants/theme';

export default function AccountScreen() {
    const router = useRouter();
    const { user, logout } = useAuth();
    const {
        isBiometricEnabled,
        setIsBiometricEnabled,
        currency,
        setCurrency
    } = useSettings();

    const [isDarkMode] = useState(true);
    const [showCurrencyModal, setShowCurrencyModal] = useState(false);

    const toggleBiometric = async (val: boolean) => {
        try {
            const hasHardware = await LocalAuthentication.hasHardwareAsync();
            const isEnrolled = await LocalAuthentication.isEnrolledAsync();

            if (!hasHardware || !isEnrolled) {
                Alert.alert(
                    "Biometrics Unavailable",
                    "Your device does not support biometric authentication or no biometrics are enrolled."
                );
                if (val) return;
            }
            await setIsBiometricEnabled(val);
        } catch (error) {
            console.error("Biometric toggle error", error);
            Alert.alert("Error", "Failed to update biometric settings.");
        }
    };

    const handleSignOut = async () => {
        Alert.alert(
            "Sign Out",
            "Are you sure you want to sign out?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Sign Out",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await logout();
                        } catch (error) {
                            console.error(error);
                        }
                    }
                }
            ]
        );
    };

    return (
        <YStack f={1} bg={theme.backgroundPrimary}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

                {/* 1. Header Section */}
                <LinearGradient
                    colors={[theme.primaryAccent, '#2e026d']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{ paddingTop: 60, paddingBottom: 40, paddingHorizontal: 20, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}
                >
                    <YStack ai="center" space="$3">
                        <YStack
                            w={80} h={80}
                            bg="rgba(255,255,255,0.1)"
                            br={100}
                            ai="center"
                            jc="center"
                            borderWidth={1}
                            borderColor="rgba(255,255,255,0.2)"
                            overflow="hidden"
                        >
                            {user?.avatar ? (
                                <Image source={{ uri: user.avatar }} style={{ width: '100%', height: '100%' }} />
                            ) : (
                                <Ionicons name="person" size={40} color="rgba(255,255,255,0.8)" />
                            )}
                        </YStack>
                        <YStack ai="center" space="$1">
                            <Text color="white" fontSize="$6" fontWeight="bold">{user?.name || "User Name"}</Text>
                            <Text color="rgba(255,255,255,0.6)" fontSize="$3">{user?.email || "user@example.com"}</Text>
                        </YStack>
                    </YStack>
                </LinearGradient>

                {/* Content Container */}
                <YStack px="$4" mt="$4" space="$5">

                    {/* 2. Account Section */}
                    <Section title="Account">
                        <MenuItem
                            icon="person-outline"
                            label="Profile"
                            onPress={() => router.push('/account/profile')}
                        />
                        <MenuItem
                            icon="bar-chart-outline"
                            label="Spend Analysis"
                            onPress={() => router.push('/(tabs)/analytics')}
                        />
                        <MenuItem
                            icon="wallet-outline"
                            label="Budgets"
                            onPress={() => router.push('/(tabs)/budget')}
                        />
                    </Section>

                    {/* 3. Preferences Section */}
                    <Section title="Preferences">
                        <MenuItem
                            icon="moon-outline"
                            label="Dark Mode"
                            rightElement={<Switch size="$2" checked={isDarkMode} onCheckedChange={() => { }} disabled bg={theme.primaryAccent} />}
                        />
                        <MenuItem
                            icon="cash-outline"
                            label="Default Currency"
                            value={currency}
                            onPress={() => setShowCurrencyModal(true)}
                            rightElement={<Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />}
                        />
                    </Section>

                    {/* 4. Security Section */}
                    <Section title="Security">
                        <MenuItem
                            icon="finger-print-outline"
                            label="Biometric Login"
                            onPress={() => toggleBiometric(!isBiometricEnabled)}
                            rightElement={<Switch size="$2" checked={isBiometricEnabled} onCheckedChange={toggleBiometric} bg={isBiometricEnabled ? theme.primaryAccent : theme.backgroundSecondary} />}
                        />
                        <MenuItem
                            icon="log-out-outline"
                            label="Sign Out"
                            onPress={handleSignOut}
                            textColor={theme.danger}
                            iconColor={theme.danger}
                            hideChevron
                            showBorder={false}
                        />
                    </Section>

                    {/* 5. Support Section */}
                    <Section title="Support">
                        <MenuItem
                            icon="help-circle-outline"
                            label="Help & Support"
                        />
                        <MenuItem
                            icon="information-circle-outline"
                            label="About"
                            value="v1.0.0"
                            showBorder={false}
                        />
                    </Section>

                </YStack>
            </ScrollView>

            {/* Currency Picker Modal */}
            <Modal visible={showCurrencyModal} transparent animationType="slide">
                <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' }} onPress={() => setShowCurrencyModal(false)}>
                    <YStack bg={theme.cardBg} borderTopLeftRadius={24} borderTopRightRadius={24} p="$5" space="$4">
                        <Text fontSize="$4" fontWeight="bold" textAlign="center" color={theme.textPrimary}>Select Currency</Text>
                        <Separator borderColor={theme.divider} />
                        {['USD', 'EUR', 'GBP', 'INR', 'JPY'].map((curr) => (
                            <TouchableOpacity key={curr} onPress={() => { setCurrency(curr as any); setShowCurrencyModal(false); }}>
                                <XStack p="$3" jc="space-between" ai="center" bg={currency === curr ? 'rgba(123, 77, 255, 0.1)' : 'transparent'} br="$4">
                                    <Text fontSize="$4" fontWeight={currency === curr ? "700" : "400"} color={currency === curr ? theme.primaryAccent : theme.textPrimary}>{curr}</Text>
                                    {currency === curr && <Ionicons name="checkmark" size={20} color={theme.primaryAccent} />}
                                </XStack>
                            </TouchableOpacity>
                        ))}
                    </YStack>
                </TouchableOpacity>
            </Modal>
        </YStack>
    );
}

// Reusable Components matching Dark Theme
function Section({ title, children }: { title: string, children: React.ReactNode }) {
    return (
        <YStack space="$2">
            <Text fontSize="$3" fontWeight="600" color={theme.textSecondary} ml="$2" textTransform="uppercase" opacity={0.8}>{title}</Text>
            <YStack bg={theme.cardBg} br={24} overflow="hidden" borderWidth={1} borderColor={theme.divider}>
                {children}
            </YStack>
        </YStack>
    );
}

function MenuItem({
    icon,
    label,
    value,
    rightElement,
    onPress,
    showBorder = true,
    textColor = "white",
    iconColor = theme.primaryAccent,
    hideChevron = false
}: any) {
    return (
        <Button
            unstyled
            onPress={onPress}
            disabled={!onPress}
            pressStyle={{ opacity: 0.7, bg: theme.backgroundSecondary }}
            w="100%"
        >
            <YStack bg={theme.cardBg} px="$4" py="$3.5" w="100%">
                <XStack ai="center" w="100%" jc="space-between">
                    <XStack ai="center" space="$3" f={1} mr="$2" style={{ maxWidth: '70%' }}>
                        <YStack w={32} h={32} bg="rgba(123, 77, 255, 0.1)" br="$full" ai="center" jc="center">
                            <Ionicons name={icon as any} size={18} color={iconColor} />
                        </YStack>
                        <Text fontSize="$4" fontWeight="500" color={textColor} numberOfLines={1} ellipsizeMode="tail">
                            {label}
                        </Text>
                    </XStack>
                    <XStack ai="center" space="$0" style={{ minWidth: 50, justifyContent: 'flex-end' }}>
                        {value && (
                            <Text fontSize="$3.5" color="#9CA3AF" adjustsFontSizeToFit={true} style={{ flexShrink: 0 }}>
                                {value}
                            </Text>
                        )}
                        {rightElement && (
                            <View>{rightElement}</View>
                        )}
                        {(!rightElement && !value && !hideChevron) && (
                            <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
                        )}
                    </XStack>
                </XStack>
                {showBorder && <Separator borderColor={theme.divider} mt="$3.5" />}
            </YStack>
        </Button>
    );
}
