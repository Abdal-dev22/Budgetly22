import { Router } from 'express';
import mongoose from 'mongoose';
import Budget from '../models/Budget.js';
import Category from '../models/Category.js';
import Transaction from '../models/Transaction.js';
import { bad, toCents, fromCents, isMonth, monthRange, currentMonth } from '../util.js';

const r = Router();

export async function budgetStatus(userId, month) {
  const { start, end } = monthRange(month);
  const uid = new mongoose.Types.ObjectId(userId);
  const [budgets, spent] = await Promise.all([
    Budget.find({ user: uid, month }).populate('category', 'name'),
    Transaction.aggregate([
      { $match: { user: uid, type: 'expense', date: { $gte: start, $lt: end } } },
      { $group: { _id: '$category', total: { $sum: '$amountCents' } } },
    ]),
  ]);
  const map = Object.fromEntries(spent.map((s) => [String(s._id), s.total]));
  return budgets.map((b) => {
    const s = map[String(b.category._id)] || 0;
    const pct = Math.round((s / b.limitCents) * 100);
    return {
      id: b._id, category: { id: b.category._id, name: b.category.name }, month,
      limit: fromCents(b.limitCents), spent: fromCents(s), percent: pct,
      status: s > b.limitCents ? 'over' : pct >= 80 ? 'warning' : 'ok', // 80% warning, then over-budget
    };
  });
}

r.get('/', async (req, res) => {
  const month = req.query.month || currentMonth();
  if (!isMonth(month)) throw bad('month must be YYYY-MM');
  res.json(await budgetStatus(req.userId, month));
});
r.put('/', async (req, res) => {
  const { categoryId, month, limit } = req.body;
  if (!isMonth(month)) throw bad('month must be YYYY-MM');
  const cat = await Category.findOne({ _id: categoryId, user: req.userId, type: 'expense' });
  if (!cat) throw bad('Choose one of your expense categories');
  const b = await Budget.findOneAndUpdate(
    { user: req.userId, category: cat._id, month },
    { limitCents: toCents(limit) },
    { upsert: true, new: true, setDefaultsOnInsert: true });
  res.json({ id: b._id });
});
r.delete('/:id', async (req, res) => {
  const b = await Budget.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!b) throw bad('Budget not found', 404);
  res.json({ ok: true });
});
export default r;
