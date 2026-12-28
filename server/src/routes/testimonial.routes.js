const express = require('express');
const rateLimit = require('express-rate-limit');
const testimonialController = require('../controllers/testimonial.controller');
const protect = require('../middleware/auth.middleware');
const { optionalAuth } = require('../middleware/auth.middleware');
const requireAdmin = require('../middleware/admin.middleware');
const upload = require('../middleware/upload.middleware');

const router = express.Router();

const feedbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 100 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many feedback submissions. Please try again later.' },
});

router.get('/', testimonialController.getPublishedTestimonials);
router.post('/submit', optionalAuth, feedbackLimiter, testimonialController.submitPublicFeedback);

// Admin routes
router.get('/admin', protect, requireAdmin, testimonialController.getAllTestimonialsAdmin);
router.get('/admin/:id', protect, requireAdmin, testimonialController.getTestimonialByIdAdmin);
router.post(
  '/admin',
  protect,
  requireAdmin,
  upload.single('image'),
  testimonialController.createTestimonialAdmin
);
router.patch(
  '/admin/:id',
  protect,
  requireAdmin,
  upload.single('image'),
  testimonialController.updateTestimonialAdmin
);
router.patch(
  '/admin/:id/status',
  protect,
  requireAdmin,
  testimonialController.toggleTestimonialStatusAdmin
);
router.patch(
  '/admin/:id/featured',
  protect,
  requireAdmin,
  testimonialController.toggleTestimonialFeaturedAdmin
);
router.delete('/admin/:id', protect, requireAdmin, testimonialController.deleteTestimonialAdmin);

// Legacy admin aliases
router.post(
  '/',
  protect,
  requireAdmin,
  upload.single('image'),
  testimonialController.createTestimonialAdmin
);
router.patch(
  '/:id',
  protect,
  requireAdmin,
  upload.single('image'),
  testimonialController.updateTestimonialAdmin
);
router.delete('/:id', protect, requireAdmin, testimonialController.deleteTestimonialAdmin);

module.exports = router;
