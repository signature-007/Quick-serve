const express = require('express');
const router = express.Router();
const {
  addCustomerAndDevice,
  qrScanSubmit,
  getShopPublicInfo,
  confirmDeviceReceipt,
  listCustomers,
} = require('../controllers/customerController');
const { notifyCustomer } = require('../controllers/deviceController');
const { protect } = require('../middleware/authMiddleware');

// Public routes (used by the customer-facing QR intake page)
router.post('/qr-scan', qrScanSubmit);
router.get('/shop/:shopId/public', getShopPublicInfo);

// Protected routes (shop owner)
router.post('/add', protect, addCustomerAndDevice);
router.post('/notify', protect, notifyCustomer);
router.get('/', protect, listCustomers);
router.put('/device/:id/confirm-receipt', protect, confirmDeviceReceipt);

module.exports = router;
