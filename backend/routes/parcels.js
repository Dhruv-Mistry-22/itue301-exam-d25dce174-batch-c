const express = require('express');
const mongoose = require('mongoose');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const asyncHandler = require('../utils/asyncHandler');
const calculateCharge = require('../utils/parcelPricing');
const parcelEvents = require('../utils/parcelEvents');

const router = express.Router();
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

router.post('/', authGuard, authorize('customer'), validateParcel, asyncHandler(async (req, res) => {
  const Hub = mongoose.model('Hub');
  const Customer = mongoose.model('Customer');
  const Parcel = mongoose.model('Parcel');
  const hub = await Hub.findById(req.body.originHubId);

  if (!hub || !hub.isOperational) {
    return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational.' });
  }

  const customer = await Customer.findById(req.user.id);
  if (!customer) {
    return res.status(401).json({ success: false, message: 'Customer account no longer exists.' });
  }

  const charge = calculateCharge(req.body.weightKg, req.body.serviceType);
  const trackingId = `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
  const parcel = await Parcel.create({
    trackingId,
    customerId: customer._id,
    originHubId: hub._id,
    destinationCity: req.body.destinationCity.trim(),
    weightKg: req.body.weightKg,
    serviceType: req.body.serviceType,
    charge
  });

  parcelEvents.emit('parcelBooked', {
    trackingId: parcel.trackingId,
    customerEmail: customer.email
  });

  return res.status(201).json({ success: true, data: parcel });
}));

router.get('/my', authGuard, authorize('customer'), asyncHandler(async (req, res) => {
  const Parcel = mongoose.model('Parcel');
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city');
  return res.json({ success: true, data: parcels });
}));

router.get('/agent', authGuard, authorize('agent'), asyncHandler(async (req, res) => {
  const Parcel = mongoose.model('Parcel');
  const parcels = await Parcel.find()
    .sort({ createdAt: -1 })
    .populate('customerId', 'name email')
    .populate('originHubId', 'name city');
  return res.json({ success: true, data: parcels });
}));

router.patch('/:id/cancel', authGuard, authorize('customer'), asyncHandler(async (req, res) => {
  const Parcel = mongoose.model('Parcel');
  const parcel = await Parcel.findById(req.params.id);

  if (!parcel) {
    return res.status(404).json({ success: false, message: 'Parcel not found.' });
  }

  if (parcel.customerId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can only cancel your own parcels.' });
  }

  if (parcel.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled.' });
  }

  parcel.status = 'cancelled';
  await parcel.save();
  return res.json({ success: true, data: parcel });
}));

router.patch('/:id/status', authGuard, authorize('agent'), asyncHandler(async (req, res) => {
  const Parcel = mongoose.model('Parcel');
  const parcel = await Parcel.findById(req.params.id);

  if (!parcel) {
    return res.status(404).json({ success: false, message: 'Parcel not found.' });
  }

  const currentIndex = FLOW.indexOf(parcel.status);
  const requestedIndex = FLOW.indexOf((req.body || {}).status);
  if (currentIndex < 0 || requestedIndex !== currentIndex + 1) {
    return res.status(400).json({ success: false, message: 'Parcel status must move forward by one step.' });
  }

  parcel.status = (req.body || {}).status;
  await parcel.save();
  return res.json({ success: true, data: parcel });
}));

module.exports = router;
