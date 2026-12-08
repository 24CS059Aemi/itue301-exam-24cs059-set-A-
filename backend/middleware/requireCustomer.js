const Customer = require('../models/Customer');
const asyncHandler = require('./asyncHandler');

module.exports = asyncHandler(async (req, res, next) => {
  const customer = await Customer.findById(req.user.id).select('email');
  if (!customer) {
    return res.status(401).json({ success: false, message: 'Account no longer exists' });
  }
  req.customer = customer;
  return next();
});
