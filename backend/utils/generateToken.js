const jwt = require('jsonwebtoken');

const generateToken = (shopOwnerId) => {
  return jwt.sign({ id: shopOwnerId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

module.exports = generateToken;
