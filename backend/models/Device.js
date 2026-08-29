const mongoose = require('mongoose');

const STATUS_VALUES = [
  'Awaiting Repair',
  'In Progress',
  'Awaiting Parts',
  'On Hold',
  'Repair Completed',
  'Delivered',
];

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUS_VALUES, required: true },
    remark: { type: String, default: '' },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const deviceSchema = new mongoose.Schema(
  {
    tokenId: { type: String, required: true, unique: true }, // customer-facing tracking token
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    shopOwner: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopOwner', required: true },
    deviceType: { type: String, required: true },
    deviceModel: { type: String, default: '' },
    issueDescription: { type: String, required: true },
    status: { type: String, enum: STATUS_VALUES, default: 'Awaiting Repair' },
    remark: { type: String, default: '' },
    statusHistory: { type: [statusHistorySchema], default: [] },
    source: { type: String, enum: ['manual', 'qr'], default: 'manual' },
    confirmedAt: { type: Date }, // device receipt confirmation
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopOwner' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopOwner' },
  },
  { timestamps: { createdAt: 'createdOn', updatedAt: 'updatedOn' } }
);

deviceSchema.STATUS_VALUES = STATUS_VALUES;
module.exports = mongoose.model('Device', deviceSchema);
module.exports.STATUS_VALUES = STATUS_VALUES;
