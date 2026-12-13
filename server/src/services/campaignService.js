const mongoose = require('mongoose');
const { Campaign, CampaignAccount, Company, Contact, Lead, Activity } = require('../models');
const ApiError = require('../utils/ApiError');
const { createNotification } = require('./notificationService');

const CAMPAIGN_STATUSES = ['Draft', 'Active', 'Completed'];
const ALLOWED_SORT_FIELDS = ['createdAt', 'updatedAt', 'startDate', 'endDate', 'name', 'status'];

function validateObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'INVALID_ID', `Invalid ${label}`);
  }
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function sanitizeTargetCriteria(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const clean = {};

  if (typeof raw.industry === 'string' && raw.industry.trim()) {
    clean.industry = raw.industry.trim();
  }
  if (typeof raw.location === 'string' && raw.location.trim()) {
    clean.location = raw.location.trim();
  }
  if (raw.minIntentScore !== undefined && raw.minIntentScore !== null && raw.minIntentScore !== '') {
    const score = Number(raw.minIntentScore);
    if (!Number.isFinite(score) || score < 0 || score > 100) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'minIntentScore must be a number between 0 and 100');
    }
    clean.minIntentScore = score;
  }
  if (Array.isArray(raw.companySize)) {
    const sizes = raw.companySize.map((s) => String(s).trim()).filter(Boolean);
    if (sizes.length > 0) clean.companySize = sizes;
  } else if (typeof raw.companySize === 'string' && raw.companySize.trim()) {
    clean.companySize = raw.companySize.trim();
  }

  return clean;
}

function parseDate(value, label) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) {
    throw new ApiError(400, 'VALIDATION_ERROR', `${label} must be a valid date`);
  }
  return date;
}

async function computeCampaignMetrics(companyIds) {
  if (!companyIds || companyIds.length === 0) {
    return {
      targetedCompanies: 0,
      contacts: 0,
      enquiries: 0,
      convertedLeads: 0,
      conversionRate: 0,
    };
  }

  const [contacts, enquiries, convertedLeads] = await Promise.all([
    Contact.countDocuments({ companyId: { $in: companyIds } }),
    Activity.countDocuments({ companyId: { $in: companyIds }, eventType: 'enquiry' }),
    Lead.countDocuments({ companyId: { $in: companyIds }, status: 'Converted' }),
  ]);

  const targetedCompanies = companyIds.length;
  const conversionRate =
    targetedCompanies > 0 ? Number(((convertedLeads / targetedCompanies) * 100).toFixed(1)) : 0;

  return {
    targetedCompanies,
    contacts,
    enquiries,
    convertedLeads,
    conversionRate,
  };
}

