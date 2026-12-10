const mongoose = require('mongoose');

const COMPANY_STATUSES = ['Prospect', 'Customer', 'Inactive'];
const INTENT_CATEGORIES = ['Low', 'Medium', 'High'];

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    website: {
      type: String,
      trim: true,
    },
    industry: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    employeeCount: {
      type: Number,
      min: 0,
    },
    annualRevenue: {
      type: Number,
      min: 0,
    },
    companySize: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: COMPANY_STATUSES,
      default: 'Prospect',
    },
    intentScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    intentCategory: {
      type: String,
      enum: INTENT_CATEGORIES,
      default: 'Low',
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

companySchema.index({ name: 1 });
companySchema.index({ industry: 1, location: 1, companySize: 1 });
companySchema.index({ status: 1, intentScore: -1 });
companySchema.index({ assignedTo: 1 });

module.exports = mongoose.model('Company', companySchema);
