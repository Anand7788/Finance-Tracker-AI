import React from 'react';
import { YStack, YStackProps } from 'tamagui';

export const DarkCard = (props: YStackProps) => {
    return (
        <YStack
            bg="$cardBg"
            br="$xl"
            p="$4"
            {...props}
        />
    );
};
