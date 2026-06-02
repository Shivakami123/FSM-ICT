const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  age: { type: Number, required: true },
  phone: { type: String, required: true },
  bloodType: { type: String, required: true },
  category: { type: String, required: true },
  units: { type: Number },
  ailments: { type: String, default: '' },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  date: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Request', requestSchema);
