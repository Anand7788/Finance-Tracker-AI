import dotenv from 'dotenv';
dotenv.config(); // Load env vars immediately

import express from 'express';
import cors from 'cors';
import connectDB from './config/db';
import authRoutes from './routes/auth';
import expenseRoutes from './routes/expenses';
import aiRoutes from './routes/ai';
import budgetRoutes from './routes/budgets';
import analyticsRoutes from './routes/analytics';
import notificationRoutes from './routes/notifications';

connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('/', (req, res) => {
    res.send('Antigravity API is running 🚀');
});

app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running on port ${PORT} and bound to 0.0.0.0`);
});
