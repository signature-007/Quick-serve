const express = require('express');
const router = express.Router();
const { checkVersion } = require('../controllers/versionController');

router.get('/check', checkVersion);

module.exports = router;
