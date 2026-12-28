const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyToken } = require('../utils/jwt');

const protect = asyncHandler(async (req, res, next) => {
  let token = req.cookies?.token;

  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (process.env.AUTH_DEBUG === 'true') {
    console.info('[AUTH_DEBUG]', {
      path: req.originalUrl,
      hasCookieHeader: Boolean(req.headers.cookie),
      hasTokenCookie: Boolean(req.cookies?.token),
      hasAuthHeader: Boolean(req.headers.authorization),
      origin: req.headers.origin || null,
      forwardedProto: req.headers['x-forwarded-proto'] || null,
      nodeEnv: process.env.NODE_ENV || 'development',
    });
  }

  if (!token) {
    return next(new AppError('Authentication required. Please log in.', 401));
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    return next(new AppError('Invalid or expired session. Please log in again.', 401));
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    return next(new AppError('Account no longer exists.', 401));
  }

  if (!user.isActive) {
    return next(new AppError('Your account has been deactivated. Contact support.', 403));
  }

  req.user = user;
  next();
});

const optionalAuth = async (req, res, next) => {
  try {
    let token = req.cookies?.token;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) return next();

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);
    if (user && user.isActive) {
      req.user = user;
    }
  } catch {
    // Ignore invalid/expired token for public optional auth
  }
  next();
};

module.exports = protect;
module.exports.optionalAuth = optionalAuth;

