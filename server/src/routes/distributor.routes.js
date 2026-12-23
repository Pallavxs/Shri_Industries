const express = require('express');
const distributorController = require('../controllers/distributor.controller');
const protect = require('../middleware/auth.middleware');
const requireAdmin = require('../middleware/admin.middleware');
const validate = require('../middleware/validate.middleware');
const { distributorValidator, statusValidator } = require('../validators/enquiry.validator');

const router = express.Router();

router.post('/', distributorValidator, validate, distributorController.createDistributorEnquiry);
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
