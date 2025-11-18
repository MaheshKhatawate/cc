import express from 'express';
import { auth } from '../middleware/auth.js';
import RentalSession from '../models/RentalSession.js';
import Resource from '../models/Resource.js';
import User from '../models/User.js';
import { closeTerminalSession } from '../terminal/terminalHandler.js';

const router = express.Router();

router.post('/start', auth, async (req, res) => {
  try {
    const { resourceId } = req.body;
    const resource = await Resource.findById(resourceId);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    // Prevent renting own resource
    if (resource.owner.toString() === req.userId) return res.status(400).json({ message: 'Cannot rent your own resource' });
    const session = await RentalSession.create({ user: req.userId, resource: resourceId });
    res.json({ sessionId: session._id, startTime: session.startTime });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/end', auth, async (req, res) => {
  try {
    const { sessionId } = req.body;
    const session = await RentalSession.findById(sessionId).populate('resource');
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (session.status === 'ended') return res.status(400).json({ message: 'Session already ended' });
    
    // Close the terminal session if it exists
    closeTerminalSession(sessionId);
    
    session.endTime = new Date();
    const minutes = Math.max(1, Math.ceil((session.endTime - session.startTime) / 60000));
    const rate = session.resource.pricePerMinute;
    session.cost = minutes * rate;
    session.status = 'ended';
    await session.save();
    const renter = await User.findById(session.user);
    if (renter.wallet < session.cost) return res.status(400).json({ message: 'Insufficient wallet balance' });
    renter.wallet -= session.cost;
    await renter.save();
    // credit full cost to owner
    const owner = await User.findById(session.resource.owner);
    if (owner) {
      owner.wallet += session.cost;
      await owner.save();
    }
    res.json({ cost: session.cost, durationMinutes: minutes, wallet: renter.wallet });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
