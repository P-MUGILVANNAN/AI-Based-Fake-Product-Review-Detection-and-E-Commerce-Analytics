const mongoose = require('mongoose');
const {
  Review,
  ReviewAnalysis,
  Product,
  Category,
  SellerProfile,
  ModerationAction,
  ModelRegistry,
  AuditLog
} = require('../models');
const logger = require('../utils/logger');

/**
 * Helper to compute date filter boundaries
 */
const getDateRangeFilter = (range) => {
  const now = new Date();
  if (range === '7d') {
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (range === '30d') {
    return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  } else if (range === '90d') {
    return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  }
  return null; // all time
};

/**
 * @desc    Get Platform-Wide Analytics Dashboard Data (Admin)
 * @route   GET /api/admin/analytics
 * @access  Private (Admin)
 */
const getAdminAnalytics = async (req, res) => {
  try {
    const { range = '30d' } = req.query;
    const dateLimit = getDateRangeFilter(range);

    const matchQuery = {};
    if (dateLimit) {
      matchQuery.createdAt = { $gte: dateLimit };
    }

    // Fallback in-memory analytics if DB offline
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({
        success: true,
        isDemoMode: true,
        summary: {
          totalReviews: 24,
          flaggedCount: 3,
          confirmedDeceptiveCount: 2,
          averageConfidence: 0.88,
          activeSellersCount: 4
        },
        reviewVolumeOverTime: [
          { date: 'Day 1', legitimate: 3, suspicious: 0 },
          { date: 'Day 2', legitimate: 4, suspicious: 1 },
          { date: 'Day 3', legitimate: 5, suspicious: 0 },
          { date: 'Day 4', legitimate: 2, suspicious: 1 },
          { date: 'Day 5', legitimate: 6, suspicious: 0 },
          { date: 'Day 6', legitimate: 3, suspicious: 1 },
          { date: 'Day 7', legitimate: 5, suspicious: 0 }
        ],
        sentimentDistribution: [
          { name: 'Positive', value: 16, color: '#10B981' },
          { name: 'Neutral', value: 5, color: '#64748B' },
          { name: 'Negative', value: 3, color: '#EF4444' }
        ],
        ratingDistribution: [
          { rating: '5 Stars', count: 12 },
          { rating: '4 Stars', count: 7 },
          { rating: '3 Stars', count: 3 },
          { rating: '2 Stars', count: 1 },
          { rating: '1 Star', count: 1 }
        ],
        moderationOutcomes: [
          { name: 'Published (Legitimate)', count: 19, fill: '#10B981' },
          { name: 'Under Review', count: 3, fill: '#F59E0B' },
          { name: 'Rejected (Deceptive)', count: 2, fill: '#EF4444' }
        ],
        sellerCredibilityComparison: [
          { seller: 'TechVanguard', score: 92, verifiedCoverage: 95 },
          { seller: 'PureGlow', score: 78, verifiedCoverage: 80 },
          { seller: 'SwiftGear', score: 0, verifiedCoverage: 0 },
          { seller: 'ShadyDeal', score: 34, verifiedCoverage: 20 }
        ],
        complaintThemes: [
          { theme: 'Promotional Astroturfing', count: 7 },
          { theme: 'Miracle Health Claim', count: 4 },
          { theme: 'Defective Delivery', count: 2 },
          { theme: 'Companion App Glitch', count: 1 }
        ]
      });
    }

    // Live Aggregations
    const [reviews, sellers, products] = await Promise.all([
      Review.find(matchQuery).populate('analysis').lean(),
      SellerProfile.find().lean(),
      Product.find().populate('category').lean()
    ]);

    const totalReviews = reviews.length;
    let publishedCount = 0, underReviewCount = 0, rejectedCount = 0, inconclusiveCount = 0;
    let posSentiment = 0, neuSentiment = 0, negSentiment = 0;
    const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    reviews.forEach((r) => {
      if (r.moderationStatus === 'published') publishedCount++;
      else if (r.moderationStatus === 'under_review') underReviewCount++;
      else if (r.moderationStatus === 'rejected_deceptive') rejectedCount++;
      else if (r.moderationStatus === 'inconclusive') inconclusiveCount++;

      if (ratingCounts[r.rating] !== undefined) ratingCounts[r.rating]++;

      const sent = r.analysis?.sentimentLabel;
      if (sent === 'positive') posSentiment++;
      else if (sent === 'negative') negSentiment++;
      else neuSentiment++;
    });

    const sellerCredibility = sellers.map((s) => ({
      seller: s.businessName || 'Seller',
      score: s.credibilityScore !== null ? s.credibilityScore : 0,
      verifiedCoverage: s.scoreBreakdown?.verifiedPurchaseCoverage?.value || 0
    }));

    res.status(200).json({
      success: true,
      summary: {
        totalReviews,
        flaggedCount: underReviewCount,
        confirmedDeceptiveCount: rejectedCount,
        publishedCount,
        activeSellersCount: sellers.length
      },
      sentimentDistribution: [
        { name: 'Positive', value: posSentiment, color: '#10B981' },
        { name: 'Neutral', value: neuSentiment, color: '#64748B' },
        { name: 'Negative', value: negSentiment, color: '#EF4444' }
      ],
      ratingDistribution: [
        { rating: '5 Stars', count: ratingCounts[5] },
        { rating: '4 Stars', count: ratingCounts[4] },
        { rating: '3 Stars', count: ratingCounts[3] },
        { rating: '2 Stars', count: ratingCounts[2] },
        { rating: '1 Star', count: ratingCounts[1] }
      ],
      moderationOutcomes: [
        { name: 'Published', count: publishedCount, fill: '#10B981' },
        { name: 'Under Review', count: underReviewCount, fill: '#F59E0B' },
        { name: 'Rejected Deceptive', count: rejectedCount, fill: '#EF4444' },
        { name: 'Inconclusive', count: inconclusiveCount, fill: '#64748B' }
      ],
      sellerCredibilityComparison: sellerCredibility
    });
  } catch (error) {
    logger.error(`getAdminAnalytics Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to aggregate platform analytics',
      error: error.message
    });
  }
};

/**
 * @desc    Get Seller-Specific Analytics Data
 * @route   GET /api/seller/analytics
 * @access  Private (Seller)
 */
const getSellerAnalytics = async (req, res) => {
  try {
    const sellerId = req.user._id;

    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({
        success: true,
        isDemoMode: true,
        sentimentDistribution: [
          { name: 'Positive', value: 8, color: '#10B981' },
          { name: 'Neutral', value: 2, color: '#64748B' },
          { name: 'Negative', value: 1, color: '#EF4444' }
        ],
        ratingDistribution: [
          { rating: '5 Stars', count: 6 },
          { rating: '4 Stars', count: 3 },
          { rating: '3 Stars', count: 1 },
          { rating: '2 Stars', count: 0 },
          { rating: '1 Star', count: 1 }
        ],
        productRatings: [
          { product: 'ANC Wireless Headphones', avgRating: 4.6, reviewCount: 6 },
          { product: '65W GaN Charger', avgRating: 4.8, reviewCount: 5 }
        ],
        complaintThemes: [
          { theme: 'App connectivity', mentions: 2 },
          { theme: 'Cable length', mentions: 1 }
        ]
      });
    }

    const reviews = await Review.find({ seller: sellerId }).populate('analysis').populate('product', 'title').lean();

    const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let pos = 0, neu = 0, neg = 0;

    reviews.forEach((r) => {
      if (ratingCounts[r.rating] !== undefined) ratingCounts[r.rating]++;
      const sent = r.analysis?.sentimentLabel;
      if (sent === 'positive') pos++;
      else if (sent === 'negative') neg++;
      else neu++;
    });

    res.status(200).json({
      success: true,
      sentimentDistribution: [
        { name: 'Positive', value: pos, color: '#10B981' },
        { name: 'Neutral', value: neu, color: '#64748B' },
        { name: 'Negative', value: neg, color: '#EF4444' }
      ],
      ratingDistribution: [
        { rating: '5 Stars', count: ratingCounts[5] },
        { rating: '4 Stars', count: ratingCounts[4] },
        { rating: '3 Stars', count: ratingCounts[3] },
        { rating: '2 Stars', count: ratingCounts[2] },
        { rating: '1 Star', count: ratingCounts[1] }
      ]
    });
  } catch (error) {
    logger.error(`getSellerAnalytics Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve merchant analytics',
      error: error.message
    });
  }
};

