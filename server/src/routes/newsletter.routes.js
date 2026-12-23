const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  subscribeNewsletter,
  getSubscribersAdmin,
  exportSubscribersCsvAdmin,
} = require('../controllers/newsletter.controller');
const protect = require('../middleware/auth.middleware');
const requireAdmin = require('../middleware/admin.middleware');

const router = express.Router();

const subscribeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 100 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many subscription attempts. Please try again later.',
  },
});

router.post('/subscribe', subscribeLimiter, subscribeNewsletter);
router.get('/', protect, requireAdmin, getSubscribersAdmin);
router.get('/export', protect, requireAdmin, exportSubscribersCsvAdmin);

module.exports = router;
