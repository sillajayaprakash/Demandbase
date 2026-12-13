const mongoose = require('mongoose');
const { Activity, Company } = require('../models');
const ApiError = require('../utils/ApiError');
const { createNotification } = require('./notificationService');

const SCORING_RULES = {
  demo_page_view: {
    key: 'demo_page_view',
    label: 'Demo Home Page View (/demo)',
    eventType: 'page_view',
    weight: 5,
  },
  product_page_view: {
    key: 'product_page_view',
    label: 'Product Page View (/demo/product)',
    eventType: 'page_view',
    weight: 10,
  },
  pricing_view: {
    key: 'pricing_view',
    label: 'Pricing Page View',
    eventType: 'pricing_view',
    weight: 20,
  },
  brochure_download: {
    key: 'brochure_download',
    label: 'Brochure Download',
    eventType: 'brochure_download',
    weight: 15,
  },
  enquiry: {
    key: 'enquiry',
    label: 'Enquiry Submission',
    eventType: 'enquiry',
    weight: 30,
  },
  repeat_visit: {
    key: 'repeat_visit',
    label: 'Repeat Visit',
    eventType: 'repeat_visit',
    weight: 10,
  },
};

function normalizePagePath(page) {
  if (typeof page !== 'string') return '';
  const trimmed = page.trim();
  if (!trimmed) return '';
  return trimmed.replace(/\/+$/, '') || '/';
}

function getScoringRuleForActivity(activity) {
  if (!activity || typeof activity.eventType !== 'string') {
    return null;
  }

  const page = normalizePagePath(activity.page);

  switch (activity.eventType) {
    case 'page_view':
      if (page === '/demo') return SCORING_RULES.demo_page_view;
      if (page === '/demo/product') return SCORING_RULES.product_page_view;
      return null;
    case 'pricing_view':
      return SCORING_RULES.pricing_view;
    case 'brochure_download':
      return SCORING_RULES.brochure_download;
    case 'enquiry':
      return SCORING_RULES.enquiry;
    case 'repeat_visit':
      return SCORING_RULES.repeat_visit;
    default:
      return null;
  }
}

function getActivityWeight(activity) {
  const rule = getScoringRuleForActivity(activity);
  return rule ? rule.weight : 0;
}

function getIntentCategory(score) {
  const numericScore = Number(score) || 0;
  if (numericScore >= 70) return 'High';
  if (numericScore >= 40) return 'Medium';
  return 'Low';
}

function calculateIntentFromActivities(activities = []) {
  const seenKeys = new Set();
  const seenIds = new Set();
  const counts = {};

  for (const key of Object.keys(SCORING_RULES)) {
    counts[key] = 0;
  }

  let rawScore = 0;
  let eligibleActivityCount = 0;

  for (const activity of activities) {
    if (!activity) continue;

    if (activity.idempotencyKey && typeof activity.idempotencyKey === 'string') {
      const key = activity.idempotencyKey.trim();
      if (key) {
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);
      }
    }

    if (activity._id) {
      const idStr = String(activity._id);
      if (seenIds.has(idStr)) continue;
      seenIds.add(idStr);
    }

    const rule = getScoringRuleForActivity(activity);
    if (!rule) continue;

    counts[rule.key] += 1;
    rawScore += rule.weight;
    eligibleActivityCount += 1;
  }

  const intentScore = Math.min(100, rawScore);
  const intentCategory = getIntentCategory(intentScore);

  const breakdown = Object.values(SCORING_RULES).map((rule) => ({
    key: rule.key,
    label: rule.label,
    eventType: rule.eventType,
    weight: rule.weight,
    count: counts[rule.key],
    points: counts[rule.key] * rule.weight,
  }));

  return {
    intentScore,
    intentCategory,
    rawScore,
    eligibleActivityCount,
    breakdown,
  };
}

async function recalculateCompanyIntentScore(companyId) {
  if (!companyId || !mongoose.Types.ObjectId.isValid(companyId)) {
    return null;
  }

  try {
    const company = await Company.findById(companyId);
    if (!company) {
      return null;
    }

    const activities = await Activity.find({ companyId }).sort({ occurredAt: -1 });
    const scoring = calculateIntentFromActivities(activities);

    const updatedCompany = await Company.findByIdAndUpdate(
      companyId,
      {
        intentScore: scoring.intentScore,
        intentCategory: scoring.intentCategory,
      },
      { new: true }
    );

    if (scoring.intentScore >= 70 && updatedCompany?.assignedTo) {
      await createNotification({
        recipientId: updatedCompany.assignedTo,
        type: 'high_intent_company',
        title: 'High-Intent Company',
        message: `${updatedCompany.name} reached a High intent score of ${scoring.intentScore}.`,
        relatedEntityType: 'Company',
        relatedEntityId: updatedCompany._id,
      }).catch(() => {});
    }

    return {
      company: updatedCompany,
      ...scoring,
    };
  } catch (err) {
    console.error('Failed to recalculate company intent score:', err);
    return null;
  }
}

async function getCompanyIntentBreakdown(companyId, currentUser) {
  if (!mongoose.Types.ObjectId.isValid(companyId)) {
    throw new ApiError(400, 'INVALID_ID', 'Invalid company ID');
  }

  const company = await Company.findById(companyId).lean();
  if (!company) {
    throw new ApiError(404, 'COMPANY_NOT_FOUND', 'Company not found');
  }

  if (
    currentUser &&
    currentUser.role === 'Sales Representative' &&
    String(company.assignedTo) !== String(currentUser._id)
  ) {
    throw new ApiError(403, 'FORBIDDEN', 'You do not have access to this company');
  }

  const activities = await Activity.find({ companyId }).sort({ occurredAt: -1 });
  const scoring = calculateIntentFromActivities(activities);

  return {
    companyId: company._id,
    companyName: company.name,
    intentScore: scoring.intentScore,
    intentCategory: scoring.intentCategory,
    rawScore: scoring.rawScore,
    eligibleActivityCount: scoring.eligibleActivityCount,
    breakdown: scoring.breakdown,
  };
}

module.exports = {
  SCORING_RULES,
  getScoringRuleForActivity,
  getActivityWeight,
  getIntentCategory,
  calculateIntentFromActivities,
  recalculateCompanyIntentScore,
  getCompanyIntentBreakdown,
};
