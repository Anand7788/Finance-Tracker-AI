export interface Expense {
    _id: string; // MongoDB ID
    amount: number;
    merchant: string;
    category: string;
    date: string; // ISO Date String
    notes?: string;
    source: 'manual' | 'sms' | 'scan';
    type?: 'income' | 'expense'; // Derived or explicit
    createdAt?: string;
}

export interface ExpenseSummary {
    totalBalance: number;
    totalIncome: number;
    totalSpending: number;
}
