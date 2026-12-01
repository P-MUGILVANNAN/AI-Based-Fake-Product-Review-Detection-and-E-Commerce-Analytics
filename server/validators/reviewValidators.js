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

const reviewSubmissionValidation = [
  check('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5 stars'),
  check('title')
    .trim()
    .notEmpty()
    .withMessage('Review title is required')
    .isLength({ min: 3, max: 150 })
    .withMessage('Review title must be between 3 and 150 characters'),
  check('reviewText')
    .trim()
    .notEmpty()
    .withMessage('Review content is required')
    .isLength({ min: 5, max: 5000 })
    .withMessage('Review content must be between 5 and 5000 characters'),
  validate
];

const reportReviewValidation = [
  check('reason')
    .isIn([
      'fake_promotional',
      'competitor_sabotage',
      'inappropriate_content',
      'irrelevant_product',
      'incentivized_review',
      'other'
    ])
    .withMessage('Invalid reporting category reason'),
  check('details')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Report details cannot exceed 1000 characters'),
  validate
];

module.exports = {
  reviewSubmissionValidation,
  reportReviewValidation
};
