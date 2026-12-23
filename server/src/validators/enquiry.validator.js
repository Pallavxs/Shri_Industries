const { body } = require('express-validator');

const contactValidator = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('email').trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('phone').trim().notEmpty().withMessage('Phone number is required').isLength({ min: 7, max: 20 }),
  body('subject').trim().notEmpty().withMessage('Subject is required').isLength({ max: 150 }),
  body('message').trim().notEmpty().withMessage('Message is required').isLength({ max: 2000 }),
];

const distributorValidator = [
  body('fullName').trim().notEmpty().withMessage('Full name is required').isLength({ max: 100 }),
  body('businessName').trim().notEmpty().withMessage('Business name is required').isLength({ max: 150 }),
  body('phone').trim().notEmpty().withMessage('Phone number is required').isLength({ min: 7, max: 20 }),
  body('email').trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('city').trim().notEmpty().withMessage('City is required').isLength({ max: 80 }),
  body('state').trim().notEmpty().withMessage('State is required').isLength({ max: 80 }),
  body('businessType').trim().notEmpty().withMessage('Business type is required').isLength({ max: 80 }),
  body('message').optional().trim().isLength({ max: 2000 }),
];

const statusValidator = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['New', 'Contacted', 'In Progress', 'Completed'])
    .withMessage('Invalid enquiry status'),
];

module.exports = {
  contactValidator,
  distributorValidator,
  statusValidator,
};
