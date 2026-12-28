const mongoose = require('mongoose');
const Product = require('../models/Product');
const User = require('../models/User');
const Contact = require('../models/Contact');
const DistributorEnquiry = require('../models/DistributorEnquiry');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalProducts,
    totalUsers,
    totalContacts,
    totalDistributors,
    recentContacts,
    recentDistributors,
  ] = await Promise.all([
    Product.countDocuments(),
    User.countDocuments(),
    Contact.countDocuments(),
    DistributorEnquiry.countDocuments(),
    Contact.find().select('name subject status createdAt').sort({ createdAt: -1 }).limit(5),
    DistributorEnquiry.find()
      .select('businessName fullName city state status createdAt')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  res.status(200).json({
    success: true,
    stats: {
      totalProducts,
      totalUsers,
      totalContacts,
      totalDistributors,
    },
    recentContacts,
    recentDistributors,
  });
});

const getUsers = asyncHandler(async (req, res) => {
  const { search = '', role = '', status = '', sort = 'newest', page = 1, limit = 20 } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (status === 'active') filter.isActive = true;
  if (status === 'inactive') filter.isActive = false;

  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const sortOption = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(filter).select('-password').sort(sortOption).skip(skip).limit(limitNum),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    users,
    pagination: {
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      limit: limitNum,
    },
  });
});

const getUserStats = asyncHandler(async (req, res) => {
  const [total, active, inactive, admins, customers] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    User.countDocuments({ isActive: false }),
    User.countDocuments({ role: 'admin' }),
    User.countDocuments({ role: 'customer' }),
  ]);

  res.status(200).json({
    success: true,
    stats: {
      total,
      active,
      inactive,
      admins,
      customers,
    },
  });
});

const getUserById = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid user ID.', 400));
  }
  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    return next(new AppError('User not found.', 404));
  }
  res.status(200).json({ success: true, user });
});

const toggleUserStatus = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid user ID.', 400));
  }
  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  if (user._id.toString() === req.user._id.toString()) {
    return next(new AppError('You cannot deactivate your own admin account.', 400));
  }

  const nextStatus =
    typeof req.body.isActive === 'boolean' ? req.body.isActive : !user.isActive;
  user.isActive = nextStatus;
  await user.save();

  res.status(200).json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully.`,
    user,
  });
});

module.exports = {
  getDashboardStats,
  getUsers,
  getUserStats,
  getUserById,
  toggleUserStatus,
};
