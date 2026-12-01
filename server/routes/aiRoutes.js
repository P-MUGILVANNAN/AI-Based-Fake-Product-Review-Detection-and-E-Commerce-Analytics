const express = require('express');
const router = express.Router();
const {
  getAiHealth,
  analyzeReviewAdHoc,
  batchAnalyze
} = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/auth');

// Public Health Probe for AI microservice
router.get('/health', getAiHealth);

// Admin-Protected Diagnostic & Batch Operations
router.post('/analyze-review', protect, authorize('admin'), analyzeReviewAdHoc);
router.post('/batch-analyze', protect, authorize('admin'), batchAnalyze);

module.exports = router;
