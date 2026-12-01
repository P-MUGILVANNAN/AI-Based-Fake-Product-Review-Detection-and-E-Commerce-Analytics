const { check, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((err) => ({
        field: err.path || err.param,
        message: err.msg
      }))
    });
  }
  next();
};

const createProductValidation = [
  check('title')
    .trim()
    .notEmpty()
    .withMessage('Product title is required')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  check('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required'),
  check('category')
    .notEmpty()
    .withMessage('Category ID is required')
    .isMongoId()
    .withMessage('Invalid Category ID format'),
  check('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  check('stock')
    .isInt({ min: 0 })
    .withMessage('Stock must be an integer greater than or equal to 0'),
  check('sku')
    .trim()
    .notEmpty()
    .withMessage('SKU is required')
    .isLength({ min: 3, max: 50 })
    .withMessage('SKU must be between 3 and 50 characters'),
  validate
];

const updateProductValidation = [
  check('title')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  check('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  check('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock must be non-negative'),
  validate
];

module.exports = {
  createProductValidation,
  updateProductValidation
};
