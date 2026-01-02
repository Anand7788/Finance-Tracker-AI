import express from 'express';
// import { protect } from '../middleware/authMiddleware'; 
import Expense from '../models/Expense';

const router = express.Router();

// Middleware to simulate auth
const tempAuth = (req: any, res: any, next: any) => {
    next();
};

// @route   GET /api/analytics/monthly/:userId
// @desc    Get monthly spending aggregation
router.get('/monthly/:userId', tempAuth, async (req, res) => {
    try {
        const { userId } = req.params;

        // Aggregation pipeline
        const result = await Expense.aggregate([
            {
                $match: {
                    // Convert string ID to ObjectId if needed, or mongoose handles it if passed as string usually? 
                    // In aggregation exact type matters. Mongoose cast might not happen automatically in raw pipelines.
                    // For MVP, we'll try straight string match if schema uses string, but schema uses ObjectId.
                    // We need to cast.
                    $expr: { $eq: ['$user', { $toObjectId: userId }] }
                }
            },
            {
                $group: {
                    _id: '$category',
                    total: { $sum: '$amount' }
                }
            },
            { $sort: { total: -1 } }
        ]);

        const formatted = result.map(item => ({
            x: item._id, // Category
            y: item.total, // Amount
            label: `${item._id}\n$${item.total}`
        }));

        res.json(formatted);
    } catch (error) {
        res.status(500).json({ message: (error as Error).message });
    }
});

export default router;
