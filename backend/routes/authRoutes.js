const express = require('express');
const router = express.Router();
const { registerShopOwner, loginShopOwner, getProfile, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerShopOwner);
router.post('/login', loginShopOwner);
router.get('/me', protect, getProfile);
router.put('/me', protect, updateProfile);

module.exports = router;
