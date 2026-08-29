const express = require('express');
const router = express.Router();
const { receivePaymentAndInvoice, sendPaymentReminder } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.post('/receive', protect, receivePaymentAndInvoice);
router.post('/reminder', protect, sendPaymentReminder);

module.exports = router;