async function listCampaigns(query = {}) {
  let page = 1;
  if (query.page !== undefined && query.page !== '') {
    const parsed = Number(query.page);
    if (!Number.isInteger(parsed) || parsed < 1) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'page must be a positive integer');
    }
    page = parsed;
  }

  let limit = 20;
  if (query.limit !== undefined && query.limit !== '') {
    const parsed = Number(query.limit);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'limit must be an integer between 1 and 100');
    }
    limit = parsed;
  }

  const filter = {};
  if (query.status !== undefined && query.status !== '') {
    if (!CAMPAIGN_STATUSES.includes(query.status)) {
      throw new ApiError(400, 'VALIDATION_ERROR', `status must be one of: ${CAMPAIGN_STATUSES.join(', ')}`);
    }
    filter.status = query.status;
  }

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ name: regex }, { description: regex }];
  }

  const sortField = ALLOWED_SORT_FIELDS.includes(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;

  const [campaigns, total] = await Promise.all([
    Campaign.find(filter)
      .populate('createdBy', 'name email role')
      .sort({ [sortField]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit),
    Campaign.countDocuments(filter),
  ]);

  return {
    campaigns,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getCampaignById(id, currentUser) {
  validateObjectId(id, 'campaignId');

  const campaign = await Campaign.findById(id).populate('createdBy', 'name email role');
  if (!campaign) {
    throw new ApiError(404, 'CAMPAIGN_NOT_FOUND', 'Campaign not found');
  }

  let accounts = await CampaignAccount.find({ campaignId: id }).populate(
    'companyId',
    'name industry location companySize intentScore intentCategory status assignedTo'
  );

  if (currentUser && currentUser.role === 'Sales Representative') {
    accounts = accounts.filter(
      (acc) => acc.companyId && String(acc.companyId.assignedTo) === String(currentUser._id)
    );
  }

  const companyIds = accounts
    .map((acc) => (acc.companyId && acc.companyId._id ? acc.companyId._id : acc.companyId))
    .filter(Boolean);

  const metrics = await computeCampaignMetrics(companyIds);

  return {
    campaign,
    accounts,
    metrics,
  };
}

async function createCampaign(payload, currentUser) {
  const { name, description = '', targetCriteria = {}, startDate, endDate, status = 'Draft' } =
    payload || {};

  if (!name || typeof name !== 'string' || !name.trim()) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Campaign name is required');
  }
  if (!CAMPAIGN_STATUSES.includes(status)) {
    throw new ApiError(400, 'VALIDATION_ERROR', `status must be one of: ${CAMPAIGN_STATUSES.join(', ')}`);
  }

  const parsedStart = parseDate(startDate, 'startDate');
  const parsedEnd = parseDate(endDate, 'endDate');
  if (parsedEnd < parsedStart) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'endDate must be on or after startDate');
  }

  const cleanCriteria = sanitizeTargetCriteria(targetCriteria);

  const campaign = await Campaign.create({
    name: name.trim(),
    description: typeof description === 'string' ? description.trim() : '',
    targetCriteria: cleanCriteria,
    startDate: parsedStart,
    endDate: parsedEnd,
    status,
    createdBy: currentUser._id,
  });

  return campaign;
}

async function updateCampaign(id, payload) {
  validateObjectId(id, 'campaignId');

  const campaign = await Campaign.findById(id);
  if (!campaign) {
    throw new ApiError(404, 'CAMPAIGN_NOT_FOUND', 'Campaign not found');
  }

  const updates = {};

  if (payload.name !== undefined) {
    if (typeof payload.name !== 'string' || !payload.name.trim()) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Campaign name cannot be empty');
    }
    updates.name = payload.name.trim();
  }

  if (payload.description !== undefined) {
    updates.description = typeof payload.description === 'string' ? payload.description.trim() : '';
  }

  if (payload.status !== undefined) {
    if (!CAMPAIGN_STATUSES.includes(payload.status)) {
      throw new ApiError(400, 'VALIDATION_ERROR', `status must be one of: ${CAMPAIGN_STATUSES.join(', ')}`);
    }
    updates.status = payload.status;
  }

  const nextStart = payload.startDate !== undefined ? parseDate(payload.startDate, 'startDate') : campaign.startDate;
  const nextEnd = payload.endDate !== undefined ? parseDate(payload.endDate, 'endDate') : campaign.endDate;
  if (nextEnd < nextStart) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'endDate must be on or after startDate');
  }
  if (payload.startDate !== undefined) updates.startDate = nextStart;
  if (payload.endDate !== undefined) updates.endDate = nextEnd;

  if (payload.targetCriteria !== undefined) {
    updates.targetCriteria = sanitizeTargetCriteria(payload.targetCriteria);
  }

  const updated = await Campaign.findByIdAndUpdate(id, updates, { new: true }).populate(
    'createdBy',
    'name email role'
  );
  return updated;
}

async function deleteCampaign(id) {
  validateObjectId(id, 'campaignId');

  const campaign = await Campaign.findById(id);
  if (!campaign) {
    throw new ApiError(404, 'CAMPAIGN_NOT_FOUND', 'Campaign not found');
  }

  await CampaignAccount.deleteMany({ campaignId: id });
  await Campaign.findByIdAndDelete(id);

  return { deleted: true, id };
}

