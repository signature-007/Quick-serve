const mongoose = require('mongoose');

const appVersionSchema = new mongoose.Schema(
  {
    versionCode: { type: String, required: true },
    versionName: { type: String, required: true },
    isMandatoryUpdate: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopOwner' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopOwner' },
  },
  { timestamps: { createdAt: 'createdOn', updatedAt: 'updatedOn' } }
);

module.exports = mongoose.model('AppVersion', appVersionSchema);
