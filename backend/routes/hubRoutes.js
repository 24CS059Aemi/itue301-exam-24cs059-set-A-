const express = require('express');
const mongoose = require('mongoose');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const asyncHandler = require('../middleware/asyncHandler');
const { cache, HUBS_KEY } = require('../services/hubCache');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const cachedHubs = cache.get(HUBS_KEY);
  if (cachedHubs) {
    res.set('X-Cache', 'HIT');
    return res.json({ success: true, hubs: cachedHubs });
  }
  const hubs = await Hub.find().sort({ name: 1 }).lean();
  cache.set(HUBS_KEY, hubs);
  res.set('X-Cache', 'MISS');
  return res.json({ success: true, hubs });
}));

router.patch('/:id', authGuard, authorize('agent'), asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid identifier' });
  }
  const hub = await Hub.findById(req.params.id);
  if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });

  hub.isOperational = !hub.isOperational;
  await hub.save();
  cache.del(HUBS_KEY);
  return res.json({ success: true, hub });
}));

module.exports = router;
