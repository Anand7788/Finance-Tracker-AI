// utils/expenseParser.ts

export type ParsedExpense = {
    amount?: number;
    merchant?: string;
    category?: string;
    date?: Date;
};

const TIME_WORDS = [
    'yesterday',
    'today',
    'tomorrow',
    'ago',
    'last',
    'night',
    'morning',
    'evening',
];

export function parseNaturalExpense(text: string): ParsedExpense {
    const lower = text.toLowerCase();

    // Extract amount
    const amountMatch = lower.match(/(\d+(\.\d+)?)/);
    const amount = amountMatch ? Number(amountMatch[1]) : undefined;

    // Extract merchant (after "on" or "at")
    let merchant: string | undefined;

    const merchantMatch = lower.match(/\b(on|at)\s+([a-z0-9\s]+)/);
    if (merchantMatch) {
        merchant = merchantMatch[2]
            .split(' ')
            .filter(word => !TIME_WORDS.includes(word))
            .join(' ')
            .trim();
    }

    // Extract Date Keywords
    let date: Date | undefined;

    // Helpher for days
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

    if (lower.includes('yesterday') || lower.includes('last night')) {
        const d = new Date();
        d.setDate(d.getDate() - 1);
        date = d;
    } else if (lower.includes('today')) {
        date = new Date();
    } else {
        // Check for specific days (e.g. "friday", "last friday")
        for (let i = 0; i < days.length; i++) {
            if (lower.includes(days[i])) {
                const today = new Date();
                const currentDay = today.getDay(); // 0-6
                const targetDay = i;

                let diff = currentDay - targetDay;
                if (diff <= 0) diff += 7; // Target is ahead in week -> go back 7 days

                // If "last friday" and today is not friday, correct? 
                // Simple logic: "Friday" implies most recent Friday in the past.
                // "Last Friday" might strictly mean the one before expected? 
                // For simplicity: "Friday" = the most recent previous Friday.
                // "Last Friday" = same behavior usually in casual speak if today is Mon.
                // If today is Friday, "last Friday" is -7 days. "Friday" is today?
                // Refined Logic: always find previous occurrence.

                if (diff === 0 && lower.includes('last')) {
                    diff = 7;
                } else if (diff === 0) {
                    // explicit day mentioned is today.
                }

                const d = new Date();
                d.setDate(d.getDate() - diff);
                date = d;
                break;
            }
        }
    }

    return {
        amount,
        merchant,
        date,       // ✅ Return parsed date
        category: undefined,
    };
}
