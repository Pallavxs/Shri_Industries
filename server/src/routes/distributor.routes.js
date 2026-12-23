const express = require('express');
const rateLimit = require('express-rate-limit');
const distributorController = require('../controllers/distributor.controller');
const protect = require('../middleware/auth.middleware');
const requireAdmin = require('../middleware/admin.middleware');
const validate = require('../middleware/validate.middleware');
const { distributorValidator, statusValidator } = require('../validators/enquiry.validator');

const router = express.Router();

const distributorLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 100 : 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many distributor applications submitted. Please try again later.',
  },
});

router.post('/', distributorLimiter, distributorValidator, validate, distributorController.createDistributorEnquiry);
router.get('/', protect, requireAdmin, distributorController.getDistributorEnquiries);
router.patch(
  '/:id/status',
  protect,
  requireAdmin,
  statusValidator,
  validate,
  distributorController.updateDistributorStatus
);
router.delete('/:id', protect, requireAdmin, distributorController.deleteDistributorEnquiry);

module.exports = router;
