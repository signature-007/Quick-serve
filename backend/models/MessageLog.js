const mongoose = require('mongoose');

const messageLogSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    device: { type: mongoose.Schema.Types.ObjectId, ref: 'Device' },
    shopOwner: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopOwner', required: true },
    type: {
      type: String,
      enum: ['receipt_confirmation', 'status_update', 'invoice', 'payment_reminder', 'manual'],
      required: true,
    },
    message: { type: String, required: true },
    status: { type: String, enum: ['sent', 'failed'], default: 'sent' },
  },
  { timestamps: { createdAt: 'createdOn', updatedAt: 'updatedOn' } }
);

module.exports = mongoose.model('MessageLog', messageLogSchema);
