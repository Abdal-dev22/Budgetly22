import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { requireAuth } from './src/middleware/auth.js';
import authRoutes from './src/routes/auth.js';
import categoryRoutes from './src/routes/categories.js';
import transactionRoutes from './src/routes/transactions.js';
import budgetRoutes from './src/routes/budgets.js';
import reportRoutes from './src/routes/reports.js';
import exportRoutes from './src/routes/export.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/categories', requireAuth, categoryRoutes);
app.use('/api/transactions', requireAuth, transactionRoutes);
app.use('/api/budgets', requireAuth, budgetRoutes);
app.use('/api/reports', requireAuth, reportRoutes);
app.use('/api/export', requireAuth, exportRoutes);

app.use((err, req, res, next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') err.status = 400;
  if (err.code === 11000) { err.status = 409; err.message = 'Already exists'; }
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;
try {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/budgetly');
  console.log('MongoDB connected');
  app.listen(PORT, () => console.log(`Budgetly API running on http://localhost:${PORT}`));
} catch (e) {
  console.error('MongoDB connection failed:', e.message);
  process.exit(1);
}
