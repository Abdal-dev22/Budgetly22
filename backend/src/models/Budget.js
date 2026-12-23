import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  month: { type: String, required: true }, // YYYY-MM
  limitCents: { type: Number, required: true, min: 1 },
}, { timestamps: true });
// unique per user, expense category and calendar month
schema.index({ user: 1, category: 1, month: 1 }, { unique: true });
export default mongoose.model('Budget', schema);
