const mongoose = require('mongoose');

const reviewAnalysisSchema = new mongoose.Schema(
  {
    review: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Review',
      required: true,
      unique: true
    },
    fakeProbability: {
      type: Number,
      min: 0,
      max: 1,
      default: null
    },
    predictedLabel: {
      type: String,
      enum: ['legitimate', 'suspicious'],
      default: 'legitimate'
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0
    },
    modelVersion: {
      type: String,
      default: 'fake-review-tfidf-lr-v1'
    },
    threshold: {
      type: Number,
      default: 0.70
    },
    requiresHumanReview: {
      type: Boolean,
      default: false
    },
    signals: [
      {
        type: String
      }
    ],
    sentimentLabel: {
      type: String,
      enum: ['positive', 'neutral', 'negative'],
      default: 'neutral'
    },
    sentimentScores: {
      compound: { type: Number, default: 0 },
      positive: { type: Number, default: 0 },
      neutral: { type: Number, default: 0 },
      negative: { type: Number, default: 0 }
    },
    topKeywords: [
      {
        term: String,
        score: Number
      }
    ],
    analysisStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'retrying'],
      default: 'pending'
    },
    retryCount: {
      type: Number,
      default: 0
    },
    errorMessage: {
      type: String,
      default: null
    },
    analyzedAt: {
      type: Date
    },
    rawModelResponse: {
      type: mongoose.Schema.Types.Mixed
    }
  },
  {
    timestamps: true
  }
);

reviewAnalysisSchema.index({ predictedLabel: 1, fakeProbability: -1 });
reviewAnalysisSchema.index({ analysisStatus: 1 });
reviewAnalysisSchema.index({ sentimentLabel: 1 });

module.exports = mongoose.model('ReviewAnalysis', reviewAnalysisSchema);
