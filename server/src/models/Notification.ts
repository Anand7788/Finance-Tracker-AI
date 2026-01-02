import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
    user: {
        type: String, // Firebase UID
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        enum: ['budget_alert', 'system', 'insight'],
        default: 'budget_alert',
    },
    isRead: {
        type: Boolean,
        default: false,
    }
}, {
    timestamps: true,
});

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
