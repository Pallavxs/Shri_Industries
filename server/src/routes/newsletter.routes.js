const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  subscribeNewsletter,
  unsubscribeNewsletter,
  getSubscribersAdmin,
  searchSubscribersAdmin,
  getNewsletterStatsAdmin,
  updateSubscriberStatusAdmin,
  deleteSubscriberAdmin,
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

// Public routes
router.post('/subscribe', subscribeLimiter, subscribeNewsletter);
router.post('/unsubscribe', subscribeLimiter, unsubscribeNewsletter);

// Admin routes
router.get('/admin', protect, requireAdmin, getSubscribersAdmin);
router.get('/search', protect, requireAdmin, searchSubscribersAdmin);
router.get('/stats', protect, requireAdmin, getNewsletterStatsAdmin);
router.get('/export', protect, requireAdmin, exportSubscribersCsvAdmin);
router.patch('/:id/status', protect, requireAdmin, updateSubscriberStatusAdmin);
router.delete('/:id', protect, requireAdmin, deleteSubscriberAdmin);

// Legacy alias
router.get('/', protect, requireAdmin, getSubscribersAdmin);

module.exports = router;
