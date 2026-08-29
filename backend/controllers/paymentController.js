const asyncHandler = require('express-async-handler');
const Payment = require('../models/Payment');
const Invoice = require('../models/Invoice');
const Device = require('../models/Device');
const Customer = require('../models/Customer');
const MessageLog = require('../models/MessageLog');
const { generateInvoiceNumber } = require('../utils/idGenerators');
const { sendWhatsAppMessage } = require('../utils/whatsapp');
const { streamInvoicePdf } = require('../utils/generateInvoicePdf');

const ok = (res, message, data = {}) =>
  res.status(200).json({ statusCode: '200', status: 'success', message, data });

// @route POST /api/payment/receive  (records payment + generates invoice)
const receivePaymentAndInvoice = asyncHandler(async (req, res) => {
  const { device_id, payment } = req.body;

  const device = await Device.findOne({ _id: device_id, shopOwner: req.shopOwner._id }).populate(
    'customer'
  );
  if (!device) {
    res.status(404);
    throw new Error('Device not found');
  }

  const amount = Number(payment?.payment_amount || 0);
  const method = payment?.payment_method
    ? payment.payment_method[0].toUpperCase() + payment.payment_method.slice(1).toLowerCase()
    : 'Cash';

  let paymentDoc = await Payment.findOne({ device: device._id }).sort({ createdOn: -1 });
  if (!paymentDoc) {
    paymentDoc = await Payment.create({
      device: device._id,
      totalAmount: amount,
      advanceAmount: 0,
      remainingAmount: 0,
      paymentMethod: method,
      paymentStatus: 'Pending',
      createdBy: req.shopOwner._id,
    });
  }

  const alreadyPaid = paymentDoc.advanceAmount || 0;
  const newPaid = alreadyPaid + amount;
  const total = paymentDoc.totalAmount || amount;
  paymentDoc.advanceAmount = newPaid;
  paymentDoc.remainingAmount = Math.max(total - newPaid, 0);
  paymentDoc.paymentMethod = method;
  paymentDoc.paymentStatus = newPaid <= 0 ? 'Pending' : newPaid >= total ? 'Paid' : 'Partial';
  paymentDoc.updatedBy = req.shopOwner._id;
  await paymentDoc.save();

  const invoice = await Invoice.create({
    device: device._id,
    customer: device.customer._id,
    shopOwner: req.shopOwner._id,
    invoiceNumber: generateInvoiceNumber(),
    lineItems: [{ label: `Repair charges - ${device.deviceType}`, amount: total }],
    totalAmount: total,
    amountPaid: newPaid,
    remainingAmount: paymentDoc.remainingAmount,
    createdBy: req.shopOwner._id,
  });

  const message = `Hi ${device.customer.name}, we've recorded a payment of ₹${amount} for your ${device.deviceType} (Token: ${device.tokenId}). Invoice ${invoice.invoiceNumber} - Balance due: ₹${invoice.remainingAmount}. Download: ${
    process.env.CLIENT_URL || 'http://localhost:5173'
  }/invoices/${invoice._id}`;
  await sendWhatsAppMessage({ toNumber: device.customer.contactNumber, message });
  await MessageLog.create({
    customer: device.customer._id,
    device: device._id,
    shopOwner: req.shopOwner._id,
    type: 'invoice',
    message,
  });

  ok(res, 'Payment recorded and invoice generated', {
    invoice_id: invoice._id,
    amount: total,
    paid_status: paymentDoc.paymentStatus,
  });
});

// @route GET /api/invoices
const listInvoices = asyncHandler(async (req, res) => {
  const invoices = await Invoice.find({ shopOwner: req.shopOwner._id })
    .populate('customer')
    .populate('device')
    .sort({ createdOn: -1 });
  ok(res, 'Invoices retrieved', invoices);
});

// @route GET /api/invoices/:id/pdf
const downloadInvoicePdf = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findOne({ _id: req.params.id, shopOwner: req.shopOwner._id })
    .populate('customer')
    .populate('device');
  if (!invoice) {
    res.status(404);
    throw new Error('Invoice not found');
  }
  streamInvoicePdf(res, {
    invoice,
    shopOwner: req.shopOwner,
    customer: invoice.customer,
    device: invoice.device,
  });
});

// @route POST /api/payment/reminder  (send a payment reminder for a pending balance)
const sendPaymentReminder = asyncHandler(async (req, res) => {
  const { device_id } = req.body;
  const device = await Device.findOne({ _id: device_id, shopOwner: req.shopOwner._id }).populate(
    'customer'
  );
  if (!device) {
    res.status(404);
    throw new Error('Device not found');
  }
  const paymentDoc = await Payment.findOne({ device: device._id }).sort({ createdOn: -1 });
  if (!paymentDoc || paymentDoc.remainingAmount <= 0) {
    res.status(400);
    throw new Error('No pending balance for this device');
  }

  const message = `Hi ${device.customer.name}, this is a reminder that ₹${paymentDoc.remainingAmount} is pending for your ${device.deviceType} repair (Token: ${device.tokenId}). Please clear the balance at your earliest convenience.`;
  await sendWhatsAppMessage({ toNumber: device.customer.contactNumber, message });
  await MessageLog.create({
    customer: device.customer._id,
    device: device._id,
    shopOwner: req.shopOwner._id,
    type: 'payment_reminder',
    message,
  });

  ok(res, 'Payment reminder sent');
});

module.exports = { receivePaymentAndInvoice, listInvoices, downloadInvoicePdf, sendPaymentReminder };
