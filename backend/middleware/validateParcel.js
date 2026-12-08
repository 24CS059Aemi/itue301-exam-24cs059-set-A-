module.exports = function validateParcel(req, res, next) {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
  const { destinationCity, weightKg, serviceType, originHubId } = body;
  const validWeightType = typeof weightKg === 'number'
    || (typeof weightKg === 'string' && weightKg.trim() !== '');
  const weight = validWeightType ? Number(weightKg) : NaN;
  const errors = [];

  if (typeof destinationCity !== 'string' || !destinationCity.trim()) errors.push('destinationCity is required');
  if (!Number.isFinite(weight) || weight < 0.1 || weight > 30) errors.push('weightKg must be between 0.1 and 30');
  if (serviceType !== undefined && !['standard', 'express'].includes(serviceType)) errors.push('serviceType must be standard or express');
  if (typeof originHubId !== 'string' || !originHubId.trim()) errors.push('originHubId is required');

  if (errors.length) return res.status(400).json({ success: false, message: 'Invalid parcel', errors });
  req.body = { ...body, weightKg: weight };
  return next();
};
