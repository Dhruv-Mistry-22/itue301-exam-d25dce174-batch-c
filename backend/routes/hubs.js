const express = require('express');
const mongoose = require('mongoose');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const Hub = mongoose.model('Hub');
  const hubs = await Hub.find().sort({ name: 1 });
  return res.json({ success: true, data: hubs });
}));

router.patch('/:id', authGuard, authorize('agent'), asyncHandler(async (req, res) => {
  const Hub = mongoose.model('Hub');
  const hub = await Hub.findById(req.params.id);

  if (!hub) {
    return res.status(404).json({ success: false, message: 'Hub not found.' });
  }

  hub.isOperational = !hub.isOperational;
  await hub.save();
  return res.json({ success: true, data: hub });
}));

module.exports = router;
