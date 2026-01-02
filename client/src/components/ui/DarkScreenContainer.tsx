import React, { ReactNode } from 'react';
import { YStack, GetProps } from 'tamagui';
import { SafeAreaView, StatusBar, StyleProp, ViewStyle } from 'react-native';
import { theme } from '../../constants/theme';

type YStackProps = GetProps<typeof YStack>;

interface DarkScreenContainerProps extends YStackProps {
    children: ReactNode;
    useSafeArea?: boolean;
    style?: StyleProp<ViewStyle>;
}

export const DarkScreenContainer = ({
    children,
    useSafeArea = false,
    style,
    ...props
}: DarkScreenContainerProps) => {
    const Container = (
        <YStack f={1} bg={theme.backgroundPrimary} {...props}>
            <StatusBar barStyle="light-content" />
            {children}
        </YStack>
    );

    if (useSafeArea) {
        return (
            <SafeAreaView style={[{ flex: 1, backgroundColor: theme.backgroundPrimary }, style]}>
                {Container}
            </SafeAreaView>
        );
    }

    return Container;
};
