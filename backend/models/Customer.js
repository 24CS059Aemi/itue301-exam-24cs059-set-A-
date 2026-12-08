const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address']
    },
    password: { type: String, required: true, select: false, minlength: 8 },
    phone: { type: String, trim: true },
    role: { type: String, enum: ['customer', 'agent', 'admin'], default: 'customer' }
  },
  { timestamps: true, collection: 'Customer' }
);

module.exports = mongoose.model('Customer', customerSchema);
