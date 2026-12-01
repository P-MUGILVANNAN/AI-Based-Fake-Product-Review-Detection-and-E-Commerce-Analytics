module.exports = {
  ROLES: {
    CUSTOMER: 'customer',
    SELLER: 'seller',
    ADMIN: 'admin'
  },
  USER_STATUS: {
    ACTIVE: 'active',
    SUSPENDED: 'suspended',
    PENDING: 'pending'
  },
  SELLER_VERIFICATION: {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    SUSPENDED: 'suspended'
  },
  PRODUCT_STATUS: {
    ACTIVE: 'active',
    DRAFT: 'draft',
    ARCHIVED: 'archived'
  },
  ORDER_STATUS: {
    PENDING: 'pending',
    PROCESSING: 'processing',
    SHIPPED: 'shipped',
    DELIVERED: 'delivered',
    CANCELLED: 'cancelled'
  },
  MODERATION_STATUS: {
    PENDING_ANALYSIS: 'pending_analysis',
    UNDER_REVIEW: 'under_review',
    PUBLISHED: 'published',
    REJECTED_DECEPTIVE: 'rejected_deceptive',
    INCONCLUSIVE: 'inconclusive'
  },
  PREDICTED_LABEL: {
    LEGITIMATE: 'legitimate',
    SUSPICIOUS: 'suspicious'
  },
  SENTIMENT_LABEL: {
    POSITIVE: 'positive',
    NEUTRAL: 'neutral',
    NEGATIVE: 'negative'
  },
  CREDIBILITY_WEIGHTS: {
    VERIFIED_PURCHASE: 0.25,
    CONFIRMED_DECEPTIVE: 0.30,
    CUSTOMER_SATISFACTION: 0.20,
    COMPLAINT_RESOLUTION: 0.15,
    ACCOUNT_AUTHENTICITY: 0.10
  },
  MIN_REVIEWS_FOR_CREDIBILITY: 5,
  DEFAULT_ML_THRESHOLD: 0.70
};
