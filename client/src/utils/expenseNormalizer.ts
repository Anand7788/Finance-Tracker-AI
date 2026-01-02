import { Expense } from '../types/Expense';

export type ExpensePayload = Omit<Expense, '_id'>;

/**
 * FINAL NORMALIZER
 * ----------------
 * - Accepts ONLY structured payload
 * - NEVER parses text
 * - NEVER guesses date
 * - Date authority = UI
 */
export function normalizeExpense(payload: {
    amount: number;
    merchant: string;
    category?: string;
    date?: Date;
    source: 'manual' | 'sms';
    notes?: string;
}): ExpensePayload {
    const {
        amount,
        merchant,
        category,
        date,
        source,
    } = payload;

    if (!amount || isNaN(amount) || amount <= 0) {
        throw new Error('Invalid amount');
    }

    if (!merchant || merchant.trim() === '') {
        throw new Error('Merchant is required');
    }

    const normalizedDate =
        date instanceof Date && !isNaN(date.getTime())
            ? date
            : new Date();

    return {
        amount,
        merchant: merchant.trim(),
        category: category ?? 'Uncategorized',
        date: normalizedDate,          // ✅ Date object ONLY
        source,
        notes: payload.notes,
        type: 'expense',
        createdAt: new Date(),
    };
}
