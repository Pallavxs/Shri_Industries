const express = require('express');
const rateLimit = require('express-rate-limit');
const contactController = require('../controllers/contact.controller');
const protect = require('../middleware/auth.middleware');
const requireAdmin = require('../middleware/admin.middleware');
const validate = require('../middleware/validate.middleware');
const { contactValidator, statusValidator } = require('../validators/enquiry.validator');

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 100 : 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many enquiries submitted. Please try again later.' },
});

router.post('/', contactLimiter, contactValidator, validate, contactController.createContact);
router.get('/', protect, requireAdmin, contactController.getContacts);
router.patch('/:id/status', protect, requireAdmin, statusValidator, validate, contactController.updateContactStatus);
router.delete('/:id', protect, requireAdmin, contactController.deleteContact);

module.exports = router;
