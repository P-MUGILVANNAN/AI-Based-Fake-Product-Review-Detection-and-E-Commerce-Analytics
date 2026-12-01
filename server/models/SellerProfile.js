const mongoose = require('mongoose');

const sellerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
      maxlength: [150, 'Business name cannot exceed 150 characters']
    },
    businessRegistrationNumber: {
      type: String,
      trim: true,
      default: ''
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: ''
    },
    contactPhone: {
      type: String,
      trim: true,
      default: ''
    },
    businessAddress: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      country: { type: String, default: 'India' },
      zipCode: { type: String, default: '' }
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'suspended'],
      default: 'pending'
    },
    verifiedAt: {
      type: Date
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rejectionReason: {
      type: String,
      default: ''
    },
    // Explainable 0-100 credibility heuristic
    credibilityScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null // null signifies insufficient review/sales data to reliably compute
    },
    isCredibilitySufficient: {
      type: Boolean,
      default: false
    },
    scoreBreakdown: {
      verifiedPurchaseCoverage: {
        weight: { type: Number, default: 0.25 },
        value: { type: Number, default: 0 },
        contribution: { type: Number, default: 0 }
      },
      confirmedDeceptiveRate: {
        weight: { type: Number, default: 0.30 },
        value: { type: Number, default: 0 },
        contribution: { type: Number, default: 0 }
      },
      customerSatisfaction: {
        weight: { type: Number, default: 0.20 },
        value: { type: Number, default: 0 },
        contribution: { type: Number, default: 0 }
      },
      complaintResolution: {
        weight: { type: Number, default: 0.15 },
        value: { type: Number, default: 0 },
        contribution: { type: Number, default: 0 }
      },
      accountAuthenticity: {
        weight: { type: Number, default: 0.10 },
        value: { type: Number, default: 0 },
        contribution: { type: Number, default: 0 }
      }
    },
    scoringVersion: {
      type: String,
      default: 'v1.0-bayesian'
    },
    totalReviewsCount: {
      type: Number,
      default: 0
    },
    flaggedReviewsCount: {
      type: Number,
      default: 0
    },
    confirmedDeceptiveCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

sellerProfileSchema.index({ verificationStatus: 1 });
sellerProfileSchema.index({ credibilityScore: -1 });

module.exports = mongoose.model('SellerProfile', sellerProfileSchema);
