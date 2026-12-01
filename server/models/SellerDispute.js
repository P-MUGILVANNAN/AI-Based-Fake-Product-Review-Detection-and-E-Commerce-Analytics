const mongoose = require('mongoose');

const sellerDisputeSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    review: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Review',
      required: true
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    reason: {
      type: String,
      required: [true, 'Dispute reason is required'],
      trim: true
    },
    evidence: {
      type: String,
      required: [true, 'Evidence or explanation is required'],
      trim: true
    },
    status: {
      type: String,
      enum: ['open', 'under_review', 'resolved_upheld', 'resolved_overturned'],
      default: 'open'
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    resolutionNotes: {
      type: String,
      default: ''
    },
    resolvedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

sellerDisputeSchema.index({ seller: 1, status: 1 });
sellerDisputeSchema.index({ review: 1 });
sellerDisputeSchema.index({ status: 1 });

module.exports = mongoose.model('SellerDispute', sellerDisputeSchema);
