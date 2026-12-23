const { body } = require('express-validator');

const createProductValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ max: 150 })
    .withMessage('Product name cannot exceed 150 characters'),
  body('shortDescription')
    .trim()
    .notEmpty()
    .withMessage('Short description is required')
    .isLength({ max: 300 })
    .withMessage('Short description cannot exceed 300 characters'),
  body('description').trim().notEmpty().withMessage('Full description is required'),
  body('category').notEmpty().withMessage('Category is required').isMongoId().withMessage('Invalid category ID'),
];

const updateProductValidator = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Product name cannot be empty')
    .isLength({ max: 150 })
    .withMessage('Product name cannot exceed 150 characters'),
  body('shortDescription')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Short description cannot be empty')
    .isLength({ max: 300 })
    .withMessage('Short description cannot exceed 300 characters'),
  body('category').optional().isMongoId().withMessage('Invalid category ID'),
];

module.exports = {
  createProductValidator,
  updateProductValidator,
};
