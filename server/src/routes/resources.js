import express from 'express';
import Resource from '../models/Resource.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const resources = await Resource.find().populate('owner', 'name');
  res.json(resources.map(r => ({
    id: r._id,
    name: r.name,
    description: r.description,
    pricePerMinute: r.pricePerMinute,
    ownerName: r.owner?.name || 'Unknown',
    ownerId: r.owner?._id || null
  })));
});

router.post('/', auth, async (req, res) => {
  try {
    const { name, description, pricePerMinute } = req.body;
    if (!name || !pricePerMinute) return res.status(400).json({ message: 'Missing fields' });
    const resource = await Resource.create({ name, description, pricePerMinute, owner: req.userId });
    res.status(201).json({ id: resource._id });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a resource (only owner)
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const resource = await Resource.findById(id);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    if (resource.owner.toString() !== req.userId) return res.status(403).json({ message: 'Not authorized' });
    await resource.deleteOne();
    res.json({ message: 'Resource removed' });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
