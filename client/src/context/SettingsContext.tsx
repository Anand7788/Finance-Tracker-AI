import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';

type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP' | 'JPY';
type WeekStart = 'Monday' | 'Sunday';

interface SettingsContextData {
    currency: CurrencyCode;
    currencySymbol: string;
    weekStart: WeekStart;
    isBiometricEnabled: boolean;
    hideValues: boolean;
    monthlyIncome: number;
    setCurrency: (code: CurrencyCode) => Promise<void>;
    setWeekStart: (day: WeekStart) => Promise<void>;
    setIsBiometricEnabled: (enabled: boolean) => Promise<void>;
    setHideValues: (hide: boolean) => Promise<void>;
    setMonthlyIncome: (amount: number) => Promise<void>;
    isLoading: boolean;
}

const SettingsContext = createContext<SettingsContextData>({} as SettingsContextData);

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
    USD: '$',
    INR: '₹',
    EUR: '€',
    GBP: '£',
    JPY: '¥',
};

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [currency, setCurrencyState] = useState<CurrencyCode>('USD');
    const [weekStart, setWeekStartState] = useState<WeekStart>('Monday');
    const [isBiometricEnabled, setIsBiometricEnabledState] = useState(false);

    // New Features
    const [hideValues, setHideValuesState] = useState(false);
    const [monthlyIncome, setMonthlyIncomeState] = useState(0);

    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const storedCurrency = await SecureStore.getItemAsync('settings_currency');
            const storedWeekStart = await SecureStore.getItemAsync('settings_weekStart');
            const storedBiometric = await SecureStore.getItemAsync('settings_biometric');
            const storedHideValues = await SecureStore.getItemAsync('settings_hideValues');
            const storedIncome = await SecureStore.getItemAsync('settings_monthlyIncome');


            if (storedCurrency) setCurrencyState(storedCurrency as CurrencyCode);
            if (storedWeekStart) setWeekStartState(storedWeekStart as WeekStart);
            if (storedBiometric) setIsBiometricEnabledState(storedBiometric === 'true');
            if (storedHideValues) setHideValuesState(storedHideValues === 'true');
            if (storedIncome) setMonthlyIncomeState(parseFloat(storedIncome) || 0);

        } catch (error) {
            console.error('Failed to load settings', error);
        } finally {
            setIsLoading(false);
        }
    };

    const setCurrency = async (code: CurrencyCode) => {
        setCurrencyState(code);
        await SecureStore.setItemAsync('settings_currency', code);
    };

    const setWeekStart = async (day: WeekStart) => {
        setWeekStartState(day);
        await SecureStore.setItemAsync('settings_weekStart', day);
    };

    const setIsBiometricEnabled = async (enabled: boolean) => {
        setIsBiometricEnabledState(enabled);
        await SecureStore.setItemAsync('settings_biometric', String(enabled));
    };

    const setHideValues = async (hide: boolean) => {
        setHideValuesState(hide);
        await SecureStore.setItemAsync('settings_hideValues', String(hide));
    };

    const setMonthlyIncome = async (amount: number) => {
        setMonthlyIncomeState(amount);
        await SecureStore.setItemAsync('settings_monthlyIncome', String(amount));
    };

    return (
        <SettingsContext.Provider value={{
            currency,
            currencySymbol: CURRENCY_SYMBOLS[currency],
            weekStart,
            isBiometricEnabled,
            hideValues,
            monthlyIncome,
            setCurrency,
            setWeekStart,
            setIsBiometricEnabled,
            setHideValues,
            setMonthlyIncome,
            isLoading
        }}>
            {children}
        </SettingsContext.Provider>
    );
};

export const useSettings = () => useContext(SettingsContext);

// Hook for easier access to specific settings
export const useCurrency = () => {
    const { currency, currencySymbol } = useSettings();
    return { code: currency, symbol: currencySymbol };
};