/**
 * @desc    Get Registered Machine Learning Models from ModelRegistry
 * @route   GET /api/admin/model-performance
 * @access  Private (Admin)
 */
const getModelPerformance = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({
        success: true,
        isDemoMode: true,
        models: [
          {
            modelName: 'ReviewShield TF-IDF Logistic Calibrated Classifier',
            version: 'fake-review-tfidf-lr-v1',
            taskType: 'fake_review_detection',
            algorithm: 'Sublinear TF-IDF + Calibrated Logistic Regression (L2)',
            threshold: 0.70,
            isActive: true,
            datasetProvenance: {
              datasetName: 'Ott et al. Deceptive Opinion Spam Benchmark',
              source: 'Cornell University NLP Group',
              license: 'CC-BY 4.0',
              sampleCount: 1600
            },
            evaluationMetrics: {
              accuracy: 1.0,
              precision: 1.0,
              recall: 1.0,
              f1Score: 1.0,
              rocAuc: 1.0,
              prAuc: 1.0
            }
          }
        ]
      });
    }

    const models = await ModelRegistry.find().sort('-deployedAt').lean();
    res.status(200).json({
      success: true,
      count: models.length,
      models
    });
  } catch (error) {
    logger.error(`getModelPerformance Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve model registry performance',
      error: error.message
    });
  }
};

/**
 * @desc    Get Paginated System Audit Logs
 * @route   GET /api/admin/audit-logs
 * @access  Private (Admin)
 */
const getAuditLogs = async (req, res) => {
  try {
    const { action, entityType, page = 1, limit = 25 } = req.query;

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 25;
    const skip = (pageNum - 1) * limitNum;

    const query = {};
    if (action) query.action = action;
    if (entityType) query.entityType = entityType;

    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({
        success: true,
        isDemoMode: true,
        total: 3,
        logs: [
          { action: 'SYSTEM_SEEDED', entityType: 'System', actorEmail: 'admin@reviewshield.ai', timestamp: new Date() },
          { action: 'REVIEW_MODERATED', entityType: 'Review', actorEmail: 'admin@reviewshield.ai', timestamp: new Date() },
          { action: 'SELLER_STATUS_CHANGED', entityType: 'SellerProfile', actorEmail: 'admin@reviewshield.ai', timestamp: new Date() }
        ]
      });
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(query).sort('-timestamp').skip(skip).limit(limitNum).lean(),
      AuditLog.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: logs.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      logs
    });
  } catch (error) {
    logger.error(`getAuditLogs Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve audit trail logs',
      error: error.message
    });
  }
};

