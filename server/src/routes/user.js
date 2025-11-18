import express from 'express';
import { auth } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'Not found' });
  res.json({ id: user._id, name: user.name, email: user.email, wallet: user.wallet });
});

// Add credits to wallet
router.post('/wallet/add', auth, async (req, res) => {
  try {
    const { amount } = req.body;
    const value = Number(amount);
    if (!value || value <= 0) return res.status(400).json({ message: 'Invalid amount' });
    const user = await User.findByIdAndUpdate(
      req.userId,
      { $inc: { wallet: value } },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ id: user._id, name: user.name, email: user.email, wallet: user.wallet });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
