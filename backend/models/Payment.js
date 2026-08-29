const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    device: { type: mongoose.Schema.Types.ObjectId, ref: 'Device', required: true },
    totalAmount: { type: Number, required: true, default: 0 },
    advanceAmount: { type: Number, default: 0 },
    remainingAmount: { type: Number, default: 0 },
    paymentMethod: { type: String, enum: ['Cash', 'Card', 'Online'], default: 'Cash' },
    paymentStatus: { type: String, enum: ['Paid', 'Partial', 'Pending'], default: 'Pending' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopOwner' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopOwner' },
  },
  { timestamps: { createdAt: 'createdOn', updatedAt: 'updatedOn' } }
);

module.exports = mongoose.model('Payment', paymentSchema);
