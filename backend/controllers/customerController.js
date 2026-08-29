const asyncHandler = require('express-async-handler');
const Customer = require('../models/Customer');
const Device = require('../models/Device');
const Payment = require('../models/Payment');
const ShopOwner = require('../models/ShopOwner');
const MessageLog = require('../models/MessageLog');
const { generateTokenId } = require('../utils/idGenerators');
const { sendWhatsAppMessage } = require('../utils/whatsapp');

const ok = (res, message, data = {}) =>
  res.status(200).json({ statusCode: '200', status: 'success', message, data });

const createCustomerAndDevice = async ({ shopOwnerId, customer, device, payment, source }) => {
  const newCustomer = await Customer.create({
    name: customer.name,
    email: customer.email || '',
    contactNumber: customer.contact_number,
    shopOwner: shopOwnerId,
    createdBy: shopOwnerId,
  });

  const newDevice = await Device.create({
    tokenId: generateTokenId(),
    customer: newCustomer._id,
    shopOwner: shopOwnerId,
    deviceType: device.device_type,
    deviceModel: device.device_model || '',
    issueDescription: device.issue_description,
    status: 'Awaiting Repair',
    source,
    statusHistory: [{ status: 'Awaiting Repair', remark: 'Device intake created' }],
    createdBy: shopOwnerId,
  });

  let newPayment = null;
  if (payment && (payment.advance_amount || payment.total_amount)) {
    const total = Number(payment.total_amount || 0);
    const advance = Number(payment.advance_amount || 0);
    newPayment = await Payment.create({
      device: newDevice._id,
      totalAmount: total,
      advanceAmount: advance,
      remainingAmount: Math.max(total - advance, 0),
      paymentStatus: advance <= 0 ? 'Pending' : advance >= total ? 'Paid' : 'Partial',
      createdBy: shopOwnerId,
    });
  }

  return { newCustomer, newDevice, newPayment };
};

// @route POST /api/customer/add  (manual entry by shop owner)
const addCustomerAndDevice = asyncHandler(async (req, res) => {
  const { customer, device, payment } = req.body;
  if (!customer || !device) {
    res.status(400);
    throw new Error('customer and device details are required');
  }

  const { newCustomer, newDevice } = await createCustomerAndDevice({
    shopOwnerId: req.shopOwner._id,
    customer,
    device,
    payment,
    source: 'manual',
  });

  ok(res, 'Customer and device details added successfully', {
    device_id: newDevice._id,
    customer_id: newCustomer._id,
    token_id: newDevice.tokenId,
  });
});

// @route POST /api/customer/qr-scan  (public - customer self-entry via shop QR code)
const qrScanSubmit = asyncHandler(async (req, res) => {
  const { shop_id, customer, device } = req.body;
  if (!shop_id || !customer || !device) {
    res.status(400);
    throw new Error('shop_id, customer and device details are required');
  }

  const shopOwner = await ShopOwner.findById(shop_id);
  if (!shopOwner) {
    res.status(404);
    throw new Error('Shop not found for the given shop_id');
  }

  const { newCustomer, newDevice } = await createCustomerAndDevice({
    shopOwnerId: shopOwner._id,
    customer,
    device,
    source: 'qr',
  });

  ok(res, 'Details submitted successfully via QR scan', {
    token_id: newDevice.tokenId,
    device_id: newDevice._id,
  });
});

// @route GET /api/shop-owner/:shopId/public  (public - shop info shown on the QR landing page)
const getShopPublicInfo = asyncHandler(async (req, res) => {
  const shop = await ShopOwner.findById(req.params.shopId).select(
    'shopName address shopOpeningHours servicesOffered'
  );
  if (!shop) {
    res.status(404);
    throw new Error('Shop not found');
  }
  ok(res, 'Shop info retrieved', shop);
});

// @route PUT /api/device/:id/confirm-receipt  (device receipt confirmation)
const confirmDeviceReceipt = asyncHandler(async (req, res) => {
  const device = await Device.findOne({ _id: req.params.id, shopOwner: req.shopOwner._id }).populate(
    'customer'
  );
  if (!device) {
    res.status(404);
    throw new Error('Device not found');
  }

  device.confirmedAt = new Date();
  device.updatedBy = req.shopOwner._id;
  await device.save();

  const message = `Hi ${device.customer.name}, we've received your ${device.deviceType} (Token: ${device.tokenId}) at ${req.shopOwner.shopName}. We'll keep you posted on repair progress.`;
  await sendWhatsAppMessage({ toNumber: device.customer.contactNumber, message });
  await MessageLog.create({
    customer: device.customer._id,
    device: device._id,
    shopOwner: req.shopOwner._id,
    type: 'receipt_confirmation',
    message,
  });

  ok(res, 'Device receipt confirmed', device);
});

// @route GET /api/customers  (list, with devices)
const listCustomers = asyncHandler(async (req, res) => {
  const customers = await Customer.find({ shopOwner: req.shopOwner._id }).sort({ createdOn: -1 });
  const devices = await Device.find({ shopOwner: req.shopOwner._id });
  const devicesByCustomer = devices.reduce((acc, d) => {
    const key = d.customer.toString();
    acc[key] = acc[key] || [];
    acc[key].push(d);
    return acc;
  }, {});

  const result = customers.map((c) => ({
    ...c.toObject(),
    devices: devicesByCustomer[c._id.toString()] || [],
  }));

  ok(res, 'Customers retrieved', result);
});

module.exports = {
  addCustomerAndDevice,
  qrScanSubmit,
  getShopPublicInfo,
  confirmDeviceReceipt,
  listCustomers,
};
