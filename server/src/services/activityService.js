const mongoose = require('mongoose');
const { Activity, Company } = require('../models');
const ApiError = require('../utils/ApiError');
const { recalculateCompanyIntentScore } = require('./intentScoringService');

const EVENT_TYPES = [
  'page_view',
  'pricing_view',
  'brochure_download',
  'enquiry',
  'repeat_visit',
];

function validateObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'INVALID_ID', `Invalid ${label}`);
  }
}

function sanitizeMetadata(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const clean = {};
  const blockedKeys = new Set(['password', 'passwordHash', 'token', 'secret', 'authorization']);
  for (const [k, v] of Object.entries(raw)) {
    if (!blockedKeys.has(k.toLowerCase())) {
      clean[k] = v;
    }
  }
  return clean;
}

async function trackActivity(payload) {
  const {
    companyId = null,
    visitorId,
    sessionId,
    eventType,
    page,
    idempotencyKey,
    metadata,
    occurredAt,
  } = payload || {};

  if (!eventType || !EVENT_TYPES.includes(eventType)) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      `eventType must be one of: ${EVENT_TYPES.join(', ')}`
    );
  }
  if (!visitorId || typeof visitorId !== 'string' || !visitorId.trim()) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'visitorId is required');
  }
  if (!sessionId || typeof sessionId !== 'string' || !sessionId.trim()) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'sessionId is required');
  }
  if (!page || typeof page !== 'string' || !page.trim()) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'page is required');
  }

  let validatedCompanyId = null;
  if (companyId !== null && companyId !== undefined && companyId !== '') {
    validateObjectId(companyId, 'companyId');
    const company = await Company.findById(companyId);
    if (!company) {
      throw new ApiError(404, 'COMPANY_NOT_FOUND', 'Referenced company not found');
    }
    validatedCompanyId = companyId;
  }

  let parsedOccurredAt = new Date();
  if (occurredAt !== undefined && occurredAt !== null && occurredAt !== '') {
    parsedOccurredAt = new Date(occurredAt);
    if (Number.isNaN(parsedOccurredAt.getTime())) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'occurredAt must be a valid date');
    }
  }

  const trimmedKey =
    idempotencyKey && typeof idempotencyKey === 'string' ? idempotencyKey.trim() : undefined;

  if (trimmedKey) {
    const existing = await Activity.findOne({ idempotencyKey: trimmedKey });
    if (existing) {
      return { activity: existing, duplicate: true };
    }
  }

  try {
    const activity = await Activity.create({
      companyId: validatedCompanyId,
      visitorId: visitorId.trim(),
      sessionId: sessionId.trim(),
      eventType,
      page: page.trim(),
      ...(trimmedKey ? { idempotencyKey: trimmedKey } : {}),
      metadata: sanitizeMetadata(metadata),
      occurredAt: parsedOccurredAt,
    });
    if (validatedCompanyId) {
      await recalculateCompanyIntentScore(validatedCompanyId);
    }
    return { activity, duplicate: false };
  } catch (err) {
    if (err && err.code === 11000 && trimmedKey) {
      const existing = await Activity.findOne({ idempotencyKey: trimmedKey });
      if (existing) {
        return { activity: existing, duplicate: true };
      }
    }
    throw err;
  }
}

async function listActivities(query, currentUser) {
  let page = 1;
  if (query.page !== undefined && query.page !== '') {
    const parsedPage = Number(query.page);
    if (!Number.isInteger(parsedPage) || parsedPage < 1) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'page must be a positive integer');
    }
    page = parsedPage;
  }

  let limit = 20;
  if (query.limit !== undefined && query.limit !== '') {
    const parsedLimit = Number(query.limit);
    if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'limit must be an integer between 1 and 100');
    }
    limit = parsedLimit;
  }

  const skip = (page - 1) * limit;
  const filter = {};

  if (query.companyId !== undefined && query.companyId !== '') {
    validateObjectId(query.companyId, 'companyId');
    if (currentUser.role === 'Sales Representative') {
      const company = await Company.findById(query.companyId);
      if (!company) {
        throw new ApiError(404, 'COMPANY_NOT_FOUND', 'Company not found');
      }
      if (company.assignedTo?.toString() !== currentUser._id.toString()) {
        throw new ApiError(403, 'FORBIDDEN', 'You do not have access to this company activity');
      }
    }
    filter.companyId = query.companyId;
  } else if (currentUser.role === 'Sales Representative') {
    const assignedCompanies = await Company.find({ assignedTo: currentUser._id }).select('_id');
    filter.companyId = { $in: assignedCompanies.map((c) => c._id) };
  }

  if (query.eventType !== undefined && query.eventType !== '') {
    if (!EVENT_TYPES.includes(query.eventType)) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        `eventType must be one of: ${EVENT_TYPES.join(', ')}`
      );
    }
    filter.eventType = query.eventType;
  }

  if (query.visitorId && typeof query.visitorId === 'string' && query.visitorId.trim()) {
    filter.visitorId = query.visitorId.trim();
  }

  if (query.startDate || query.endDate) {
    filter.occurredAt = {};
    if (query.startDate) {
      const start = new Date(query.startDate);
      if (Number.isNaN(start.getTime())) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'startDate must be a valid date');
      }
      filter.occurredAt.$gte = start;
    }
    if (query.endDate) {
      const end = new Date(query.endDate);
      if (Number.isNaN(end.getTime())) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'endDate must be a valid date');
      }
      filter.occurredAt.$lte = end;
    }
  }

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    const term = query.search.trim();
    filter.$or = [
      { page: { $regex: term, $options: 'i' } },
      { visitorId: { $regex: term, $options: 'i' } },
      { sessionId: { $regex: term, $options: 'i' } },
    ];
  }

  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;

  const [activities, total] = await Promise.all([
    Activity.find(filter)
      .populate('companyId', 'name industry location assignedTo')
      .sort({ occurredAt: sortOrder })
      .skip(skip)
      .limit(limit),
    Activity.countDocuments(filter),
  ]);

  return {
    activities,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getActivityById(id, currentUser) {
  validateObjectId(id, 'Activity ID');
  const activity = await Activity.findById(id).populate(
    'companyId',
    'name industry location assignedTo'
  );
  if (!activity) {
    throw new ApiError(404, 'ACTIVITY_NOT_FOUND', 'Activity not found');
  }

  if (currentUser.role === 'Sales Representative') {
    const assignedId = activity.companyId?.assignedTo?.toString() || null;
    if (assignedId !== currentUser._id.toString()) {
      throw new ApiError(403, 'FORBIDDEN', 'You do not have access to this activity');
    }
  }

  return activity;
}

module.exports = {
  EVENT_TYPES,
  trackActivity,
  listActivities,
  getActivityById,
};
