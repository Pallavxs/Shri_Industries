const crypto = require('crypto');
const User = require('../models/User');
const PasswordReset = require('../models/PasswordReset');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken, getCookieOptions } = require('../utils/jwt');

const sanitizeUser = (user) => {
  const pic = user.profilePicture?.url ? user.profilePicture : user.avatar || { url: '', publicId: '' };
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    profilePicture: pic,
    avatar: pic,
    businessName: user.businessName || '',
  businessAddress: user.businessAddress || '',
  notificationPreferences: user.notificationPreferences || {
    enquiryUpdates: true,
    productAnnouncements: false,
    newsletter: false,
    businessUpdates: false,
  },
  deactivationRequested: Boolean(user.deactivationRequested),
  deactivationRequestedAt: user.deactivationRequestedAt || null,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
  };
};

const register = asyncHandler(async (req, res, next) => {
  const { name, email, phone, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return next(new AppError('An account with this email already exists.', 409));
  }

  // Explicitly force role to 'customer' - never allow public admin registration
  const user = await User.create({
    name,
    email,
    phone,
    password,
    role: 'customer',
  });

  const token = signToken(user._id, user.role);
  res.cookie('token', token, getCookieOptions());

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    user: sanitizeUser(user),
  });
});

const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid email or password.', 401));
  }

  if (!user.isActive) {
    return next(new AppError('Your account is deactivated. Please contact support.', 403));
  }

  const token = signToken(user._id, user.role);
  res.cookie('token', token, getCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    user: sanitizeUser(user),
  });
});

const logout = asyncHandler(async (req, res) => {
  const opts = getCookieOptions();
  res.clearCookie('token', {
    httpOnly: opts.httpOnly,
    secure: opts.secure,
    sameSite: opts.sameSite,
    path: '/',
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: sanitizeUser(req.user),
  });
});

const updateProfile = asyncHandler(async (req, res, next) => {
  const { name, phone } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  if (name) user.name = name.trim();
  if (phone) user.phone = phone.trim();
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: sanitizeUser(user),
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  let devToken = null;
  if (user && user.isActive) {
    await PasswordReset.deleteMany({ userId: user._id });

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    await PasswordReset.create({
      userId: user._id,
      tokenHash,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    });

    if (process.env.NODE_ENV === 'development') {
      devToken = rawToken;
    }
  }

  res.status(200).json({
    success: true,
    message: 'If an account exists for that email, password reset instructions have been generated.',
    ...(devToken ? { resetToken: devToken } : {}),
  });
});

const resetPassword = asyncHandler(async (req, res, next) => {
  const { token, password } = req.body;
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const resetRecord = await PasswordReset.findOne({
    tokenHash,
    expiresAt: { $gt: new Date() },
  });

  if (!resetRecord) {
    return next(new AppError('Reset token is invalid or has expired.', 400));
  }

  const user = await User.findById(resetRecord.userId).select('+password');
  if (!user) {
    return next(new AppError('Account not found.', 404));
  }

  user.password = password;
  await user.save();
  await PasswordReset.deleteMany({ userId: user._id });

  res.status(200).json({
    success: true,
    message: 'Password has been reset successfully. You can now log in.',
  });
});

const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!user || !(await user.comparePassword(currentPassword))) {
    return next(new AppError('Current password is incorrect.', 401));
  }

  user.password = newPassword;
  await user.save();

  const token = signToken(user._id, user.role);
  res.cookie('token', token, getCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Password changed successfully.',
  });
});

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  forgotPassword,
  resetPassword,
  changePassword,
};
