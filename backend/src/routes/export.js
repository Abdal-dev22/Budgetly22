import { Router } from 'express';
import Transaction from '../models/Transaction.js';
import { fromCents } from '../util.js';

const r = Router();
const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
r.get('/csv', async (req, res) => {
  const txns = await Transaction.find({ user: req.userId }).populate('category', 'name').sort({ date: -1 });
  const lines = ['Date,Type,Category,Amount,Note', ...txns.map((t) =>
    [t.date.toISOString().slice(0, 10), t.type, esc(t.category?.name), fromCents(t.amountCents).toFixed(2), esc(t.note)].join(','))];
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="budgetly-transactions.csv"');
  res.send(lines.join('\n'));
});
export default r;
