const express = require('express');
const router = express.Router();
const { getDashboard } = require('../controllers/dashboardController');
const { getShopQrCode } = require('../controllers/deviceController');
const { protect } = require('../middleware/authMiddleware');

router.get('/dashboard', protect, getDashboard);
router.get('/qr-code', protect, getShopQrCode);

module.exports = router;
