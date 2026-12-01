const {
  Product,
  Review,
  SellerProfile,
  SellerDispute,
  Order
} = require('../models');
const { calculateSellerCredibility } = require('../services/credibilityService');
const { logAuditEvent } = require('../services/auditService');
const logger = require('../utils/logger');

/**
 * @desc    Get Seller Dashboard overview stats (isolated to seller's own products)
 * @route   GET /api/seller/dashboard
 * @access  Private (Seller)
 */
const getSellerDashboard = async (req, res) => {
  try {
    const sellerId = req.user._id;

    const [profile, products, reviews] = await Promise.all([
      SellerProfile.findOne({ user: sellerId }),
      Product.find({ seller: sellerId, status: { $ne: 'archived' } }).lean(),
      Review.find({ seller: sellerId }).lean()
    ]);

    const totalProducts = products.length;
    const totalReviews = reviews.length;
    const publishedReviews = reviews.filter((r) => r.moderationStatus === 'published');
    const flaggedReviews = reviews.filter((r) => r.moderationStatus === 'under_review');
    const confirmedDeceptive = reviews.filter((r) => r.moderationStatus === 'rejected_deceptive');

    const avgRating = publishedReviews.length
      ? publishedReviews.reduce((sum, r) => sum + r.rating, 0) / publishedReviews.length
      : 0;

    res.status(200).json({
      success: true,
      stats: {
        businessName: profile?.businessName || req.user.name,
        verificationStatus: profile?.verificationStatus || 'pending',
        credibilityScore: profile?.credibilityScore,
        isCredibilitySufficient: profile?.isCredibilitySufficient || false,
        totalProducts,
        totalReviews,
        publishedReviewsCount: publishedReviews.length,
        flaggedReviewsCount: flaggedReviews.length,
        confirmedDeceptiveCount: confirmedDeceptive.length,
        averageRating: Math.round(avgRating * 10) / 10
      }
    });
  } catch (error) {
    logger.error(`getSellerDashboard Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to load seller dashboard',
      error: error.message
    });
  }
};

/**
 * @desc    Get detailed explainable credibility score and 5-factor breakdown
 * @route   GET /api/seller/credibility
 * @access  Private (Seller)
 */
const getSellerCredibility = async (req, res) => {
  try {
    const sellerId = req.user._id;

    // Recalculate to ensure up-to-date score
    const credData = await calculateSellerCredibility(sellerId);
    const profile = await SellerProfile.findOne({ user: sellerId });

    res.status(200).json({
      success: true,
      credibilityScore: profile?.credibilityScore,
      isCredibilitySufficient: profile?.isCredibilitySufficient,
      scoringVersion: profile?.scoringVersion || 'v1.0-bayesian',
      scoreBreakdown: profile?.scoreBreakdown,
      sampleRequirements: {
        minimumReviewsRequired: 5,
        totalReviewsCount: profile?.totalReviewsCount || 0
      },
      disclaimer: 'ReviewShield AI credibility is an explainable Bayesian heuristic derived from objective transactional patterns and human-moderated reviews, not an absolute guarantee.'
    });
  } catch (error) {
    logger.error(`getSellerCredibility Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve seller credibility breakdown',
      error: error.message
    });
  }
};

/**
 * @desc    Get all reviews for seller's own products
 * @route   GET /api/seller/reviews
 * @access  Private (Seller)
 */
const getSellerReviews = async (req, res) => {
  try {
    const sellerId = req.user._id;
    const { status, page = 1, limit = 20 } = req.query;

    const query = { seller: sellerId };
    if (status) query.moderationStatus = status;

    const reviews = await Review.find(query)
      .populate('product', 'title sku images price')
      .populate('customer', 'name email')
      .populate('analysis')
      .sort('-createdAt')
      .lean();

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews
    });
  } catch (error) {
    logger.error(`getSellerReviews Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve seller's product reviews",
      error: error.message
    });
  }
};

/**
 * @desc    Submit an evidentiary dispute regarding a flagged review
 * @route   POST /api/seller/disputes
 * @access  Private (Seller)
 */
const createDispute = async (req, res) => {
  try {
    const { reviewId, reason, evidence } = req.body;
    const sellerId = req.user._id;

    if (!reviewId || !reason || !evidence) {
      return res.status(400).json({
        success: false,
        message: 'reviewId, reason, and evidence description are required.'
      });
    }

    // Verify review belongs to this seller
    const review = await Review.findOne({ _id: reviewId, seller: sellerId });
    if (!review) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only file disputes for reviews submitted on your own products.'
      });
    }

    const dispute = await SellerDispute.create({
      seller: sellerId,
      review: reviewId,
      product: review.product,
      reason,
      evidence,
      status: 'open'
    });

    review.appealStatus = 'submitted';
    await review.save();

    await logAuditEvent({
      actor: sellerId,
      action: 'SELLER_DISPUTE_FILED',
      entityType: 'SellerDispute',
      entityId: dispute._id,
      metadata: { reviewId, reason },
      req
    });

    res.status(201).json({
      success: true,
      message: 'Dispute submitted successfully. Our integrity team will review your evidence.',
      dispute
    });
  } catch (error) {
    logger.error(`createDispute Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to submit dispute',
      error: error.message
    });
  }
};

/**
 * @desc    Get all disputes submitted by this seller
 * @route   GET /api/seller/disputes
 * @access  Private (Seller)
 */
const getSellerDisputes = async (req, res) => {
  try {
    const sellerId = req.user._id;

    const disputes = await SellerDispute.find({ seller: sellerId })
      .populate('review')
      .populate('product', 'title sku')
      .sort('-createdAt')
      .lean();

    res.status(200).json({
      success: true,
      count: disputes.length,
      disputes
    });
  } catch (error) {
    logger.error(`getSellerDisputes Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve disputes',
      error: error.message
    });
  }
};

module.exports = {
  getSellerDashboard,
  getSellerCredibility,
  getSellerReviews,
  createDispute,
  getSellerDisputes
};
