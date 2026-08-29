const express = require('express');
const router = express.Router();
const { listDevices, getDevice, updateDeviceStatus } = require('../controllers/deviceController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', listDevices);
router.get('/:id', getDevice);
router.put('/update-status', updateDeviceStatus);

module.exports = router;
