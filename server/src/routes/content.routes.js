const express = require('express');
const contentController = require('../controllers/content.controller');
const protect = require('../middleware/auth.middleware');
const requireAdmin = require('../middleware/admin.middleware');

const router = express.Router();

router.get('/', contentController.getSiteContent);
router.patch('/', protect, requireAdmin, contentController.updateSiteContent);

module.exports = router;
