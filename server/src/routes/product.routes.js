const express = require('express');
const productController = require('../controllers/product.controller');
const protect = require('../middleware/auth.middleware');
const { optionalAuth } = require('../middleware/auth.middleware');
const requireAdmin = require('../middleware/admin.middleware');
const upload = require('../middleware/upload.middleware');
const validate = require('../middleware/validate.middleware');
const { createProductValidator, updateProductValidator } = require('../validators/product.validator');

const router = express.Router();

router.get('/', optionalAuth, productController.getProducts);
router.get('/:slug', optionalAuth, productController.getProductBySlug);
router.post(
  '/',
  protect,
  requireAdmin,
  upload.array('images', 6),
  createProductValidator,
  validate,
  productController.createProduct
);
router.patch(
  '/:id',
  protect,
  requireAdmin,
  upload.array('images', 6),
  updateProductValidator,
  validate,
  productController.updateProduct
);
router.delete('/:id', protect, requireAdmin, productController.deleteProduct);

module.exports = router;
