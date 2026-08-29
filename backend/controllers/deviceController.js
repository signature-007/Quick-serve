const asyncHandler = require('express-async-handler');
const QRCode = require('qrcode');
const Device = require('../models/Device');
const Customer = require('../models/Customer');
const MessageLog = require('../models/MessageLog');
const { sendWhatsAppMessage } = require('../utils/whatsapp');

const ok = (res, message, data = {}) =>
  res.status(200).json({ statusCode: '200', status: 'success', message, data });

// @route GET /api/devices
const listDevices = asyncHandler(async (req, res) => {
  const filter = { shopOwner: req.shopOwner._id };
  if (req.query.status) filter.status = req.query.status;

  const devices = await Device.find(filter).populate('customer').sort({ createdOn: -1 });
  ok(res, 'Devices retrieved', devices);
});

// @route GET /api/devices/:id
const getDevice = asyncHandler(async (req, res) => {
  const device = await Device.findOne({ _id: req.params.id, shopOwner: req.shopOwner._id }).populate(
    'customer'
  );
  if (!device) {
    res.status(404);
    throw new Error('Device not found');
  }
  ok(res, 'Device retrieved', device);
});

// @route PUT /api/device/update-status
const updateDeviceStatus = asyncHandler(async (req, res) => {
  const { device_id, status, remark } = req.body;
  const device = await Device.findOne({ _id: device_id, shopOwner: req.shopOwner._id }).populate(
    'customer'
  );
  if (!device) {
    res.status(404);
    throw new Error('Device not found');
  }
  if (!Device.STATUS_VALUES.includes(status)) {
    res.status(400);
    throw new Error(`status must be one of: ${Device.STATUS_VALUES.join(', ')}`);
  }

  device.status = status;
  device.remark = remark || '';
  device.statusHistory.push({ status, remark: remark || '' });
  device.updatedBy = req.shopOwner._id;
  await device.save();

  const message = `Hi ${device.customer.name}, update on your ${device.deviceType} (Token: ${device.tokenId}): status is now "${status}".${
    remark ? ` Note: ${remark}` : ''
  }`;
  await sendWhatsAppMessage({ toNumber: device.customer.contactNumber, message });
  await MessageLog.create({
    customer: device.customer._id,
    device: device._id,
    shopOwner: req.shopOwner._id,
    type: 'status_update',
    message,
  });

  ok(res, 'Device status updated', device);
});

// @route POST /api/customer/notify  (manual message option)
const notifyCustomer = asyncHandler(async (req, res) => {
  const { customer_id, message } = req.body;
  const customer = await Customer.findOne({ _id: customer_id, shopOwner: req.shopOwner._id });
  if (!customer) {
    res.status(404);
    throw new Error('Customer not found');
  }

  await sendWhatsAppMessage({ toNumber: customer.contactNumber, message });
  await MessageLog.create({
    customer: customer._id,
    shopOwner: req.shopOwner._id,
    type: 'manual',
    message,
  });

  ok(res, 'Message sent to customer');
});

// @route GET /api/shop-owner/qr-code  (PNG data URL of the shop's intake QR code)
const getShopQrCode = asyncHandler(async (req, res) => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const intakeUrl = `${clientUrl}/intake/${req.shopOwner.qrToken || req.shopOwner._id}`;
  const dataUrl = await QRCode.toDataURL(intakeUrl);
  ok(res, 'QR code generated', { intake_url: intakeUrl, qr_data_url: dataUrl });
});

module.exports = { listDevices, getDevice, updateDeviceStatus, notifyCustomer, getShopQrCode };
