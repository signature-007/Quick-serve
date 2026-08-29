const asyncHandler = require('express-async-handler');
const ShopOwner = require('../models/ShopOwner');
const generateToken = require('../utils/generateToken');

const ok = (res, message, data = {}) =>
  res.status(200).json({ statusCode: '200', status: 'success', message, data });

// @route POST /api/shop-owner/register
const registerShopOwner = asyncHandler(async (req, res) => {
  const { owner_details, shop_details, password } = req.body;

  if (!owner_details || !shop_details || !password) {
    res.status(400);
    throw new Error('owner_details, shop_details and password are required');
  }

  const exists = await ShopOwner.findOne({ email: owner_details.email });
  if (exists) {
    res.status(400);
    throw new Error('A shop owner with this email already exists');
  }

  const owner = await ShopOwner.create({
    name: owner_details.name,
    email: owner_details.email,
    contactNumber: owner_details.contact_number,
    password,
    shopName: shop_details.shop_name,
    address: shop_details.address,
    shopOpeningHours: shop_details.shop_opening_hours || '',
    servicesOffered: shop_details.services_offered || [],
    businessLicenseNumber: shop_details.business_license_number || '',
  });

  owner.qrToken = owner._id.toString();
  await owner.save();

  ok(res, 'Shop owner registered successfully', {
    id: owner._id,
    token: generateToken(owner._id),
  });
});

// @route POST /api/shop-owner/login  (email + password)
const loginShopOwner = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const owner = await ShopOwner.findOne({ email }).select('+password');
  if (!owner || !(await owner.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  ok(res, 'Login successful', {
    token: generateToken(owner._id),
    shop_owner: {
      id: owner._id,
      name: owner.name,
      shop_name: owner.shopName,
      email: owner.email,
    },
  });
});

// @route GET /api/shop-owner/me
const getProfile = asyncHandler(async (req, res) => {
  ok(res, 'Profile retrieved', req.shopOwner);
});

// @route PUT /api/shop-owner/me
const updateProfile = asyncHandler(async (req, res) => {
  const owner = await ShopOwner.findById(req.shopOwner._id);
  const fields = [
    'name',
    'contactNumber',
    'shopName',
    'address',
    'shopOpeningHours',
    'servicesOffered',
    'businessLicenseNumber',
  ];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) owner[f] = req.body[f];
  });
  owner.updatedBy = owner._id;
  await owner.save();
  ok(res, 'Profile updated', owner);
});

module.exports = { registerShopOwner, loginShopOwner, getProfile, updateProfile };
