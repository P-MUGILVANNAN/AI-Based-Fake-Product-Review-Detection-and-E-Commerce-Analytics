const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories
} = require('../controllers/productController');
const {
  createProductValidation,
  updateProductValidation
} = require('../validators/productValidators');
const { protect, authorize } = require('../middleware/auth');
const { getProductReviews, submitReview } = require('../controllers/reviewController');
const { reviewSubmissionValidation } = require('../validators/reviewValidators');

// Public Category Route
router.get('/categories', getCategories);

// Public Product Catalog Routes
router.get('/', getProducts);
router.get('/:id', getProductById);

// Reviews nested under Product
router.get('/:id/reviews', getProductReviews);
router.post('/:id/reviews', protect, authorize('customer'), reviewSubmissionValidation, submitReview);

// Merchant / Admin Protected Routes
router.post('/', protect, authorize('seller', 'admin'), createProductValidation, createProduct);
router.put('/:id', protect, authorize('seller', 'admin'), updateProductValidation, updateProduct);
router.delete('/:id', protect, authorize('seller', 'admin'), deleteProduct);

module.exports = router;
