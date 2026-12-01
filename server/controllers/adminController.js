const {
  Review,
  ReviewAnalysis,
  User,
  SellerProfile,
  Product,
  ModerationAction,
  SellerDispute,
  AuditLog
} = require('../models');
const { calculateSellerCredibility } = require('../services/credibilityService');
const { updateProductAggregates } = require('../services/mlServiceClient');
const { logAuditEvent } = require('../services/auditService');
const logger = require('../utils/logger');

/**
 * @desc    Get flagged reviews queue for administrative moderation
 * @route   GET /api/admin/reviews/flagged
 * @access  Private (Admin)
 */
const getFlaggedReviews = async (req, res) => {
  try {
    const { status = 'under_review', page = 1, limit = 15 } = req.query;

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 15;
    const skip = (pageNum - 1) * limitNum;

    const query = {
      $or: [
        { moderationStatus: status },
        { isReported: true, moderationStatus: { $ne: 'rejected_deceptive' } }
      ]
    };

    const [reviews, total] = await Promise.all([
      Review.find(query)
        .populate('product', 'title sku images price')
        .populate('customer', 'name email')
        .populate('seller', 'name email')
        .populate('analysis')
        .sort('-createdAt')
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
    logger.error(`getFlaggedReviews Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve flagged reviews queue',
      error: error.message
    });
  }
};

/**
 * @desc    Adjudicate / Moderate a flagged review
 * @route   PATCH /api/admin/reviews/:id/moderate
 * @access  Private (Admin)
 */
const moderateReview = async (req, res) => {
  try {
    const { decision, reason, internalNotes } = req.body;
    const reviewId = req.params.id;

    if (!['published', 'rejected_deceptive', 'inconclusive'].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Invalid decision. Must be 'published', 'rejected_deceptive', or 'inconclusive'."
      });
    }

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'A documented administrative reason is mandatory.'
      });
    }

    const review = await Review.findById(reviewId).populate('analysis');
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    const previousStatus = review.moderationStatus;
    review.moderationStatus = decision;
    if (decision === 'published') {
      review.isReported = false;
    }
    await review.save();

    // Create immutable ModerationAction record
    const modAction = await ModerationAction.create({
      review: reviewId,
      admin: req.user._id,
      decision,
      previousStatus,
      reason,
      internalNotes: internalNotes || '',
      aiSignalsAtModeration: review.analysis?.signals || [],
      aiFakeProbability: review.analysis?.fakeProbability || null
    });

    // Immutable System Audit Log
    await logAuditEvent({
      actor: req.user._id,
      action: 'REVIEW_MODERATED',
      entityType: 'Review',
      entityId: reviewId,
      metadata: { decision, previousStatus, reason },
      req
    });

    // Recalculate affected product ratings & sentiment
    await updateProductAggregates(review.product);

    // Recalculate seller credibility score
    await calculateSellerCredibility(review.seller);

    res.status(200).json({
      success: true,
      message: `Review successfully moderated as '${decision}'. Audit event and credibility recalculated.`,
      moderationAction: modAction
    });
  } catch (error) {
    logger.error(`moderateReview Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to process review moderation',
      error: error.message
    });
  }
};

/**
 * @desc    Get all sellers and verification applications
 * @route   GET /api/admin/sellers
 * @access  Private (Admin)
 */
const getSellers = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status) query.verificationStatus = status;

    const sellers = await SellerProfile.find(query)
      .populate('user', 'name email status createdAt lastLogin')
      .sort('-createdAt')
      .lean();

    res.status(200).json({
      success: true,
      count: sellers.length,
      sellers
    });
  } catch (error) {
    logger.error(`getSellers Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve sellers',
      error: error.message
    });
  }
};

/**
 * @desc    Approve, reject, or suspend a seller profile
 * @route   PATCH /api/admin/sellers/:id/status
 * @access  Private (Admin)
 */
const updateSellerStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    if (!['approved', 'rejected', 'suspended', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid verification status' });
    }

    const sellerProfile = await SellerProfile.findById(req.params.id);
    if (!sellerProfile) {
      return res.status(404).json({ success: false, message: 'Seller profile not found' });
    }

    sellerProfile.verificationStatus = status;
    if (status === 'approved') {
      sellerProfile.verifiedAt = new Date();
      sellerProfile.verifiedBy = req.user._id;
    } else if (rejectionReason) {
      sellerProfile.rejectionReason = rejectionReason;
    }
    await sellerProfile.save();

    // If suspended, also update User status
    if (status === 'suspended') {
      await User.findByIdAndUpdate(sellerProfile.user, { status: 'suspended' });
    } else if (status === 'approved') {
      await User.findByIdAndUpdate(sellerProfile.user, { status: 'active' });
    }

    // Recalculate credibility factor 5
    await calculateSellerCredibility(sellerProfile.user);

    await logAuditEvent({
      actor: req.user._id,
      action: 'SELLER_STATUS_CHANGED',
      entityType: 'SellerProfile',
      entityId: sellerProfile._id,
      metadata: { newStatus: status, rejectionReason },
      req
    });

    res.status(200).json({
      success: true,
      message: `Seller status updated to '${status}'.`,
      sellerProfile
    });
  } catch (error) {
    logger.error(`updateSellerStatus Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to update seller status',
      error: error.message
    });
  }
};

