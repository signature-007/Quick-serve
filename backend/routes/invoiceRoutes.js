const express = require('express');
const router = express.Router();
const { listInvoices, downloadInvoicePdf } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, listInvoices);
router.get('/:id/pdf', protect, downloadInvoicePdf);

module.exports = router;
