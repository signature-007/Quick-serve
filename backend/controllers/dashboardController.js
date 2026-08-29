const asyncHandler = require('express-async-handler');
const Customer = require('../models/Customer');
const Device = require('../models/Device');
const Payment = require('../models/Payment');

const ok = (res, message, data = {}) =>
  res.status(200).json({ statusCode: '200', status: 'success', message, data });

// @route GET /api/shop-owner/dashboard
const getDashboard = asyncHandler(async (req, res) => {
  const shopOwnerId = req.shopOwner._id;

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [monthlyCustomers, completedServices, pendingServices, payments] = await Promise.all([
    Customer.countDocuments({ shopOwner: shopOwnerId, createdOn: { $gte: startOfMonth } }),
    Device.countDocuments({ shopOwner: shopOwnerId, status: { $in: ['Repair Completed', 'Delivered'] } }),
    Device.countDocuments({ shopOwner: shopOwnerId, status: { $nin: ['Repair Completed', 'Delivered'] } }),
    Payment.find({}).populate({
      path: 'device',
      match: { shopOwner: shopOwnerId },
      select: 'shopOwner',
    }),
  ]);

  const ownerPayments = payments.filter((p) => p.device);
  const totalSales = ownerPayments.reduce((sum, p) => sum + (p.advanceAmount || 0), 0);
  const advanceCollection = ownerPayments
    .filter((p) => p.paymentStatus !== 'Paid')
    .reduce((sum, p) => sum + (p.advanceAmount || 0), 0);

  ok(res, 'Dashboard data retrieved', {
    monthly_customers: monthlyCustomers,
    total_sales: totalSales,
    completed_services: completedServices,
    pending_services: pendingServices,
    advance_collection: advanceCollection,
  });
});

module.exports = { getDashboard };
