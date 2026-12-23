const express = require('express');
const categoryController = require('../controllers/category.controller');
const protect = require('../middleware/auth.middleware');
const requireAdmin = require('../middleware/admin.middleware');
const upload = require('../middleware/upload.middleware');
const validate = require('../middleware/validate.middleware');
const { createCategoryValidator, updateCategoryValidator } = require('../validators/category.validator');

const router = express.Router();

router.get('/', categoryController.getCategories);
router.post(
  '/',
  protect,
  requireAdmin,
  upload.single('image'),
  createCategoryValidator,
  validate,
  categoryController.createCategory
);
router.patch(
  '/:id',
  protect,
  requireAdmin,
  upload.single('image'),
  updateCategoryValidator,
  validate,
  categoryController.updateCategory
);
router.delete('/:id', protect, requireAdmin, categoryController.deleteCategory);

module.exports = router;
