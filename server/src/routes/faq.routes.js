const express = require('express');
const faqController = require('../controllers/faq.controller');
const protect = require('../middleware/auth.middleware');
const requireAdmin = require('../middleware/admin.middleware');

const router = express.Router();

router.get('/', faqController.getPublishedFaqs);

router.get('/admin', protect, requireAdmin, faqController.getAllFaqsAdmin);
router.post('/', protect, requireAdmin, faqController.createFaqAdmin);
router.patch('/:id', protect, requireAdmin, faqController.updateFaqAdmin);
router.delete('/:id', protect, requireAdmin, faqController.deleteFaqAdmin);

module.exports = router;
