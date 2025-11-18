import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  wallet: { type: Number, default: 100 }, // initial credits
}, { timestamps: true });

export default mongoose.model('User', userSchema);
