const { Review, Product, Order, ReviewReport, ReviewAnalysis } = require('../models');
const { logAuditEvent } = require('../services/auditService');
const { processReviewAnalysis } = require('../services/mlServiceClient');
const logger = require('../utils/logger');

/**
 * @desc    Get paginated published reviews for a product
 * @route   GET /api/products/:id/reviews
 * @access  Public
 */
const getProductReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = '-createdAt' } = req.query;

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skip = (pageNum - 1) * limitNum;

    // Only return reviews that are published (or public-accessible)
    const query = {
      product: req.params.id,
      moderationStatus: 'published'
    };

    const [reviews, total] = await Promise.all([
      Review.find(query)
        .populate('customer', 'name avatar')
        .populate('analysis', 'predictedLabel signals sentimentLabel sentimentScores')
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Review.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: reviews.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      reviews
    });
  } catch (error) {
    logger.error(`getProductReviews Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve product reviews',
      error: error.message
    });
  }
};

/**
 * @desc    Submit a review for a product (Customer only, verified purchase checked)
 * @route   POST /api/products/:id/reviews
 * @access  Private (Customer)
 */
const submitReview = async (req, res) => {
  try {
    const { rating, title, reviewText, images = [] } = req.body;
    const productId = req.params.id;
    const customerId = req.user._id;

    // 1. Verify Product Existence
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    // 2. Prevent Review Duplication (one review per customer per product)
    const existingReview = await Review.findOne({ product: productId, customer: customerId });
    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted a review for this product. You can view or update it in My Reviews.'
      });
    }

    // 3. Verified Purchase Verification
    // Check if customer has an Order containing this product with delivered status
    const matchingOrder = await Order.findOne({
      customer: customerId,
      status: 'delivered',
      'items.product': productId
    });

    const isVerifiedPurchase = !!matchingOrder;

    // 4. Create Review in pending_analysis moderationStatus
    const review = await Review.create({
      product: productId,
      customer: customerId,
      seller: product.seller,
      order: matchingOrder ? matchingOrder._id : null,
      isVerifiedPurchase,
      rating,
      title,
      reviewText,
      images,
      moderationStatus: 'pending_analysis'
    });

    // 5. Audit Log
    await logAuditEvent({
      actor: customerId,
      action: 'REVIEW_SUBMITTED',
      entityType: 'Review',
      entityId: review._id,
      metadata: { productId, isVerifiedPurchase, rating },
      req
    });

    // 6. Trigger AI Analysis Pipeline (deception detection + sentiment analysis)
    // Run analysis asynchronously so submission responds promptly, with immediate background triage
    processReviewAnalysis(review._id).catch((err) => {
      logger.error(`Background AI analysis error for review ${review._id}: ${err.message}`);
    });

    res.status(201).json({
      success: true,
      message: isVerifiedPurchase
        ? 'Verified purchase review submitted! It is being analyzed by our AI integrity engine.'
        : 'Review submitted. It is being analyzed by our AI integrity engine.',
      review: {
        id: review._id,
        rating: review.rating,
        title: review.title,
        reviewText: review.reviewText,
        isVerifiedPurchase: review.isVerifiedPurchase,
        moderationStatus: review.moderationStatus,
        createdAt: review.createdAt
      }
    });
  } catch (error) {
    logger.error(`submitReview Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to submit review',
      error: error.message
    });
  }
};

/**
 * @desc    Get current customer's personal review history
 * @route   GET /api/reviews/my-reviews
 * @access  Private (Customer)
 */
const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ customer: req.user._id })
      .populate('product', 'title images price averageRating sku')
      .populate('seller', 'name')
      .populate('analysis', 'predictedLabel fakeProbability sentimentLabel signals')
      .sort('-createdAt')
      .lean();

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews
    });
  } catch (error) {
    logger.error(`getMyReviews Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch personal reviews',
      error: error.message
    });
  }
};

/**
 * @desc    Report a suspicious review
 * @route   POST /api/reviews/:id/report
 * @access  Private (Customer/Seller/Admin)
 */
const reportReview = async (req, res) => {
  try {
    const { reason, details } = req.body;
    const reviewId = req.params.id;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found.'
      });
    }

    // Check if user already reported this review
    const existingReport = await ReviewReport.findOne({
      review: reviewId,
      reportedBy: req.user._id
    });

    if (existingReport) {
      return res.status(400).json({
        success: false,
        message: 'You have already reported this review. Our moderation team is investigating.'
      });
    }

    const report = await ReviewReport.create({
      review: reviewId,
      reportedBy: req.user._id,
      reason,
      details: details || '',
      status: 'pending'
    });

    // Increment review report count
    review.isReported = true;
    review.reportCount = (review.reportCount || 0) + 1;
    // If multiple reports, elevate to under_review if currently published
    if (review.reportCount >= 2 && review.moderationStatus === 'published') {
      review.moderationStatus = 'under_review';
    }
    await review.save();

    await logAuditEvent({
      actor: req.user._id,
      action: 'REVIEW_REPORTED',
      entityType: 'Review',
      entityId: review._id,
      metadata: { reason },
      req
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for your report. Our integrity and moderation team will review this submission.',
      reportId: report._id
    });
  } catch (error) {
    logger.error(`reportReview Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to report review',
      error: error.message
    });
  }
};

/**
 * @desc    Update customer review
 * @route   PUT /api/reviews/:id
 * @access  Private (Customer/Admin)
 */
const updateReview = async (req, res) => {
  try {
    const { rating, title, reviewText } = req.body;
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    if (review.customer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden: You can only edit your own reviews' });
    }

    if (rating !== undefined) review.rating = rating;
    if (title) review.title = title;
    if (reviewText) {
      review.reviewText = reviewText;
      review.moderationStatus = 'pending_analysis'; // Re-triage on content change
    }
    await review.save();

    await logAuditEvent({
      actor: req.user._id,
      action: 'REVIEW_UPDATED',
      entityType: 'Review',
      entityId: review._id,
      metadata: { rating: review.rating },
      req
    });

    if (reviewText) {
      processReviewAnalysis(review._id).catch((err) => {
        logger.error(`AI re-analysis error on review edit: ${err.message}`);
      });
    }

    res.status(200).json({ success: true, message: 'Review updated successfully. Re-evaluating with AI.', review });
  } catch (error) {
    logger.error(`updateReview Error: ${error.message}`);
    res.status(500).json({ success: false, message: 'Failed to update review', error: error.message });
  }
};

/**
 * @desc    Delete customer review
 * @route   DELETE /api/reviews/:id
 * @access  Private (Customer/Admin)
 */
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    if (review.customer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const productId = review.product;
    await Review.findByIdAndDelete(req.params.id);
    if (review.analysis) {
      await ReviewAnalysis.findByIdAndDelete(review.analysis);
    }
    const { updateProductAggregates } = require('../services/mlServiceClient');
    await updateProductAggregates(productId);

    await logAuditEvent({
      actor: req.user._id,
      action: 'REVIEW_DELETED',
      entityType: 'Review',
      entityId: review._id,
      metadata: { productId },
      req
    });

    res.status(200).json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    logger.error(`deleteReview Error: ${error.message}`);
    res.status(500).json({ success: false, message: 'Failed to delete review', error: error.message });
  }
};

module.exports = {
  getProductReviews,
  submitReview,
  getMyReviews,
  reportReview,
  updateReview,
  deleteReview
};
