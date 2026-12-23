import { Router } from 'express';
import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import { budgetStatus } from './budgets.js';
import { bad, fromCents, isMonth, monthRange, currentMonth } from '../util.js';

const r = Router();

r.get('/summary', async (req, res) => {
  const month = req.query.month || currentMonth();
  if (!isMonth(month)) throw bad('month must be YYYY-MM');
  const { start, end } = monthRange(month);
  const uid = new mongoose.Types.ObjectId(req.userId);
  const rows = await Transaction.aggregate([
    { $match: { user: uid, date: { $gte: start, $lt: end } } },
    { $group: { _id: { type: '$type', category: '$category' }, total: { $sum: '$amountCents' } } },
    { $lookup: { from: 'categories', localField: '_id.category', foreignField: '_id', as: 'cat' } },
  ]);
  let income = 0, expense = 0;
  const byCategory = [];
  for (const x of rows) {
    if (x._id.type === 'income') income += x.total;
    else { expense += x.total; byCategory.push({ name: x.cat[0]?.name || 'Unknown', amount: fromCents(x.total) }); }
  }
  byCategory.sort((a, b) => b.amount - a.amount);
  res.json({
    month, income: fromCents(income), expense: fromCents(expense), balance: fromCents(income - expense),
    byCategory, budgets: await budgetStatus(req.userId, month),
  });
});

// Last six months income vs expense
r.get('/trend', async (req, res) => {
  const [y, m] = (req.query.month || currentMonth()).split('-').map(Number);
  const start = new Date(Date.UTC(y, m - 6, 1)), end = new Date(Date.UTC(y, m, 1));
  const uid = new mongoose.Types.ObjectId(req.userId);
  const rows = await Transaction.aggregate([
    { $match: { user: uid, date: { $gte: start, $lt: end } } },
    { $group: { _id: { m: { $dateToString: { format: '%Y-%m', date: '$date' } }, type: '$type' }, total: { $sum: '$amountCents' } } },
  ]);
  const months = [];
  for (let i = 5; i >= 0; i--) months.push(new Date(Date.UTC(y, m - 1 - i, 1)).toISOString().slice(0, 7));
  res.json(months.map((mo) => ({
    month: mo,
    income: fromCents(rows.find((x) => x._id.m === mo && x._id.type === 'income')?.total || 0),
    expense: fromCents(rows.find((x) => x._id.m === mo && x._id.type === 'expense')?.total || 0),
  })));
});
export default r;
