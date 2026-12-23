import { Router } from 'express';
import Transaction from '../models/Transaction.js';
import Category from '../models/Category.js';
import { bad, toCents, fromCents } from '../util.js';

const r = Router();
const out = (t) => ({
  id: t._id, type: t.type, amount: fromCents(t.amountCents), date: t.date.toISOString().slice(0, 10),
  note: t.note, category: { id: t.category._id, name: t.category.name },
});

async function build(req) {
  const { type, categoryId, date, note } = req.body;
  if (!['income', 'expense'].includes(type)) throw bad('Type must be income or expense');
  const cat = await Category.findOne({ _id: categoryId, user: req.userId });
  if (!cat) throw bad('Category not found', 404);
  if (cat.type !== type) throw bad('Category type must match transaction type'); // contract rule
  const d = new Date(date);
  if (isNaN(d)) throw bad('Valid date is required');
  return { user: req.userId, type, amountCents: toCents(req.body.amount), category: cat._id, date: d, note: note || '' };
}

r.get('/', async (req, res) => {
  const { type, categoryId, from, to, q } = req.query;
  const page = Math.max(1, +req.query.page || 1), limit = Math.min(100, +req.query.limit || 20);
  const f = { user: req.userId };
  if (type) f.type = type;
  if (categoryId) f.category = categoryId;
  if (from || to) f.date = { ...(from && { $gte: new Date(from) }), ...(to && { $lte: new Date(to) }) };
  if (q) f.note = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const [items, total] = await Promise.all([
    Transaction.find(f).populate('category', 'name').sort({ date: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Transaction.countDocuments(f),
  ]);
  res.json({ items: items.map(out), total, page, pages: Math.ceil(total / limit) || 1 });
});
r.post('/', async (req, res) => {
  const t = await Transaction.create(await build(req));
  res.status(201).json(out(await t.populate('category', 'name')));
});
r.put('/:id', async (req, res) => {
  const t = await Transaction.findOne({ _id: req.params.id, user: req.userId });
  if (!t) throw bad('Transaction not found', 404);
  t.set(await build(req));
  await t.save();
  res.json(out(await t.populate('category', 'name')));
});
r.delete('/:id', async (req, res) => {
  const t = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!t) throw bad('Transaction not found', 404);
  res.json({ ok: true });
});
export default r;
