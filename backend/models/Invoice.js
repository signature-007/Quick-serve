const mongoose = require('mongoose');

const lineItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    amount: { type: Number, required: true },
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    device: { type: mongoose.Schema.Types.ObjectId, ref: 'Device', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    shopOwner: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopOwner', required: true },
    invoiceNumber: { type: String, required: true, unique: true },
    invoiceDate: { type: Date, default: Date.now },
    lineItems: { type: [lineItemSchema], default: [] },
    totalAmount: { type: Number, required: true, default: 0 },
    amountPaid: { type: Number, default: 0 },
    remainingAmount: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopOwner' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopOwner' },
  },
  { timestamps: { createdAt: 'createdOn', updatedAt: 'updatedOn' } }
);

module.exports = mongoose.model('Invoice', invoiceSchema);
