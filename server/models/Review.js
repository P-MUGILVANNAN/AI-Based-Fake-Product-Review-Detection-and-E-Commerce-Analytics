const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required']
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer reference is required']
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Seller reference is required']
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      default: null
    },
    isVerifiedPurchase: {
      type: Boolean,
      default: false
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Minimum rating is 1'],
      max: [5, 'Maximum rating is 5']
    },
    title: {
      type: String,
      required: [true, 'Review title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    reviewText: {
      type: String,
      required: [true, 'Review text is required'],
      trim: true,
      minlength: [5, 'Review must be at least 5 characters long'],
      maxlength: [5000, 'Review cannot exceed 5000 characters']
    },
    images: [
      {
        type: String
      }
    ],
    moderationStatus: {
      type: String,
      enum: ['pending_analysis', 'under_review', 'published', 'rejected_deceptive', 'inconclusive'],
      default: 'pending_analysis'
    },
    analysis: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ReviewAnalysis'
    },
    isReported: {
      type: Boolean,
      default: false
    },
    reportCount: {
      type: Number,
      default: 0
    },
    appealStatus: {
      type: String,
      enum: ['none', 'submitted', 'under_review', 'resolved'],
      default: 'none'
    }
  },
  {
    timestamps: true
  }
);

// One review per customer per product
reviewSchema.index({ product: 1, customer: 1 }, { unique: true });
reviewSchema.index({ seller: 1, moderationStatus: 1 });
reviewSchema.index({ moderationStatus: 1, createdAt: -1 });

module.exports = mongoose.model('Review', reviewSchema);
