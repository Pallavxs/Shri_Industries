const express = require('express');
const faqController = require('../controllers/faq.controller');
const protect = require('../middleware/auth.middleware');
const requireAdmin = require('../middleware/admin.middleware');

const router = express.Router();

router.get('/', faqController.getPublishedFaqs);

// Admin routes
router.get('/admin', protect, requireAdmin, faqController.getAllFaqsAdmin);
router.get('/admin/:id', protect, requireAdmin, faqController.getFaqByIdAdmin);
router.post('/admin', protect, requireAdmin, faqController.createFaqAdmin);
router.patch('/admin/:id', protect, requireAdmin, faqController.updateFaqAdmin);
router.patch('/admin/:id/status', protect, requireAdmin, faqController.toggleFaqStatusAdmin);
router.delete('/admin/:id', protect, requireAdmin, faqController.deleteFaqAdmin);

// Legacy admin aliases
router.post('/', protect, requireAdmin, faqController.createFaqAdmin);
router.patch('/:id', protect, requireAdmin, faqController.updateFaqAdmin);
router.delete('/:id', protect, requireAdmin, faqController.deleteFaqAdmin);

module.exports = router;