async function findMatchingCompanies(criteria = {}, currentUser) {
  const clean = sanitizeTargetCriteria(criteria);
  const filter = {};

  if (clean.industry) {
    filter.industry = new RegExp(escapeRegex(clean.industry), 'i');
  }
  if (clean.location) {
    filter.location = new RegExp(escapeRegex(clean.location), 'i');
  }
  if (clean.minIntentScore !== undefined) {
    filter.intentScore = { $gte: clean.minIntentScore };
  }
  if (clean.companySize) {
    if (Array.isArray(clean.companySize)) {
      filter.companySize = { $in: clean.companySize };
    } else {
      filter.companySize = new RegExp(`^${escapeRegex(clean.companySize)}$`, 'i');
    }
  }

  if (currentUser && currentUser.role === 'Sales Representative') {
    filter.assignedTo = currentUser._id;
  }

  const companies = await Company.find(filter).sort({ intentScore: -1, name: 1 });
  return companies;
}

async function addCompaniesToCampaign(campaignId, companyIds, selectionSource = 'manual') {
  validateObjectId(campaignId, 'campaignId');

  const campaign = await Campaign.findById(campaignId);
  if (!campaign) {
    throw new ApiError(404, 'CAMPAIGN_NOT_FOUND', 'Campaign not found');
  }

  if (!Array.isArray(companyIds) || companyIds.length === 0) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'companyIds must be a non-empty array');
  }

  const uniqueIds = [...new Set(companyIds.map((id) => String(id).trim()))];
  for (const cid of uniqueIds) {
    validateObjectId(cid, 'companyId');
  }

  const foundCompanies = await Company.find({ _id: { $in: uniqueIds } });
  if (foundCompanies.length !== uniqueIds.length) {
    throw new ApiError(404, 'COMPANY_NOT_FOUND', 'One or more referenced companies were not found');
  }

  const existing = await CampaignAccount.find({
    campaignId,
    companyId: { $in: uniqueIds },
  });
  const existingSet = new Set(existing.map((e) => String(e.companyId)));

  const toInsert = uniqueIds
    .filter((cid) => !existingSet.has(cid))
    .map((cid) => ({
      campaignId,
      companyId: cid,
      selectionSource: typeof selectionSource === 'string' && selectionSource.trim() ? selectionSource.trim() : 'manual',
    }));

  if (toInsert.length > 0) {
    await CampaignAccount.insertMany(toInsert, { ordered: false }).catch((err) => {
      if (err && err.code !== 11000) throw err;
    });
    if (campaign.createdBy) {
      await createNotification({
        recipientId: campaign.createdBy,
        type: 'campaign_target_reached',
        title: 'Campaign Targets Updated',
        message: `${toInsert.length} new target account(s) added to "${campaign.name}".`,
        relatedEntityType: 'Campaign',
        relatedEntityId: campaign._id,
      }).catch(() => {});
    }
  }

  const accounts = await CampaignAccount.find({ campaignId }).populate(
    'companyId',
    'name industry location companySize intentScore intentCategory status'
  );

  return {
    addedCount: toInsert.length,
    skippedCount: uniqueIds.length - toInsert.length,
    accounts,
  };
}

async function removeCompanyFromCampaign(campaignId, companyId) {
  validateObjectId(campaignId, 'campaignId');
  validateObjectId(companyId, 'companyId');

  const deleted = await CampaignAccount.findOneAndDelete({ campaignId, companyId });
  if (!deleted) {
    throw new ApiError(404, 'CAMPAIGN_ACCOUNT_NOT_FOUND', 'Company is not associated with this campaign');
  }

  return { removed: true, campaignId, companyId };
}

module.exports = {
  CAMPAIGN_STATUSES,
  listCampaigns,
  getCampaignById,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  findMatchingCompanies,
  addCompaniesToCampaign,
  removeCompanyFromCampaign,
};
