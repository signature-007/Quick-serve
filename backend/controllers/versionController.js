const asyncHandler = require('express-async-handler');
const AppVersion = require('../models/AppVersion');

const CURRENT_VERSION_CODE = '2.0.1';

// @route GET /api/version/check
const checkVersion = asyncHandler(async (req, res) => {
  const clientVersion = req.query.version_code || '0';
  const latest = await AppVersion.findOne().sort({ createdOn: -1 });

  const newVersionCode = latest ? latest.versionCode : CURRENT_VERSION_CODE;
  const isUpdateRequired = clientVersion !== newVersionCode;

  res.status(200).json({
    statusCode: '200',
    status: 'success',
    message: 'Version check successful',
    data: {
      is_update_required: isUpdateRequired,
      mandatory: latest ? latest.isMandatoryUpdate : false,
      new_version_code: newVersionCode,
    },
  });
});

module.exports = { checkVersion };
