const mongoose = require('mongoose');

const modelRegistrySchema = new mongoose.Schema(
  {
    modelName: {
      type: String,
      required: true,
      trim: true
    },
    version: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    taskType: {
      type: String,
      enum: ['fake_review_detection', 'sentiment_analysis'],
      required: true
    },
    algorithm: {
      type: String,
      required: true
    },
    evaluationMetrics: {
      accuracy: { type: Number, default: null },
      precision: { type: Number, default: null },
      recall: { type: Number, default: null },
      f1Score: { type: Number, default: null },
      rocAuc: { type: Number, default: null },
      prAuc: { type: Number, default: null },
      confusionMatrix: { type: mongoose.Schema.Types.Mixed, default: null }
    },
    datasetProvenance: {
      datasetName: { type: String, default: 'Deceptive Opinion Spam Corpus / Synthetic Validated' },
      source: { type: String, default: 'Ott et al. / E-Commerce Benchmark' },
      license: { type: String, default: 'Creative Commons / Research Use' },
      sampleCount: { type: Number, default: 0 },
      stratificationNote: { type: String, default: 'Stratified 80/20 train/test split with zero reviewer leak' }
    },
    threshold: {
      type: Number,
      default: 0.70
    },
    isActive: {
      type: Boolean,
      default: false
    },
    artifactPath: {
      type: String,
      default: ''
    },
    trainedAt: {
      type: Date,
      default: Date.now
    },
    deployedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

modelRegistrySchema.index({ modelName: 1, version: 1 });
modelRegistrySchema.index({ taskType: 1, isActive: 1 });

module.exports = mongoose.model('ModelRegistry', modelRegistrySchema);
