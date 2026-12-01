const express = require('express');
const router = express.Router();
const {
  getMyReviews,
  reportReview,
  updateReview,
  deleteReview
} = require('../controllers/reviewController');
const { reportReviewValidation } = require('../validators/reviewValidators');
const { protect, authorize } = require('../middleware/auth');

// Customer Review History
router.get('/my-reviews', protect, authorize('customer'), getMyReviews);

// Edit or Delete Review (owner or admin)
router.put('/:id', protect, authorize('customer', 'admin'), updateReview);
router.delete('/:id', protect, authorize('customer', 'admin'), deleteReview);

// Report Suspicious Review (any authenticated user)
router.post('/:id/report', protect, reportReviewValidation, reportReview);

module.exports = router;
