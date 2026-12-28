const jwt = require('jsonwebtoken');

const signToken = (userId, role) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  return jwt.sign({ id: userId, role }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
};

const verifyToken = (token) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  return jwt.verify(token, secret);
};

const getCookieOptions = (req) => {
  const isHttpsRequest = Boolean(
    req && (req.secure || req.headers?.['x-forwarded-proto'] === 'https')
  );
  const isProdOrHosted =
    process.env.NODE_ENV === 'production' ||
    process.env.RENDER === 'true' ||
    isHttpsRequest;
  const sameSite = process.env.COOKIE_SAME_SITE || (isProdOrHosted ? 'none' : 'lax');
  return {
    httpOnly: true,
    secure: isProdOrHosted || sameSite === 'none',
    sameSite,
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  };
};

module.exports = {
  signToken,
  verifyToken,
  getCookieOptions,
};
