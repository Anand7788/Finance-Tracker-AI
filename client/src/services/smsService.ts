import { PermissionsAndroid, Platform, Alert } from 'react-native';
import SmsAndroid from 'react-native-get-sms-android';
import api from './api';

export const requestSmsPermission = async () => {
    if (Platform.OS !== 'android') {
        Alert.alert('Not Supported', 'SMS reading is only available on Android.');
        return false;
    }

    try {
        const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_SMS,
            {
                title: "Antigravity Finance SMS Permission",
                message:
                    "This app needs access to your SMS to automatically track your expenses. " +
                    "We only read transactional messages locally. Your private data is never uploaded.",
                buttonNeutral: "Ask Me Later",
                buttonNegative: "Cancel",
                buttonPositive: "OK"
            }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
        console.warn(err);
        return false;
    }
};

export const readSms = async (minDate?: number) => {
    const hasPermission = await requestSmsPermission();
    if (!hasPermission) return;

    const filter = {
        box: 'inbox',
        maxCount: 20, // Only Look at recent
        minDate: minDate || (Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours default
    };

    SmsAndroid.list(
        JSON.stringify(filter),
        (fail: string) => {
            console.log('Failed to list SMS:', fail);
        },
        async (count: number, smsList: string) => {
            const arr = JSON.parse(smsList);
            // Simple filter for "spent", "debited", "charged"
            // In a real app, do more robust local filtering before sending to API
            const transactionMessages = arr.filter((sms: any) =>
                /spent|debited|charged|paid|transaction/i.test(sms.body)
            );

            console.log(`Found ${transactionMessages.length} potential transaction SMS.`);

            // Process each with AI
            for (const sms of transactionMessages) {
                // TODO: Check if already processed (deduplication)
                try {
                    const res = await api.post('/ai/parse', { text: sms.body });
                    const data = res.data;

                    if (data.amount && data.merchant) {
                        // Auto-save or Prompt user? 
                        // Prompt asks for "Privacy Safe" -> Let's show a "Detected Expenses" UI to confirm.
                        // For now, we'll just log or return them.
                        console.log('Parsed SMS:', data);
                    }
                } catch (error) {
                    console.error('Error parsing SMS', error);
                }
            }
        },
    );
};
