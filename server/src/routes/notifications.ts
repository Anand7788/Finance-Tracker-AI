import express from 'express';
import Notification from '../models/Notification';

const router = express.Router();

// @route   GET /api/notifications/:userId
// @desc    Get user notifications
// @access  Public (Proto)
router.get('/:userId', async (req: any, res) => {
    try {
        const notifications = await Notification.find({ user: req.params.userId })
            .sort({ createdAt: -1 })
            .limit(20);
        res.json(notifications);
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read
// @access  Public (Proto)
router.put('/:id/read', async (req: any, res) => {
    try {
        const notification = await Notification.findByIdAndUpdate(
            req.params.id,
            { isRead: true },
            { new: true }
        );
        res.json(notification);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;
