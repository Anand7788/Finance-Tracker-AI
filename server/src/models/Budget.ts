import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema({
    user: {
        type: String, // Firebase UID
        required: true,
    },
    category: {
        type: String,
        required: true,
        trim: true,
    },
    limit: {
        type: Number,
        required: true,
    },
    alertThreshold: {
        type: Number,
        default: 0.8, // 80% default warning
    }
}, {
    timestamps: true,
});

// Compound index to ensure unique categories per user
budgetSchema.index({ user: 1, category: 1 }, { unique: true });

const Budget = mongoose.model('Budget', budgetSchema);

export default Budget;
