const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, default: '', trim: true, lowercase: true },
    contactNumber: { type: String, required: true, trim: true },
    shopOwner: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopOwner', required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopOwner' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopOwner' },
  },
  { timestamps: { createdAt: 'createdOn', updatedAt: 'updatedOn' } }
);

module.exports = mongoose.model('Customer', customerSchema);
