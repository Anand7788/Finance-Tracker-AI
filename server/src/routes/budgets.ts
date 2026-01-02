import express from 'express';
import Budget from '../models/Budget';
import Expense from '../models/Expense';
import mongoose from 'mongoose';

const router = express.Router();

// @route   GET /api/budgets/:userId
// @desc    Get all budgets with current month's spending progress
// @access  Public (Proto)
router.get('/:userId', async (req: any, res) => {
    try {
        const userId = req.params.userId;

        // 1. Get all budgets for the user
        const budgets = await Budget.find({ user: userId });

        // 2. Aggregate spending for Current Month per category
        const date = new Date();
        const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
        const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);

        console.log(`[Budget] Fetching for User: ${userId}`);
        console.log(`[Budget] Date Range: ${firstDay.toISOString()} - ${lastDay.toISOString()}`);

        // DEBUG: Flatten the aggregation to see if match fails
        const allExpenses = await Expense.find({
            user: userId,
            // date: { $gte: firstDay, $lte: lastDay } 
        });
        console.log('[Budget] ALL User Expenses:', JSON.stringify(allExpenses.map(e => ({ cat: e.category, date: e.date, amt: e.amount })), null, 2));

        const spending = await Expense.aggregate([
            {
                $match: {
                    user: userId, // Firebase UID (String)
                    date: { $gte: firstDay, $lte: lastDay }
                }
            },
            {
                $group: {
                    _id: { $toLower: { $trim: { input: "$category" } } }, // Trim whitespace then lowercase
                    totalSpent: { $sum: "$amount" }
                }
            }
        ]);

        console.log('[Budget] Spending Aggregation:', JSON.stringify(spending, null, 2));

        // 3. Map spending to budgets
        const budgetProgress = budgets.map(budget => {
            const spentEntry = spending.find(s => s._id === budget.category.trim().toLowerCase());
            const totalSpent = spentEntry ? spentEntry.totalSpent : 0;

            return {
                _id: budget._id,
                category: budget.category,
                limit: budget.limit,
                spent: totalSpent,
                percentage: Math.min((totalSpent / budget.limit) * 100, 100), // Cap at 100 for easy UI
                isOverBudget: totalSpent > budget.limit,
                remaining: Math.max(budget.limit - totalSpent, 0)
            };
        });

        res.json(budgetProgress);

    } catch (error) {
        console.error('Error fetching budgets:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   POST /api/budgets
// @desc    Create or Update a budget
// @access  Public (Proto)
router.post('/', async (req: any, res) => {
    const { user, category, limit } = req.body;

    if (!user || !category || !limit) {
        return res.status(400).json({ message: 'Please provide user, category, and limit' });
    }

    try {
        // Upsert: Update if exists, Create if not
        const budget = await Budget.findOneAndUpdate(
            { user: user, category: category }, // Match
            { limit: limit }, // Update
            { new: true, upsert: true, setDefaultsOnInsert: true } // Options
        );

        res.json(budget);

    } catch (error) {
        console.error('Error saving budget:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   PUT /api/budgets/:id
// @desc    Update a budget by ID
// @access  Public (Proto)
router.put('/:id', async (req: any, res) => {
    try {
        const { limit, category } = req.body;
        const budget = await Budget.findById(req.params.id);

        if (!budget) {
            return res.status(404).json({ message: 'Budget not found' });
        }

        if (limit) budget.limit = limit;
        if (category) budget.category = category;

        const updatedBudget = await budget.save();
        res.json(updatedBudget);

    } catch (error) {
        console.error('Error updating budget:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   DELETE /api/budgets/:id
// @desc    Delete a budget
// @access  Public (Proto)
router.delete('/:id', async (req: any, res) => {
    try {
        const budget = await Budget.findById(req.params.id);

        if (!budget) {
            return res.status(404).json({ message: 'Budget not found' });
        }

        // In Proto mode, we skip strict ownership check or assume ID passed in body if needed (skipped for simplicity/MVP)

        await budget.deleteOne();
        res.json({ message: 'Budget removed' });

    } catch (error) {
        console.error('Error removing budget:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;
