import api from './api';
import { ExpensePayload } from '../utils/expenseNormalizer';

export interface CategoryResult {
    category: string;
    confidence: number;
}

export const aiService = {
    /**
     * Suggests a category for a given merchant/description.
     * Uses a caching strategy or rule-based fallback if offline/fast mode is needed.
     */
    categorize: async (merchant: string, amount: number): Promise<CategoryResult> => {
        try {
            // Quick local overrides for instant feedback (Hybrid Approach)
            const lowKey = merchant.toLowerCase();
            if (lowKey.includes('uber') || lowKey.includes('ola')) return { category: 'Transport', confidence: 0.95 };
            if (lowKey.includes('swiggy') || lowKey.includes('zomato')) return { category: 'Food', confidence: 0.95 };
            if (lowKey.includes('flipkart') || lowKey.includes('amazon')) return { category: 'Shopping', confidence: 0.95 };
            if (lowKey.includes('netflix') || lowKey.includes('spotify')) return { category: 'Entertainment', confidence: 0.95 };

            // Fallback to Server AI
            const res = await api.post('/ai/categorize', { merchant, amount });
            return res.data;
        } catch (error) {
            console.warn('AI Categorization failed, defaulting to Uncategorized', error);
            return { category: 'Uncategorized', confidence: 0 };
        }
    },

    /**
     * Generates insights based on expense history.
     */
    getInsights: async (expenses: any[]) => {
        try {
            const res = await api.post('/ai/insights', { expenses });
            return res.data.insights || [];
        } catch (error) {
            console.error('AI Insights failed', error);
            return ["Unable to generate insights at this time."];
        }
    }
};
