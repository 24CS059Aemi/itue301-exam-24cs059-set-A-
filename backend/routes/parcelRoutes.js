const express = require('express');
const mongoose = require('mongoose');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const requireCustomer = require('../middleware/requireCustomer');
const asyncHandler = require('../middleware/asyncHandler');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

router.post('/', authGuard, authorize('customer'), validateParcel, requireCustomer, asyncHandler(async (req, res) => {
  const hub = await Hub.findById(req.body.originHubId);
  if (!hub || !hub.isOperational) {
    return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
  }

  const baseCharge = 50 + 20 * req.body.weightKg;
  const charge = Math.round(baseCharge * (req.body.serviceType === 'express' ? 1.5 : 1));
  const parcel = await Parcel.create({
    trackingId: `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`,
    customerId: req.user.id,
    originHubId: hub.id,
    destinationCity: req.body.destinationCity.trim(),
    weightKg: req.body.weightKg,
    serviceType: req.body.serviceType || 'standard',
    charge
  });
  const responseParcel = await Parcel.findById(parcel.id).populate('originHubId', 'name city');

  setImmediate(() => parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    email: req.customer.email
  }));
  return res.status(201).json({ success: true, parcel: responseParcel });
}));

router.get('/my', authGuard, authorize('customer'), asyncHandler(async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .populate('originHubId', 'name city')
    .sort({ createdAt: -1 });
  return res.json({ success: true, parcels });
}));

router.patch('/:id/cancel', authGuard, asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid identifier' });
  }
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
  if (String(parcel.customerId) !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You cannot cancel this parcel' });
  }
  if (parcel.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
  }
  parcel.status = 'cancelled';
  await parcel.save();
  await parcel.populate('originHubId', 'name city');
  return res.json({ success: true, parcel });
}));

router.patch('/:id/status', authGuard, authorize('agent'), asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid identifier' });
  }
  const { status } = req.body;
  if (!FLOW.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid parcel status' });
  }
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
  const currentIndex = FLOW.indexOf(parcel.status);
  if (currentIndex < 0 || FLOW.indexOf(status) !== currentIndex + 1) {
    return res.status(400).json({ success: false, message: 'Status must move forward by exactly one step' });
  }
  parcel.status = status;
  await parcel.save();
  await parcel.populate('originHubId', 'name city');
  return res.json({ success: true, parcel });
}));

module.exports = router;
