import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { Expense, ExpenseSummary } from '../types/Expense';

interface ExpenseContextData {
    expenses: Expense[];
    loading: boolean;
    summary: ExpenseSummary;
    refreshExpenses: () => Promise<void>;
    addExpense: (expense: Partial<Expense>) => Promise<void>;
    updateExpense: (id: string, expense: Partial<Expense>) => Promise<void>;
    deleteExpense: (id: string) => Promise<void>;
}

const ExpenseContext = createContext<ExpenseContextData>({} as ExpenseContextData);

import { useSettings } from './SettingsContext'; // Import useSettings

export const ExpenseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const { monthlyIncome } = useSettings(); // Get monthlyIncome from Settings
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(false);

    const [summary, setSummary] = useState<ExpenseSummary>({
        totalBalance: 0,
        totalIncome: 0,
        totalSpending: 0
    });

    const refreshExpenses = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        try {
            const response = await api.get(`/expenses/${user._id}`);
            const fetchedExpenses: Expense[] = response.data;
            setExpenses(fetchedExpenses);
            calculateSummary(fetchedExpenses, monthlyIncome); // Pass income
        } catch (error) {
            console.error('Failed to fetch expenses', error);
        } finally {
            setLoading(false);
        }
    }, [user, monthlyIncome]); // Re-run if income changes

    const calculateSummary = (data: Expense[], income: number) => {
        let spending = 0;
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        data.forEach(item => {
            const expenseDate = new Date(item.date);
            if (expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear) {
                spending += item.amount;
            }
        });

        setSummary({
            totalBalance: income - spending,
            totalIncome: income,
            totalSpending: spending
        });
    };

    // ... (rest of add/update/delete/useEffect remains same)

    const addExpense = async (newExpense: Partial<Expense>) => {
        try {
            console.log('CONTEXT POSTING EXPENSE:', newExpense);
            await api.post('/expenses', { ...newExpense, user: user?._id });
            await refreshExpenses();
        } catch (error) {
            throw error;
        }
    };

    const updateExpense = async (id: string, updatedData: Partial<Expense>) => {
        try {
            await api.put(`/expenses/${id}`, updatedData);
            await refreshExpenses();
        } catch (error) {
            throw error;
        }
    };

    const deleteExpense = async (id: string) => {
        try {
            await api.delete(`/expenses/${id}`);
            await refreshExpenses();
        } catch (error) {
            console.error('Failed to delete', error);
            throw error;
        }
    };

    // Initial Fetch & Update on Income Change
    useEffect(() => {
        refreshExpenses();
    }, [refreshExpenses]);

    return (
        <ExpenseContext.Provider value={{ expenses, loading, summary, refreshExpenses, addExpense, updateExpense, deleteExpense }}>
            {children}
        </ExpenseContext.Provider>
    );
};

export function useExpenses() {
    const context = useContext(ExpenseContext);
    if (!context) {
        throw new Error('useExpenses must be used within an ExpenseProvider');
    }
    return context;
}
