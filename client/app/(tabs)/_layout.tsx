import { Tabs, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { StyleSheet, TouchableOpacity, Dimensions, Platform, Vibration } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    runOnJS,
    interpolateColor,
    useDerivedValue
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useEffect } from 'react';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TAB_BAR_WIDTH = SCREEN_WIDTH * 0.9;
const TAB_WIDTH = TAB_BAR_WIDTH / 5;

// Context-aware capsule tints (subtle lime variations)
const CAPSULE_TINTS = {
    0: '#7c3aed', // Home - Default lime
    1: '#7c3aed', // Reports - Slightly cooler
    2: '#7c3aed', // Create - Default (keep primary)
    3: '#7c3aed', // Budgets - Slightly muted
    4: '#7c3aed', // Account - Neutral lime
};

const VELOCITY_THRESHOLD = 500; // px/s for directional snap

const FloatingTabBar = ({ state, descriptors, navigation }: any) => {
    const insets = useSafeAreaInsets();
    const translateX = useSharedValue(state.index * TAB_WIDTH);
    const startX = useSharedValue(0);
    const lastCrossedIndex = useSharedValue(state.index); // Track for haptic

    // Update indicator position when index changes
    useEffect(() => {
        translateX.value = withSpring(state.index * TAB_WIDTH, {
            damping: 15,
            stiffness: 150,
        });
        lastCrossedIndex.value = state.index;
    }, [state.index]);

    // Navigate to calculated index
    const navigateToIndex = (targetIndex: number) => {
        if (targetIndex >= 0 && targetIndex < state.routes.length && targetIndex !== state.index) {
            const route = state.routes[targetIndex];
            navigation.navigate(route.name);
        }
    };

    // Trigger subtle haptic tick (iOS-style)
    const triggerHapticTick = () => {
        if (Platform.OS === 'ios') {
            Vibration.vibrate(10); // Very light tap
        } else {
            Vibration.vibrate(5); // Even lighter on Android
        }
    };

    // INSTANT tap-and-slide gesture (no hold required)
    // Touch ANYWHERE on pill → drag immediately → release to snap
    const panGesture = Gesture.Pan()
        .activeOffsetX([-10, 10])  // Activate on 10px horizontal movement
        .failOffsetY([-20, 20])    // Allow vertical drift up to 20px
        .enableTrackpadTwoFingerGesture(true)
        .hitSlop({ top: 10, bottom: 10, left: 10, right: 10 })  // Generous hit area
        .onStart(() => {
            startX.value = translateX.value;
        })
        .onUpdate((event) => {
            // Capsule follows finger in real-time
            const newX = startX.value + event.translationX;
            const clampedX = Math.max(0, Math.min(newX, TAB_WIDTH * (state.routes.length - 1)));
            translateX.value = clampedX;

            // HAPTIC TICK: Check if crossing tab boundary during slide
            const currentTabIndex = Math.round(clampedX / TAB_WIDTH);
            if (currentTabIndex !== lastCrossedIndex.value) {
                lastCrossedIndex.value = currentTabIndex;
                runOnJS(triggerHapticTick)();
            }
        })
        .onEnd((event) => {
            // VELOCITY-BASED SNAP
            const velocity = event.velocityX;
            const currentPosition = translateX.value;
            const currentIndex = currentPosition / TAB_WIDTH;

            let targetIndex: number;

            // High velocity → snap in direction of swipe
            if (Math.abs(velocity) > VELOCITY_THRESHOLD) {
                if (velocity > 0) {
                    // Swiping right → go to next tab
                    targetIndex = Math.ceil(currentIndex);
                } else {
                    // Swiping left → go to previous tab
                    targetIndex = Math.floor(currentIndex);
                }
            } else {
                // Low velocity → snap to nearest
                targetIndex = Math.round(currentIndex);
            }

            const clampedIndex = Math.max(0, Math.min(targetIndex, state.routes.length - 1));

            translateX.value = withSpring(clampedIndex * TAB_WIDTH, {
                damping: 15,
                stiffness: 150,
            });

            runOnJS(navigateToIndex)(clampedIndex);
        });

    // Animated styles
    const animatedStyle = useAnimatedStyle(() => {
        // CONTEXT-AWARE TINT: Interpolate capsule color based on position
        const backgroundColor = interpolateColor(
            translateX.value,
            [0, TAB_WIDTH, TAB_WIDTH * 2, TAB_WIDTH * 3, TAB_WIDTH * 4],
            [
                CAPSULE_TINTS[0], // Home
                CAPSULE_TINTS[1], // Reports
                CAPSULE_TINTS[2], // Create
                CAPSULE_TINTS[3], // Budgets
                CAPSULE_TINTS[4], // Account
            ]
        );

        return {
            transform: [{ translateX: translateX.value }],
            backgroundColor,
        };
    });

    return (
        <GestureDetector gesture={panGesture}>
            <View style={[styles.container, { bottom: insets.bottom + 10 }]}>
                <BlurView
                    tint="dark"
                    intensity={Platform.OS === 'ios' ? 25 : 50}
                    experimentalBlurMethod="dimezisBlurView"
                    style={styles.blurView}
                >
                    {/* Active Indicator Capsule */}
                    <Animated.View style={[styles.activeIndicator, animatedStyle]} />

                    <View style={styles.tabsContainer}>
                        {state.routes.map((route: any, index: number) => {
                            const { options } = descriptors[route.key];
                            const label = options.tabBarLabel !== undefined
                                ? options.tabBarLabel
                                : options.title !== undefined
                                    ? options.title
                                    : route.name;

                            const isFocused = state.index === index;

                            const onPress = () => {
                                const event = navigation.emit({
                                    type: 'tabPress',
                                    target: route.key,
                                    canPreventDefault: true,
                                });

                                if (!isFocused && !event.defaultPrevented) {
                                    navigation.navigate(route.name);
                                }
                            };

                            // iOS-style colors: white for active, white with opacity for inactive
                            const iconColor = isFocused ? '#FFFFFF' : 'rgba(255, 255, 255, 0.55)';
                            const labelColor = isFocused ? '#FFFFFF' : 'rgba(255, 255, 255, 0.5)';

                            const getIconName = () => {
                                switch (route.name) {
                                    case 'index': return 'home';
                                    case 'analytics': return 'bar-chart';
                                    case 'create': return 'add-circle';
                                    case 'budget': return 'wallet';
                                    case 'account': return 'person';
                                    default: return 'square';
                                }
                            };

                            const iconSize = route.name === 'create' ? 28 : 20;

                            return (
                                <TouchableOpacity
                                    key={index}
                                    activeOpacity={0.8}
                                    onPress={onPress}
                                    style={styles.tabItem}
                                >
                                    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                                        <Ionicons name={getIconName() as any} size={iconSize} color={iconColor} />
                                        <Text
                                            style={[
                                                styles.label,
                                                {
                                                    color: labelColor,
                                                    fontWeight: isFocused ? '600' : '400'
                                                }
                                            ]}
                                            numberOfLines={1}
                                        >
                                            {label}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </BlurView>
            </View>
        </GestureDetector>
    );
};

import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function TabLayout() {
    const router = useRouter();

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <Tabs
                tabBar={props => <FloatingTabBar {...props} />}
                screenOptions={{
                    headerShown: false,
                    tabBarHideOnKeyboard: true,
                }}
            >
                <Tabs.Screen name="index" options={{ title: 'Home' }} />
                <Tabs.Screen name="analytics" options={{ title: 'Reports' }} />
                <Tabs.Screen
                    name="create"
                    options={{ title: 'Create' }}
                    listeners={() => ({
                        tabPress: (e) => {
                            e.preventDefault();
                            router.push('/expenses/add');
                        },
                    })}
                />
                <Tabs.Screen name="budget" options={{ title: 'Budgets' }} />
                <Tabs.Screen name="account" options={{ title: 'Account' }} />
            </Tabs>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        alignSelf: 'center',
        width: TAB_BAR_WIDTH,
        height: 70,
        borderRadius: 40,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 10,
    },
    blurView: {
        flex: 1,
        borderRadius: 40,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.15)',
        backgroundColor: 'rgba(20, 20, 20, 0.4)',
    },
    tabsContainer: {
        flexDirection: 'row',
        height: '100%',
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        zIndex: 2,
    },
    activeIndicator: {
        position: 'absolute',
        width: TAB_WIDTH - 10,
        height: '80%',
        // backgroundColor is now animated, see animatedStyle
        borderRadius: 30,
        top: '10%',
        marginHorizontal: 5,
        zIndex: 1,
    },
    label: {
        fontSize: 9,
        marginTop: 2,
    }
});
