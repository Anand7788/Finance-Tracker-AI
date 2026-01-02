import express from 'express';
import mongoose from 'mongoose';
import Expense from '../models/Expense';
import Budget from '../models/Budget';
import Notification from '../models/Notification';

const router = express.Router();

// Temporary auth middleware
const tempAuth = (req: any, res: any, next: any) => {
    next();
};

// @route   POST /api/expenses
// @desc    Add new expense
router.post('/', tempAuth, async (req, res) => {
    const { user, amount, merchant, category, date, notes, source } = req.body;

    // DEBUG: Log received payload
    console.log('SERVER RECEIVED BODY:', JSON.stringify(req.body, null, 2));

    try {
        // ✅ FIX 1: Explicit, safe date parsing
        const parsedDate =
            date && !isNaN(new Date(date).getTime())
                ? new Date(date)
                : new Date();

        console.log('SERVER PARSED DATE:', parsedDate);

        // ✅ FIX 2: Use parsedDate when saving
        const expense = new Expense({
            user,
            amount,
            merchant,
            category,
            date: parsedDate,
            notes,
            source,
        });

        const createdExpense = await expense.save();

        // -------- Budget Watcher Logic --------
        const budget = await Budget.findOne({
            user,
            category: { $regex: new RegExp(`^${category}$`, 'i') },
        });

        if (budget) {
            // ✅ FIX 3: Reuse parsedDate (no re-parsing)
            const firstDay = new Date(
                parsedDate.getFullYear(),
                parsedDate.getMonth(),
                1
            );
            const nextMonthFirstDay = new Date(
                parsedDate.getFullYear(),
                parsedDate.getMonth() + 1,
                1
            );

            const spending = await Expense.aggregate([
                {
                    $match: {
                        user: user, // String match for Firebase UID
                        category: { $regex: new RegExp(`^${category}$`, 'i') },
                        date: { $gte: firstDay, $lt: nextMonthFirstDay },
                    },
                },
                {
                    $group: {
                        _id: null,
                        total: { $sum: '$amount' },
                    },
                },
            ]);

            const totalSpent = spending.length > 0 ? spending[0].total : 0;
            const percentage = totalSpent / budget.limit;

            // -------- Alert Throttling Logic --------
            // Define thresholds and titles
            let alertTitle = '';
            let alertMessage = '';
            let shouldAlert = false;

            if (percentage >= 1.0) {
                alertTitle = `Budget Exceeded: ${category}`;
                alertMessage = `You've spent $${totalSpent} on ${category}, exceeding your limit of $${budget.limit}.`;
                shouldAlert = true;
            } else if (percentage >= 0.8) {
                alertTitle = `Near Budget: ${category}`;
                alertMessage = `Careful! You've used ${(percentage * 100).toFixed(0)}% of your ${category} budget.`;
                shouldAlert = true;
            }

            if (shouldAlert) {
                // Check if we already sent THIS specific alert this month
                const existingAlert = await Notification.findOne({
                    user,
                    type: 'budget_alert',
                    title: alertTitle, // Dedup by exact title (implies category & threshold)
                    createdAt: { $gte: firstDay, $lt: nextMonthFirstDay }
                });

                if (!existingAlert) {
                    await Notification.create({
                        user,
                        title: alertTitle,
                        message: alertMessage,
                        type: 'budget_alert',
                    });
                    console.log(`Budget Alert Sent: ${alertTitle}`);
                } else {
                    console.log(`Budget Alert Throttled: ${alertTitle} already sent this month.`);
                }
            }
        }
        // -------------------------------------

        res.status(201).json(createdExpense);
    } catch (error) {
        res.status(400).json({ message: (error as Error).message });
    }
});

// @route   GET /api/expenses/:userId
// @desc    Get all expenses for user
router.get('/:userId', tempAuth, async (req, res) => {
    console.log(`[GET Expenses] Fetching for UserID: ${req.params.userId}`); // DEBUG
    try {
        // Validate format only if needed (Firebase UIDs are strings, so stricter check is optional)
        if (!req.params.userId) {
            console.error('[GET Expenses] Invalid User ID: Null or Undefined');
            return res.status(400).json({ message: 'Missing User ID' });
        }

        const expenses = await Expense.find({
            user: req.params.userId,
        }).sort({ date: -1 });

        console.log(`[GET Expenses] Found ${expenses.length} records`); // DEBUG
        res.json(expenses);
    } catch (error) {
        console.error('[GET Expenses] CRITICAL ERROR:', error); // DEBUG
        res.status(500).json({ message: (error as Error).message });
    }
});

// @route   PUT /api/expenses/:id
// @desc    Update an existing expense
router.put('/:id', tempAuth, async (req, res) => {
    try {
        const { amount, merchant, category, date, notes, source } = req.body;

        // Parse date if present
        let parsedDate;
        if (date) {
            parsedDate = !isNaN(new Date(date).getTime()) ? new Date(date) : undefined;
        }

        const expense = await Expense.findById(req.params.id);
        if (!expense) {
            return res.status(404).json({ message: 'Expense not found' });
        }

        // Update fields
        if (amount) expense.amount = amount;
        if (merchant) expense.merchant = merchant;
        if (category) expense.category = category;
        if (parsedDate) expense.date = parsedDate;
        if (notes !== undefined) expense.notes = notes;
        if (source) expense.source = source;

        const updatedExpense = await expense.save();

        // Note: Budget Alerts generally fire on CREATE. 
        // Re-calculating alerts on EDIT is complex (deduplication etc).
        // For this step, we just save the data accurately.

        res.json(updatedExpense);
    } catch (error) {
        res.status(500).json({ message: (error as Error).message });
    }
});

// @route   DELETE /api/expenses/:id
// @desc    Delete an expense
router.delete('/:id', tempAuth, async (req, res) => {
    try {
        const expense = await Expense.findById(req.params.id);
        if (!expense) {
            return res.status(404).json({ message: 'Expense not found' });
        }

        await expense.deleteOne();
        res.json({ message: 'Expense removed' });
    } catch (error) {
        res.status(500).json({ message: (error as Error).message });
    }
});

export default router;
