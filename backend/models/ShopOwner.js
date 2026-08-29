const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const shopOwnerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    contactNumber: { type: String, required: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    shopName: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    shopOpeningHours: { type: String, default: '' },
    servicesOffered: { type: [String], default: [] },
    businessLicenseNumber: { type: String, default: '' },
    qrToken: { type: String, unique: true, sparse: true }, // used to build the shop's public QR intake link
  },
  { timestamps: { createdAt: 'createdOn', updatedAt: 'updatedOn' } }
);

shopOwnerSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

shopOwnerSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('ShopOwner', shopOwnerSchema);
