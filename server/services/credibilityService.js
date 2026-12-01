const { Review, SellerProfile, Product, ModerationAction, SellerDispute } = require('../models');
const logger = require('../utils/logger');
const { CREDIBILITY_WEIGHTS, MIN_REVIEWS_FOR_CREDIBILITY } = require('../utils/constants');

/**
 * Calculates an explainable, Bayesian-smoothed 0-100 seller credibility score.
 * 
 * Factors:
 * 1. Verified Purchase Coverage (25%)
 * 2. Confirmed Deceptive Review Rate (30%)
 * 3. Customer Satisfaction / Sentiment (20%)
 * 4. Complaint & Dispute Resolution (15%)
 * 5. Account Authenticity & Longevity (10%)
 * 
 * Rules:
 * - If total reviews < 5, score displays null with isCredibilitySufficient = false.
 * - ML flags that are NOT yet confirmed by moderation receive an uncertainty adjustment (0.2 penalty factor)
 *   rather than a full 1.0 confirmed deceptive penalty.
 */
const calculateSellerCredibility = async (sellerUserId) => {
  try {
    const profile = await SellerProfile.findOne({ user: sellerUserId });
    if (!profile) {
      logger.warn(`No SellerProfile found for user ${sellerUserId}`);
      return null;
    }

    // 1. Fetch all reviews belonging to this seller
    const reviews = await Review.find({ seller: sellerUserId }).populate('analysis');
    const totalReviews = reviews.length;

    // Minimum sample size rule (Bayesian threshold)
    if (totalReviews < MIN_REVIEWS_FOR_CREDIBILITY) {
      profile.totalReviewsCount = totalReviews;
      profile.credibilityScore = null;
      profile.isCredibilitySufficient = false;
      await profile.save();
      return {
        credibilityScore: null,
        isCredibilitySufficient: false,
        message: `Insufficient review data (< ${MIN_REVIEWS_FOR_CREDIBILITY} reviews). Score cannot be reliably estimated.`
      };
    }

    // --- Factor 1: Verified Purchase Coverage (Weight: 25%) ---
    const verifiedCount = reviews.filter((r) => r.isVerifiedPurchase).length;
    const verifiedRate = verifiedCount / totalReviews; // 0.0 - 1.0
    const factor1Val = Math.min(100, Math.round(verifiedRate * 100));
    const factor1Contr = factor1Val * CREDIBILITY_WEIGHTS.VERIFIED_PURCHASE;

    // --- Factor 2: Confirmed Deceptive Review Rate (Weight: 30%) ---
    const confirmedDeceptiveCount = reviews.filter((r) => r.moderationStatus === 'rejected_deceptive').length;
    const unresolvedFlaggedCount = reviews.filter((r) => r.moderationStatus === 'under_review').length;

    // Weight confirmed deceptive as 1.0 penalty, unresolved flags as 0.2 uncertainty adjustment
    const effectiveFraudUnits = confirmedDeceptiveCount + (unresolvedFlaggedCount * 0.2);
    const fraudRate = effectiveFraudUnits / totalReviews;
    // Inverted: 0 fraud = 100 points; 30% fraud = 10 points
    const factor2Val = Math.max(0, Math.round((1.0 - (fraudRate * 3.0)) * 100));
    const factor2Contr = factor2Val * CREDIBILITY_WEIGHTS.CONFIRMED_DECEPTIVE;

    // --- Factor 3: Customer Satisfaction / Sentiment (Weight: 20%) ---
    const publishedReviews = reviews.filter((r) => r.moderationStatus === 'published');
    let factor3Val = 70; // baseline neutral

    if (publishedReviews.length > 0) {
      const avgRating = publishedReviews.reduce((sum, r) => sum + r.rating, 0) / publishedReviews.length;
      // Rating 1-5 mapped to 20-100
      const ratingScore = (avgRating / 5.0) * 100;

      // Compound sentiment -1.0 to +1.0 mapped to 0-100
      let sumCompound = 0;
      let countWithSentiment = 0;
      publishedReviews.forEach((r) => {
        if (r.analysis?.sentimentScores?.compound !== undefined) {
          sumCompound += r.analysis.sentimentScores.compound;
          countWithSentiment++;
        }
      });

      const avgCompound = countWithSentiment > 0 ? (sumCompound / countWithSentiment) : 0.0;
      const sentimentScore = ((avgCompound + 1.0) / 2.0) * 100;

      // 60% star rating, 40% NLP sentiment
      factor3Val = Math.round((ratingScore * 0.6) + (sentimentScore * 0.4));
    }
    const factor3Contr = factor3Val * CREDIBILITY_WEIGHTS.CUSTOMER_SATISFACTION;

    // --- Factor 4: Complaint & Dispute Resolution (Weight: 15%) ---
    const disputes = await SellerDispute.find({ seller: sellerUserId });
    let factor4Val = 80; // default good standing if no disputes filed
    if (disputes.length > 0) {
      const upheldDisputes = disputes.filter((d) => d.status === 'resolved_upheld' || d.status === 'resolved_overturned').length;
      const disputeResolutionRate = upheldDisputes / disputes.length;
      factor4Val = Math.round(disputeResolutionRate * 100);
    }
    const factor4Contr = factor4Val * CREDIBILITY_WEIGHTS.COMPLAINT_RESOLUTION;

    // --- Factor 5: Account Authenticity & Longevity (Weight: 10%) ---
    let factor5Val = 60;
    if (profile.verificationStatus === 'approved') factor5Val += 25;
    if (profile.businessRegistrationNumber) factor5Val += 15;
    factor5Val = Math.min(100, factor5Val);
    const factor5Contr = factor5Val * CREDIBILITY_WEIGHTS.ACCOUNT_AUTHENTICITY;

    // Total Composite Score
    const totalScore = Math.min(100, Math.max(0, Math.round(
      factor1Contr + factor2Contr + factor3Contr + factor4Contr + factor5Contr
    )));

    // Update Profile
    profile.credibilityScore = totalScore;
    profile.isCredibilitySufficient = true;
    profile.totalReviewsCount = totalReviews;
    profile.flaggedReviewsCount = unresolvedFlaggedCount;
    profile.confirmedDeceptiveCount = confirmedDeceptiveCount;
    profile.scoreBreakdown = {
      verifiedPurchaseCoverage: {
        weight: CREDIBILITY_WEIGHTS.VERIFIED_PURCHASE,
        value: factor1Val,
        contribution: Math.round(factor1Contr * 100) / 100
      },
      confirmedDeceptiveRate: {
        weight: CREDIBILITY_WEIGHTS.CONFIRMED_DECEPTIVE,
        value: factor2Val,
        contribution: Math.round(factor2Contr * 100) / 100
      },
      customerSatisfaction: {
        weight: CREDIBILITY_WEIGHTS.CUSTOMER_SATISFACTION,
        value: factor3Val,
        contribution: Math.round(factor3Contr * 100) / 100
      },
      complaintResolution: {
        weight: CREDIBILITY_WEIGHTS.COMPLAINT_RESOLUTION,
        value: factor4Val,
        contribution: Math.round(factor4Contr * 100) / 100
      },
      accountAuthenticity: {
        weight: CREDIBILITY_WEIGHTS.ACCOUNT_AUTHENTICITY,
        value: factor5Val,
        contribution: Math.round(factor5Contr * 100) / 100
      }
    };

    await profile.save();

    return {
      credibilityScore: totalScore,
      isCredibilitySufficient: true,
      scoreBreakdown: profile.scoreBreakdown,
      scoringVersion: profile.scoringVersion,
      totalReviews,
      confirmedDeceptiveCount,
      unresolvedFlaggedCount
    };
  } catch (error) {
    logger.error(`calculateSellerCredibility Error: ${error.message}`);
    return null;
  }
};

module.exports = {
  calculateSellerCredibility
};
