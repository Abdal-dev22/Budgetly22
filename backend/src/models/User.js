import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  displayName: { type: String, default: '' },
  currency: { type: String, default: 'USD' },
  resetToken: String,
  resetExpires: Date,
}, { timestamps: true });
export default mongoose.model('User', schema);
