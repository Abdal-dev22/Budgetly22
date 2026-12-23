import jwt from 'jsonwebtoken';
import { bad } from '../util.js';

export const secret = () => process.env.JWT_SECRET || 'dev_secret';
export const signToken = (id) => jwt.sign({ id }, secret(), { expiresIn: '7d' });

export function requireAuth(req, res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) throw bad('Not authenticated', 401);
  try {
    req.userId = jwt.verify(token, secret()).id;
    next();
  } catch {
    throw bad('Session expired, please log in again', 401);
  }
}
