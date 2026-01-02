import React from 'react';
import { Input, GetProps } from 'tamagui';
import { theme } from '../../constants/theme';

type InputProps = GetProps<typeof Input>;

export const DarkInput = (props: InputProps) => {
    return (
        <Input
            bg={theme.backgroundSecondary}
            br="$lg"
            h={56}
            color="$textPrimary"
            placeholderTextColor="$textSecondary"
            borderWidth={1}
            borderColor="transparent"
            focusStyle={{ borderColor: theme.primaryAccent, borderWidth: 1 }}
            fontSize="$4"
            px="$4"
            {...props}
        />
    );
};
