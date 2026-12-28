const crypto = require('crypto');
const User = require('../models/User');
const PasswordReset = require('../models/PasswordReset');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken, getCookieOptions } = require('../utils/jwt');
const { toAuthUserDTO } = require('../utils/userDto');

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
  res.cookie('token', token, getCookieOptions(req));

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    user: toAuthUserDTO(user),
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
  res.cookie('token', token, getCookieOptions(req));

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    user: toAuthUserDTO(user),
  });
});

const logout = asyncHandler(async (req, res) => {
  const opts = getCookieOptions(req);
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
    user: toAuthUserDTO(req.user),
  });
});

const updateProfile = asyncHandler(async (req, res, next) => {
  const { name, phone, businessName, businessAddress } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  if (name !== undefined) user.name = String(name).trim();
  if (phone !== undefined) user.phone = String(phone).trim();
  if (businessName !== undefined) user.businessName = String(businessName).trim();
  if (businessAddress !== undefined) user.businessAddress = String(businessAddress).trim();
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: toAuthUserDTO(user),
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
  res.cookie('token', token, getCookieOptions(req));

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