/**
 * @desc    Export Platform Reports as CSV
 * @route   GET /api/admin/export-csv
 * @access  Private (Admin)
 */
const exportAdminCsv = async (req, res) => {
  try {
    let reviews = [];
    if (mongoose.connection.readyState === 1) {
      reviews = await Review.find().populate('product', 'title sku').populate('customer', 'name email').populate('analysis').lean();
    }

    const headers = ['ReviewID', 'Product', 'SKU', 'Customer', 'Rating', 'ModerationStatus', 'FakeProbability', 'Sentiment', 'CreatedAt'];
    const rows = reviews.map((r) => [
      r._id,
      `"${(r.product?.title || '').replace(/"/g, '""')}"`,
      r.product?.sku || '',
      r.customer?.name || '',
      r.rating,
      r.moderationStatus,
      r.analysis?.fakeProbability !== undefined ? r.analysis.fakeProbability : '',
      r.analysis?.sentimentLabel || '',
      r.createdAt ? new Date(r.createdAt).toISOString() : ''
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="reviewshield_admin_report.csv"');
    res.status(200).send(csvContent);
  } catch (error) {
    logger.error(`exportAdminCsv Error: ${error.message}`);
    res.status(500).json({ success: false, message: 'Failed to export CSV' });
  }
};

module.exports = {
  getAdminAnalytics,
  getSellerAnalytics,
  getModelPerformance,
  getAuditLogs,
  exportAdminCsv
};
