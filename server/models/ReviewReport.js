const mongoose = require('mongoose');

const reviewReportSchema = new mongoose.Schema(
  {
    review: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Review',
      required: true
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    reason: {
      type: String,
      enum: [
        'fake_promotional',
        'competitor_sabotage',
        'inappropriate_content',
        'irrelevant_product',
        'incentivized_review',
        'other'
      ],
      required: [true, 'Report reason is required']
    },
    details: {
      type: String,
      trim: true,
      maxlength: [1000, 'Details cannot exceed 1000 characters'],
      default: ''
    },
    status: {
      type: String,
      enum: ['pending', 'investigating', 'resolved_action_taken', 'dismissed'],
      default: 'pending'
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

reviewReportSchema.index({ review: 1 });
reviewReportSchema.index({ status: 1 });
reviewReportSchema.index({ reportedBy: 1 });

module.exports = mongoose.model('ReviewReport', reviewReportSchema);
