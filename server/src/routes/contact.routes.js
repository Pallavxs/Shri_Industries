const express = require('express');
const contactController = require('../controllers/contact.controller');
const protect = require('../middleware/auth.middleware');
const requireAdmin = require('../middleware/admin.middleware');
const validate = require('../middleware/validate.middleware');
const { contactValidator, statusValidator } = require('../validators/enquiry.validator');

const router = express.Router();

router.post('/', contactValidator, validate, contactController.createContact);
router.get('/', protect, requireAdmin, contactController.getContacts);
router.patch('/:id/status', protect, requireAdmin, statusValidator, validate, contactController.updateContactStatus);
router.delete('/:id', protect, requireAdmin, contactController.deleteContact);

module.exports = router;
