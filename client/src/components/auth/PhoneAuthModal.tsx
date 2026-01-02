import React, { useState, useRef } from 'react';
import { Modal, Alert } from 'react-native';
import { YStack, XStack, Input, Button, Text, Spinner } from 'tamagui';
import { FirebaseRecaptchaVerifierModal } from 'expo-firebase-recaptcha';
// IMPORTS UPDATED: Removed modular imports to avoid Dual Package Hazard
import firebase, { auth, app as firebaseApp } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';

interface PhoneAuthModalProps {
    visible: boolean;
    onClose: () => void;
}

export default function PhoneAuthModal({ visible, onClose }: PhoneAuthModalProps) {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [verificationId, setVerificationId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const recaptchaVerifier = useRef<FirebaseRecaptchaVerifierModal>(null);
    const { loginWithPhoneCredential } = useAuth();

    // 1. Send Verification Code
    const sendVerificationCode = async () => {
        if (!phoneNumber) return Alert.alert('Error', 'Please enter a valid phone number');

        setIsLoading(true);
        try {
            // Compat API: firebase.auth.PhoneAuthProvider
            const phoneProvider = new firebase.auth.PhoneAuthProvider();
            const verId = await phoneProvider.verifyPhoneNumber(
                phoneNumber,
                recaptchaVerifier.current!
            );
            setVerificationId(verId);
            Alert.alert('Code Sent', 'Please check your SMS');
        } catch (error: any) {
            Alert.alert('Error', error.message);
        } finally {
            setIsLoading(false);
        }
    };

    // 2. Confirm Code
    const confirmCode = async () => {
        if (!verificationId || !verificationCode) return Alert.alert('Error', 'Please enter code');

        setIsLoading(true);
        try {
            // Compat API: firebase.auth.PhoneAuthProvider.credential
            const credential = firebase.auth.PhoneAuthProvider.credential(
                verificationId,
                verificationCode
            );
            await loginWithPhoneCredential(credential);
            onClose(); // Close modal on success
        } catch (error: any) {
            Alert.alert('Login Failed', error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent presentationStyle="pageSheet">
            <YStack f={1} bg="white" p="$4" pt="$8">

                <FirebaseRecaptchaVerifierModal
                    ref={recaptchaVerifier}
                    // Compat API: app.options is available on the compat app instance? 
                    // Actually, firebase.app.App (compat) has .options.
                    firebaseConfig={firebaseApp.options}
                // attemptInvisibleVerification={true} // Optional
                />

                <XStack jc="space-between" ai="center" mb="$6">
                    <Text fontSize="$6" fontWeight="bold">Mobile Sign In</Text>
                    <Button chromeless onPress={onClose} color="red">Close</Button>
                </XStack>

                {!verificationId ? (
                    // Step 1: Phone Number
                    <YStack space="$4">
                        <Text color="$gray10">Enter your phone number with country code (e.g. +1 555-555-5555)</Text>
                        <Input
                            placeholder="+1 555 555 5555"
                            value={phoneNumber}
                            onChangeText={setPhoneNumber}
                            keyboardType="phone-pad"
                            autoFocus
                            size="$5"
                        />
                        <Button onPress={sendVerificationCode} bg="#F59E0B" disabled={isLoading} size="$5">
                            {isLoading ? <Spinner color="white" /> : <Text color="white" fontWeight="bold">Send Code</Text>}
                        </Button>
                    </YStack>
                ) : (
                    // Step 2: Verification Code
                    <YStack space="$4">
                        <Text color="$gray10">Enter the 6-digit code sent to {phoneNumber}</Text>
                        <Input
                            placeholder="123456"
                            value={verificationCode}
                            onChangeText={setVerificationCode}
                            keyboardType="number-pad"
                            autoFocus
                            size="$5"
                        />
                        <Button onPress={confirmCode} bg="#10B981" disabled={isLoading} size="$5">
                            {isLoading ? <Spinner color="white" /> : <Text color="white" fontWeight="bold">Verify & Login</Text>}
                        </Button>
                        <Button chromeless onPress={() => setVerificationId(null)} mt="$2">
                            <Text color="$blue10">Change Phone Number</Text>
                        </Button>
                    </YStack>
                )}

            </YStack>
        </Modal>
    );
}
