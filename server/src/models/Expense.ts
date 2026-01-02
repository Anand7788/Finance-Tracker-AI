import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
    user: {
        type: String, // Firebase UID
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    merchant: {
        type: String,
        required: true,
    },
    category: {
        type: String,
        default: 'Uncategorized',
    },
    date: {
        type: Date,
        default: Date.now,
    },
    notes: String,
    isRecurring: {
        type: Boolean,
        default: false,
    },
    source: {
        type: String,
        enum: ['manual', 'sms', 'scan'],
        default: 'manual',
    }
}, {
    timestamps: true,
});

const Expense = mongoose.model('Expense', expenseSchema);

export default Expense;
