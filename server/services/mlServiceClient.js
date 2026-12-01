const axios = require('axios');
const { Review, ReviewAnalysis, Product, SellerProfile } = require('../models');
const logger = require('../utils/logger');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';
const ML_API_KEY = process.env.ML_SERVICE_API_KEY || 'reviewshield_internal_ml_service_token_2026';

const mlClient = axios.create({
  baseURL: ML_SERVICE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
    'X-Service-Token': ML_API_KEY
  }
});

/**
 * Execute HTTP request with exponential backoff retry
 */
const requestWithRetry = async (fn, retries = 2, delay = 500) => {
  try {
    return await fn();
  } catch (error) {
    if (retries <= 0) throw error;
    logger.warn(`ML Service request failed, retrying in ${delay}ms... (${retries} retries left)`);
    await new Promise((resolve) => setTimeout(resolve, delay));
    return requestWithRetry(fn, retries - 1, delay * 2);
  }
};

/**
 * Check ML Service Health
 */
const checkHealth = async () => {
  try {
    const res = await mlClient.get('/health');
    return { online: true, data: res.data };
  } catch (error) {
    return { online: false, error: error.message };
  }
};

/**
 * Analyze single review text (returns deception and sentiment analysis)
 */
const analyzeReviewText = async (reviewText, threshold = 0.70) => {
  return requestWithRetry(async () => {
    const res = await mlClient.post('/predict/analyze', {
      review_text: reviewText,
      threshold
    });
    return res.data;
  });
};

/**
 * High-throughput batch review analysis
 */
const batchAnalyzeReviews = async (reviews, threshold = 0.70) => {
  return requestWithRetry(async () => {
    const res = await mlClient.post('/predict/batch', {
      reviews,
      threshold
    });
    return res.data;
  });
};

/**
 * Process end-to-end review analysis lifecycle:
 * 1. Calls ML microservice
 * 2. Persists ReviewAnalysis record
 * 3. Updates Review moderationStatus (auto-publishes low risk or routes to human moderation)
 * 4. Updates Product aggregate sentiment and star ratings
 */
const processReviewAnalysis = async (reviewId) => {
  try {
    const review = await Review.findById(reviewId);
    if (!review) {
      logger.error(`Review not found for analysis: ${reviewId}`);
      return null;
    }

    let mlResponse = null;

    try {
      mlResponse = await analyzeReviewText(review.reviewText);
    } catch (mlErr) {
      // NEVER silently treat failed analysis as legitimate
      logger.error(`ML Service unavailable for review ${reviewId}: ${mlErr.message}`);

      // Record failed analysis state & route to human review
      const failedAnalysis = await ReviewAnalysis.findOneAndUpdate(
        { review: reviewId },
        {
          review: reviewId,
          analysisStatus: 'failed',
          errorMessage: mlErr.message,
          requiresHumanReview: true,
          analyzedAt: new Date()
        },
        { upsert: true, new: true }
      );

      review.analysis = failedAnalysis._id;
      review.moderationStatus = 'under_review';
      await review.save();
      return { success: false, review, error: mlErr.message };
    }

    const { deception, sentiment } = mlResponse;

    // Create or update ReviewAnalysis record
    const analysis = await ReviewAnalysis.findOneAndUpdate(
      { review: reviewId },
      {
        review: reviewId,
        fakeProbability: deception.fakeProbability,
        predictedLabel: deception.predictedLabel,
        confidence: deception.confidence,
        modelVersion: deception.modelVersion,
        threshold: deception.threshold,
        requiresHumanReview: deception.requiresHumanReview,
        signals: deception.signals,
        sentimentLabel: sentiment.sentimentLabel,
        sentimentScores: {
          compound: sentiment.compoundScore,
          positive: sentiment.probabilities?.positive || 0,
          neutral: sentiment.probabilities?.neutral || 0,
          negative: sentiment.probabilities?.negative || 0
        },
        analysisStatus: 'completed',
        analyzedAt: new Date(),
        rawModelResponse: mlResponse
      },
      { upsert: true, new: true }
    );

    // Apply Triage Policy:
    // Low risk (< 0.40 fakeProbability) AND verified purchase -> eligible for auto-publication
    // High risk (>= threshold) or unverified with borderline signals -> enters human moderation queue
    if (deception.fakeProbability < 0.40 && review.isVerifiedPurchase) {
      review.moderationStatus = 'published';
    } else if (deception.fakeProbability >= deception.threshold) {
      review.moderationStatus = 'under_review';
    } else {
      // Moderate / inconclusive risk
      review.moderationStatus = 'under_review';
    }

    review.analysis = analysis._id;
    await review.save();

    // Recalculate Product Aggregates if published
    if (review.moderationStatus === 'published') {
      await updateProductAggregates(review.product);
    }

    return { success: true, review, analysis };
  } catch (error) {
    logger.error(`processReviewAnalysis Error: ${error.message}`);
    return null;
  }
};

/**
 * Recalculate product average rating and sentiment breakdown
 */
const updateProductAggregates = async (productId) => {
  try {
    const publishedReviews = await Review.find({
      product: productId,
      moderationStatus: 'published'
    }).populate('analysis');

    if (!publishedReviews.length) return;

    const total = publishedReviews.length;
    const avgRating = publishedReviews.reduce((sum, r) => sum + r.rating, 0) / total;

    let pos = 0, neu = 0, neg = 0, sumCompound = 0;

    publishedReviews.forEach((r) => {
      const sent = r.analysis?.sentimentScores?.compound || 0;
      sumCompound += sent;
      if (sent >= 0.05) pos++;
      else if (sent <= -0.05) neg++;
      else neu++;
    });

    await Product.findByIdAndUpdate(productId, {
      averageRating: Math.round(avgRating * 10) / 10,
      totalReviewCount: total,
      sentimentSummary: {
        positiveCount: pos,
        neutralCount: neu,
        negativeCount: neg,
        averageCompound: Math.round((sumCompound / total) * 100) / 100
      }
    });
  } catch (error) {
    logger.error(`updateProductAggregates Error: ${error.message}`);
  }
};

module.exports = {
  checkHealth,
  analyzeReviewText,
  batchAnalyzeReviews,
  processReviewAnalysis,
  updateProductAggregates
};
