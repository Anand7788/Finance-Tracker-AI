import React from 'react';
import { Button, Text, Spinner, GetProps } from 'tamagui';
import { theme } from '../../constants/theme';

type ButtonProps = GetProps<typeof Button>;

interface DarkButtonProps extends ButtonProps {
    loading?: boolean;
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    text?: string;
}

export const DarkButton = ({
    loading,
    variant = 'primary',
    text,
    children,
    ...props
}: DarkButtonProps) => {

    let bg = theme.primaryAccent;
    let color = 'white';
    let borderWidth = 0;
    let borderColor = 'transparent';

    if (variant === 'secondary') {
        bg = theme.backgroundSecondary;
        color = theme.textSecondary;
    } else if (variant === 'danger') {
        bg = 'rgba(239, 68, 68, 0.15)'; // translucent red
        color = theme.danger;
    } else if (variant === 'ghost') {
        bg = 'transparent';
        color = theme.textSecondary;
    }

    return (
        <Button
            h={56}
            bg={bg}
            br="$pill"
            borderWidth={borderWidth}
            borderColor={borderColor}
            pressStyle={{ opacity: 0.8 }}
            disabled={loading}
            icon={loading ? <Spinner color={color} /> : props.icon}
            {...props}
        >
            {text ? (
                <Text color={color} fontSize="$4" fontWeight="bold">
                    {text}
                </Text>
            ) : children}
        </Button>
    );
};
