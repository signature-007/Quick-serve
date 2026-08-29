// Optional: creates one demo shop owner so you can log in immediately.
// Run with: npm run seed
require('dotenv').config();
const connectDB = require('../config/db');
const ShopOwner = require('../models/ShopOwner');

const run = async () => {
  await connectDB();

  const existing = await ShopOwner.findOne({ email: 'demo@quickserve.test' });
  if (existing) {
    console.log('Demo shop owner already exists: demo@quickserve.test / password123');
    process.exit(0);
  }

  const owner = await ShopOwner.create({
    name: 'Demo Owner',
    email: 'demo@quickserve.test',
    contactNumber: '+911234567890',
    password: 'password123',
    shopName: 'Demo Repair Shop',
    address: '123 MG Road, Bhubaneswar',
    shopOpeningHours: '10:00 AM - 8:00 PM',
    servicesOffered: ['Laptop Repair', 'Desktop Repair', 'Diagnostics'],
  });
  owner.qrToken = owner._id.toString();
  await owner.save();

  console.log('Demo shop owner created: demo@quickserve.test / password123');
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
