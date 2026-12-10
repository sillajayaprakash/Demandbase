const mongoose = require('mongoose');

const EVENT_TYPES = [
  'page_view',
  'pricing_view',
  'brochure_download',
  'enquiry',
  'repeat_visit',
];

const activitySchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      default: null,
    },
    visitorId: {
      type: String,
      trim: true,
    },
    sessionId: {
      type: String,
      required: true,
      trim: true,
    },
    eventType: {
      type: String,
      enum: EVENT_TYPES,
      required: true,
    },
    page: {
      type: String,
      required: true,
      trim: true,
    },
    idempotencyKey: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    occurredAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

activitySchema.index({ companyId: 1, occurredAt: -1 });
activitySchema.index({ sessionId: 1 });

module.exports = mongoose.model('Activity', activitySchema);
