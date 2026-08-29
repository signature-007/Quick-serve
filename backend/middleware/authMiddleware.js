const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const ShopOwner = require('../models/ShopOwner');

const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.shopOwner = await ShopOwner.findById(decoded.id).select('-password');
      if (!req.shopOwner) {
        res.status(401);
        throw new Error('Not authorized, shop owner not found');
      }
      return next();
    } catch (err) {
      res.status(401);
      throw new Error('Not authorized, token failed');
    }
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token provided');
  }
});

module.exports = { protect };
