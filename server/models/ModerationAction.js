const mongoose = require('mongoose');

const moderationActionSchema = new mongoose.Schema(
  {
    review: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Review',
      required: true
    },
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    decision: {
      type: String,
      enum: ['published', 'rejected_deceptive', 'inconclusive'],
      required: true
    },
    previousStatus: {
      type: String,
      required: true
    },
    reason: {
      type: String,
      required: [true, 'Moderation reason is required'],
      trim: true
    },
    internalNotes: {
      type: String,
      trim: true,
      default: ''
    },
    aiSignalsAtModeration: [
      {
        type: String
      }
    ],
    aiFakeProbability: {
      type: Number
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

moderationActionSchema.index({ review: 1 });
moderationActionSchema.index({ admin: 1 });
moderationActionSchema.index({ decision: 1, timestamp: -1 });

module.exports = mongoose.model('ModerationAction', moderationActionSchema);
