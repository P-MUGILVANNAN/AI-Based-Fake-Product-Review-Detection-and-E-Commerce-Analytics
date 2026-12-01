const {
  checkHealth,
  analyzeReviewText,
  batchAnalyzeReviews,
  processReviewAnalysis
} = require('../services/mlServiceClient');
const logger = require('../utils/logger');

/**
 * @desc    Check Python ML Microservice Health
 * @route   GET /api/ai/health
 * @access  Public
 */
const getAiHealth = async (req, res) => {
  try {
    const health = await checkHealth();
    res.status(health.online ? 200 : 503).json({
      success: health.online,
      service: 'FastAPI ML Intelligence Service',
      ...health
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'ML Service unavailable',
      error: error.message
    });
  }
};

/**
 * @desc    Analyze a review text ad-hoc (Admin / Diagnostic)
 * @route   POST /api/ai/analyze-review
 * @access  Private (Admin)
 */
const analyzeReviewAdHoc = async (req, res) => {
  try {
    const { reviewText, threshold = 0.70 } = req.body;
    if (!reviewText) {
      return res.status(400).json({ success: false, message: 'reviewText is required' });
    }

    const result = await analyzeReviewText(reviewText, threshold);
    res.status(200).json({
      success: true,
      analysis: result
    });
  } catch (error) {
    logger.error(`analyzeReviewAdHoc Error: ${error.message}`);
    res.status(502).json({
      success: false,
      message: 'Failed to complete AI analysis with Python service.',
      error: error.message
    });
  }
};

/**
 * @desc    Batch analyze multiple reviews
 * @route   POST /api/ai/batch-analyze
 * @access  Private (Admin)
 */
const batchAnalyze = async (req, res) => {
  try {
    const { reviews, threshold = 0.70 } = req.body;
    if (!reviews || !Array.isArray(reviews)) {
      return res.status(400).json({ success: false, message: 'reviews array is required' });
    }

    const result = await batchAnalyzeReviews(reviews, threshold);
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error(`batchAnalyze Error: ${error.message}`);
    res.status(502).json({
      success: false,
      message: 'Failed to complete batch AI analysis.',
      error: error.message
    });
  }
};

module.exports = {
  getAiHealth,
  analyzeReviewAdHoc,
  batchAnalyze
};