/**
 * @desc    Get all disputes submitted by sellers
 * @route   GET /api/admin/disputes
 * @access  Private (Admin)
 */
const getDisputes = async (req, res) => {
  try {
    const disputes = await SellerDispute.find()
      .populate('seller', 'name email')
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
    logger.error(`getDisputes Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve disputes',
      error: error.message
    });
  }
};

/**
 * @desc    Resolve a seller dispute
 * @route   PATCH /api/admin/disputes/:id/resolve
 * @access  Private (Admin)
 */
const resolveDispute = async (req, res) => {
  try {
    const { status, resolutionNotes } = req.body;
    if (!['resolved_upheld', 'resolved_overturned'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid resolution status' });
    }

    const dispute = await SellerDispute.findById(req.params.id);
    if (!dispute) {
      return res.status(404).json({ success: false, message: 'Dispute not found' });
    }

    dispute.status = status;
    dispute.reviewedBy = req.user._id;
    dispute.resolutionNotes = resolutionNotes || '';
    dispute.resolvedAt = new Date();
    await dispute.save();

    // If overturned, review status changes back to published
    if (status === 'resolved_overturned') {
      const review = await Review.findById(dispute.review);
      if (review) {
        review.moderationStatus = 'published';
        await review.save();
        await updateProductAggregates(review.product);
      }
    }

    // Recalculate seller credibility
    await calculateSellerCredibility(dispute.seller);

    await logAuditEvent({
      actor: req.user._id,
      action: 'DISPUTE_RESOLVED',
      entityType: 'SellerDispute',
      entityId: dispute._id,
      metadata: { status, resolutionNotes },
      req
    });

    res.status(200).json({
      success: true,
      message: `Dispute resolved as '${status}'.`,
      dispute
    });
  } catch (error) {
    logger.error(`resolveDispute Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to resolve dispute',
      error: error.message
    });
  }
};

/**
 * @desc    Get all users across the platform
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
const getUsers = async (req, res) => {
  try {
    const { role, status, search, page = 1, limit = 20 } = req.query;
    const query = {};
    if (role) query.role = role;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(query).select('-password').sort('-createdAt').skip(skip).limit(limitNum).lean(),
      User.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      users
    });
  } catch (error) {
    logger.error(`getUsers Error: ${error.message}`);
    res.status(500).json({ success: false, message: 'Failed to retrieve users', error: error.message });
  }
};

/**
 * @desc    Update user status (e.g. suspend or activate)
 * @route   PATCH /api/admin/users/:id/status
 * @access  Private (Admin)
 */
const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'suspended', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (user.role === 'admin' && status === 'suspended' && req.user._id.toString() === user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot suspend your own admin account' });
    }
    const previousStatus = user.status;
    user.status = status;
    await user.save();

    await logAuditEvent({
      actor: req.user._id,
      action: 'USER_STATUS_UPDATED',
      entityType: 'User',
      entityId: user._id,
      metadata: { previousStatus, newStatus: status, userEmail: user.email },
      req
    });

    res.status(200).json({ success: true, message: `User status changed to ${status}`, user });
  } catch (error) {
    logger.error(`updateUserStatus Error: ${error.message}`);
    res.status(500).json({ success: false, message: 'Failed to update user status', error: error.message });
  }
};

/**
 * @desc    Get all platform products for administrative oversight
 * @route   GET /api/admin/products
 * @access  Private (Admin)
 */
const getAdminProducts = async (req, res) => {
  try {
    const { search, category, status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } }
      ];
    }
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('seller', 'name email')
        .populate('category', 'name slug')
        .sort('-createdAt')
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      products
    });
  } catch (error) {
    logger.error(`getAdminProducts Error: ${error.message}`);
    res.status(500).json({ success: false, message: 'Failed to fetch admin products', error: error.message });
  }
};

/**
 * @desc    Update product status (e.g. archive or reactivate)
 * @route   PATCH /api/admin/products/:id/status
 * @access  Private (Admin)
 */
const updateProductStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'draft', 'archived'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid product status' });
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    const prevStatus = product.status;
    product.status = status;
    await product.save();

    await logAuditEvent({
      actor: req.user._id,
      action: 'PRODUCT_STATUS_UPDATED',
      entityType: 'Product',
      entityId: product._id,
      metadata: { prevStatus, newStatus: status, sku: product.sku },
      req
    });

    res.status(200).json({ success: true, message: `Product status updated to ${status}`, product });
  } catch (error) {
    logger.error(`updateProductStatus Error: ${error.message}`);
    res.status(500).json({ success: false, message: 'Failed to update product status', error: error.message });
  }
};

module.exports = {
  getFlaggedReviews,
  moderateReview,
  getSellers,
  updateSellerStatus,
  getDisputes,
  resolveDispute,
  getUsers,
  updateUserStatus,
  getAdminProducts,
  updateProductStatus
};
