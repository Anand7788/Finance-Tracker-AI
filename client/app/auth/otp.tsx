import React, { useState, useRef } from 'react';
import { YStack, Input, Button, Text, Spinner, XStack } from 'tamagui';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { Alert, TextInput } from 'react-native';
import { FirebaseRecaptchaVerifierModal } from 'expo-firebase-recaptcha';
import firebase from '../../src/config/firebase'; // Need firebase config for recaptcha options

export default function OtpScreen() {
    const router = useRouter();
    const { sendOtp, verifyOtp } = useAuth();

    // State
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otpCode, setOtpCode] = useState('');
    const [step, setStep] = useState<'phone' | 'code'>('phone');
    const [isLoading, setIsLoading] = useState(false);

    // Check if firebase config exists properly
    const firebaseConfig = firebase.app().options;

    const recaptchaVerifier = useRef(null);

    const handleSendOtp = async () => {
        if (!phoneNumber || phoneNumber.length !== 10) {
            return Alert.alert('Invalid Number', 'Please enter a valid 10-digit mobile number.');
        }

        setIsLoading(true);
        try {
            const formattedNumber = `+91${phoneNumber}`;
            // Pass the verifier ref to context
            await sendOtp(formattedNumber, recaptchaVerifier.current);
            setStep('code');
        } catch (error: any) {
            Alert.alert('OTP Failed', error.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOtp = async () => {
        if (!otpCode || otpCode.length !== 6) {
            return Alert.alert('Invalid OTP', 'Please enter the 6-digit code sent to your phone.');
        }

        setIsLoading(true);
        try {
            await verifyOtp(otpCode);
            // AuthContext listener will handle redirect usually, or we can force it
            // router.replace('/'); 
        } catch (error: any) {
            Alert.alert('Verification Failed', error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <YStack f={1} ai="center" jc="center" p="$4" space="$5" bg="#133F2E">

            {/* Recaptcha Modal (Must be mounted) */}
            <FirebaseRecaptchaVerifierModal
                ref={recaptchaVerifier}
                firebaseConfig={firebaseConfig}
            // attemptInvisibleVerification={true} // Optional: enhanced UX
            />

            <YStack ai="center" space="$2" mb="$4">
                <Text fontSize="$8" fontWeight="900" color="white" letterSpacing={1}>
                    {step === 'phone' ? 'Mobile Sign In' : 'Enter OTP'}
                </Text>
                <Text fontSize="$4" color="#D0F288" opacity={0.8}>
                    {step === 'phone' ? 'India (+91) Only' : `Sent to +91 ${phoneNumber}`}
                </Text>
            </YStack>

            <YStack w="100%" space="$4">
                {step === 'phone' ? (
                    <XStack w="100%" space="$2" ai="center">
                        <Input
                            value="+91"
                            editable={false}
                            w={60}
                            bg={"rgba(255,255,255,0.1)" as any}
                            borderColor={"rgba(255,255,255,0.1)" as any}
                            color="white"
                            size="$5"
                            br="$lg"
                            textAlign="center"
                        />
                        <Input
                            placeholder="Mobile Number (10 digits)"
                            placeholderTextColor={"rgba(255,255,255,0.4)" as any}
                            value={phoneNumber}
                            onChangeText={(text: any) => setPhoneNumber(text.replace(/[^0-9]/g, '').slice(0, 10))}
                            keyboardType="phone-pad"
                            f={1}
                            bg={"rgba(255,255,255,0.1)" as any}
                            borderColor={"rgba(255,255,255,0.1)" as any}
                            color="white"
                            size="$5"
                            br="$lg"
                            focusStyle={{ borderColor: '#D0F288' }}
                        />
                    </XStack>
                ) : (
                    <Input
                        placeholder="Enter 6-digit OTP"
                        placeholderTextColor={"rgba(255,255,255,0.4)" as any}
                        value={otpCode}
                        onChangeText={(text: any) => setOtpCode(text.replace(/[^0-9]/g, '').slice(0, 6))}
                        keyboardType="number-pad"
                        width="100%"
                        bg={"rgba(255,255,255,0.1)" as any}
                        borderColor={"rgba(255,255,255,0.1)" as any}
                        color="white"
                        size="$5"
                        br="$lg"
                        textAlign="center"
                        letterSpacing={4}
                        focusStyle={{ borderColor: '#D0F288' }}
                    />
                )}
            </YStack>

            <Button
                onPress={step === 'phone' ? handleSendOtp : handleVerifyOtp}
                disabled={isLoading}
                bg="#D0F288"
                h={56}
                br="$full"
                width="100%"
            >
                {isLoading ? <Spinner color="#133F2E" /> : <Text color="#133F2E" fontSize="$4" fontWeight="bold">{step === 'phone' ? 'Send OTP' : 'Verify & Login'}</Text>}
            </Button>

            <Text color="white" opacity={0.6} onPress={() => step === 'phone' ? router.back() : setStep('phone')} mt="$2">
                {step === 'phone' ? 'Back to Login' : 'Change Number'}
            </Text>
        </YStack>
    );
}
