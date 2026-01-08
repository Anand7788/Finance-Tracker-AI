import { useState, useEffect } from 'react';
import { YStack, Label, ScrollView, Image as TamaguiImage } from 'tamagui';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { Alert, TouchableOpacity, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { DarkScreenContainer } from '../../src/components/ui/DarkScreenContainer';
import { BackHeader } from '../../src/components/ui/BackHeader';
import { DarkInput } from '../../src/components/ui/DarkInput';
import { DarkButton } from '../../src/components/ui/DarkButton';
import { theme } from '../../src/constants/theme';

export default function ProfileScreen() {
    const router = useRouter();
    const { user, updateUserProfile } = useAuth();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [mobile, setMobile] = useState('');
    const [avatar, setAvatar] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            setName(user.name || '');
            setEmail(user.email || '');
            setMobile(user.mobile || '');
            setAvatar(user.avatar || null);
        }
    }, [user]);

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
        });

        if (!result.canceled) {
            setAvatar(result.assets[0].uri);
        }
    };

    const handleSave = async () => {
        if (!name || !email) {
            Alert.alert('Error', 'Name and Email are required.');
            return;
        }

        try {
            setLoading(true);
            await updateUserProfile(name, email, mobile, avatar || undefined);
            Alert.alert('Success', 'Profile updated successfully!', [
                { text: 'OK', onPress: () => router.back() }
            ]);
        } catch (error) {
            Alert.alert('Error', 'Failed to update profile.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <DarkScreenContainer useSafeArea px="$4" pt="$2" mt="$7">
            <BackHeader title="Edit Profile" />

            <ScrollView contentContainerStyle={{ paddingBottom: 50 }} showsVerticalScrollIndicator={false}>
                <YStack ai="center" mt="$4" mb="$8">
                    <TouchableOpacity onPress={pickImage}>
                        <YStack
                            w={120}
                            h={120}
                            br={60}
                            bg={theme.backgroundSecondary}
                            ai="center"
                            jc="center"
                            borderWidth={2}
                            borderColor={theme.primaryAccent}
                            overflow="hidden"
                        >
                            {avatar ? (
                                <Image source={{ uri: avatar }} style={{ width: 120, height: 120 }} />
                            ) : (
                                <Ionicons name="person" size={60} color={theme.textSecondary} />
                            )}
                            <YStack position="absolute" bottom={0} left={0} right={0} bg="rgba(0,0,0,0.6)" ai="center" p="$1">
                                <Ionicons name="camera" size={16} color="white" />
                            </YStack>
                        </YStack>
                    </TouchableOpacity>
                </YStack>

                <YStack space="$4">
                    <YStack space="$2">
                        <Label color={theme.textSecondary} fontSize="$3" fontWeight="600" ml="$2">Full Name</Label>
                        <DarkInput
                            value={name}
                            onChangeText={setName}
                            placeholder="Enter your name"
                        />
                    </YStack>

                    <YStack space="$2">
                        <Label color={theme.textSecondary} fontSize="$3" fontWeight="600" ml="$2">Email Address</Label>
                        <DarkInput
                            value={email}
                            onChangeText={setEmail}
                            placeholder="Enter your email"
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </YStack>

                    <YStack space="$2">
                        <Label color={theme.textSecondary} fontSize="$3" fontWeight="600" ml="$2">Mobile Number</Label>
                        <DarkInput
                            value={mobile}
                            onChangeText={setMobile}
                            placeholder="Enter your mobile number"
                            keyboardType="phone-pad"
                        />
                    </YStack>

                    <DarkButton
                        text="Save Changes"
                        mt="$6"
                        onPress={handleSave}
                        loading={loading}
                    />
                </YStack>
            </ScrollView>
        </DarkScreenContainer>
    );
}


