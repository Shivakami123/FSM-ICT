const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipientEmail: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, required: true },
  read: { type: Boolean, default: false },
  timestamp: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
