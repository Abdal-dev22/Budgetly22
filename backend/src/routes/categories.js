import { Router } from 'express';
import Category from '../models/Category.js';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import { bad } from '../util.js';

const r = Router();
r.get('/', async (req, res) => {
  res.json(await Category.find({ user: req.userId }).sort({ type: 1, name: 1 }));
});
r.post('/', async (req, res) => {
  const { name, type } = req.body;
  if (!name?.trim()) throw bad('Name is required');
  res.status(201).json(await Category.create({ user: req.userId, name, type }));
});
r.delete('/:id', async (req, res) => {
  const c = await Category.findOne({ _id: req.params.id, user: req.userId });
  if (!c) throw bad('Category not found', 404);
  if (await Transaction.exists({ user: req.userId, category: c._id })) throw bad('Category has transactions. Delete them first.', 409);
  await Budget.deleteMany({ user: req.userId, category: c._id });
  await c.deleteOne();
  res.json({ ok: true });
});
export default r;
