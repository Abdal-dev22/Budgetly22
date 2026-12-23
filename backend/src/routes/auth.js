import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { bad } from '../util.js';

const r = Router();
const DEFAULTS = {
  expense: ['Dining', 'Housing', 'Transport', 'Groceries', 'Utilities', 'Entertainment', 'Health', 'Other'],
  income: ['Salary', 'Freelance', 'Gift', 'Other'],
};
const publicUser = (u) => ({ id: u._id, email: u.email, displayName: u.displayName, currency: u.currency });
const emailOk = (e) => /^\S+@\S+\.\S+$/.test(e || '');

r.post('/register', async (req, res) => {
  const { email, password, displayName } = req.body;
  if (!emailOk(email)) throw bad('Enter a valid email');
  if (!password || password.length < 8) throw bad('Password must be at least 8 characters');
  if (await User.findOne({ email: email.toLowerCase() })) throw bad('Email already registered', 409);
  const user = await User.create({
    email, displayName: displayName || email.split('@')[0],
    passwordHash: await bcrypt.hash(password, 10),
  });
  const cats = Object.entries(DEFAULTS).flatMap(([type, names]) => names.map((name) => ({ user: user._id, name, type })));
  await Category.insertMany(cats);
  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
});

r.post('/login', async (req, res) => {
  const user = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!user || !(await bcrypt.compare(req.body.password || '', user.passwordHash))) throw bad('Invalid email or password', 401);
  res.json({ token: signToken(user._id), user: publicUser(user) });
});

// Password reset. No email server in this project, so the token is returned in the response (demo mode).
r.post('/forgot', async (req, res) => {
  const user = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  let resetToken;
  if (user) {
    resetToken = crypto.randomBytes(20).toString('hex');
    user.resetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    console.log(`[DEMO] Password reset token for ${user.email}: ${resetToken}`);
  }
  res.json({ message: 'If the email exists, a reset token has been generated.', resetToken });
});

r.post('/reset', async (req, res) => {
  const { token, password } = req.body;
  if (!password || password.length < 8) throw bad('Password must be at least 8 characters');
  const hash = crypto.createHash('sha256').update(token || '').digest('hex');
  const user = await User.findOne({ resetToken: hash, resetExpires: { $gt: new Date() } });
  if (!user) throw bad('Invalid or expired reset token');
  user.passwordHash = await bcrypt.hash(password, 10);
  user.resetToken = undefined; user.resetExpires = undefined;
  await user.save();
  res.json({ message: 'Password updated. You can log in now.' });
});

r.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw bad('User not found', 401);
  res.json({ user: publicUser(user) });
});

r.patch('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (req.body.displayName !== undefined) user.displayName = String(req.body.displayName).slice(0, 40);
  await user.save();
  res.json({ user: publicUser(user) });
});

// Delete account + all data (UI must confirm first)
r.delete('/account', requireAuth, async (req, res) => {
  const id = req.userId;
  await Promise.all([Transaction.deleteMany({ user: id }), Budget.deleteMany({ user: id }), Category.deleteMany({ user: id }), User.deleteOne({ _id: id })]);
  res.json({ message: 'Account and all data deleted' });
});

export default r;
