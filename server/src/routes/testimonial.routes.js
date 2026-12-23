const express = require('express');
const rateLimit = require('express-rate-limit');
const testimonialController = require('../controllers/testimonial.controller');
const protect = require('../middleware/auth.middleware');
const requireAdmin = require('../middleware/admin.middleware');

const router = express.Router();

const feedbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 100 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many feedback submissions. Please try again later.' },
});

router.get('/', testimonialController.getPublishedTestimonials);
router.post('/submit', feedbackLimiter, testimonialController.submitPublicFeedback);

router.get('/admin', protect, requireAdmin, testimonialController.getAllTestimonialsAdmin);
router.post('/', protect, requireAdmin, testimonialController.createTestimonialAdmin);
router.patch('/:id', protect, requireAdmin, testimonialController.updateTestimonialAdmin);
router.delete('/:id', protect, requireAdmin, testimonialController.deleteTestimonialAdmin);

module.exports = router;
