const mongoose = require('mongoose');
const { Lead, Company, Contact, User } = require('../models');
const ApiError = require('../utils/ApiError');
const { createNotification } = require('./notificationService');

const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Qualified',
  'Proposal',
  'Negotiation',
  'Converted',
  'Lost',
];
const ALLOWED_SORT_FIELDS = ['title', 'status', 'value', 'followUpAt', 'createdAt', 'updatedAt'];

function validateObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'INVALID_ID', `Invalid ${label}`);
  }
}

function validateLeadPayload(payload, { isUpdate = false } = {}) {
  const data = {};

  if (!isUpdate || payload.title !== undefined) {
    if (!payload.title || typeof payload.title !== 'string' || !payload.title.trim()) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Lead title is required');
    }
    data.title = payload.title.trim();
  }

  if (!isUpdate || payload.companyId !== undefined) {
    if (!payload.companyId) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'companyId is required');
    }
    validateObjectId(payload.companyId, 'companyId');
    data.companyId = payload.companyId;
  }

  if (payload.contactId !== undefined) {
    if (payload.contactId === null || payload.contactId === '') {
      data.contactId = null;
    } else {
      validateObjectId(payload.contactId, 'contactId');
      data.contactId = payload.contactId;
    }
  }

  if (payload.assignedTo !== undefined) {
    if (payload.assignedTo === null || payload.assignedTo === '') {
      data.assignedTo = null;
    } else {
      validateObjectId(payload.assignedTo, 'assignedTo user ID');
      data.assignedTo = payload.assignedTo;
    }
  }

  if (payload.status !== undefined) {
    if (!LEAD_STATUSES.includes(payload.status)) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        `Status must be one of: ${LEAD_STATUSES.join(', ')}`
      );
    }
    data.status = payload.status;
  }

  if (payload.value !== undefined && payload.value !== '' && payload.value !== null) {
    const val = Number(payload.value);
    if (!Number.isFinite(val) || val < 0) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Lead value must be a finite, non-negative number');
    }
    data.value = val;
  }

  if (payload.notes !== undefined) {
    data.notes = typeof payload.notes === 'string' ? payload.notes.trim() : '';
  }

  if (payload.followUpAt !== undefined) {
    if (payload.followUpAt === null || payload.followUpAt === '') {
      data.followUpAt = null;
    } else {
      const parsedDate = new Date(payload.followUpAt);
      if (Number.isNaN(parsedDate.getTime())) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'followUpAt must be a valid date');
      }
      data.followUpAt = parsedDate;
    }
  }

  return data;
}

async function validateReferences({ companyId, contactId, assignedTo }) {
  if (companyId) {
    const company = await Company.findById(companyId);
    if (!company) {
      throw new ApiError(404, 'COMPANY_NOT_FOUND', 'Referenced company not found');
    }
  }

  if (contactId) {
    const contact = await Contact.findById(contactId);
    if (!contact) {
      throw new ApiError(404, 'CONTACT_NOT_FOUND', 'Referenced contact not found');
    }
    if (companyId && contact.companyId.toString() !== companyId.toString()) {
      throw new ApiError(
        400,
        'CONTACT_COMPANY_MISMATCH',
        'Selected contact does not belong to the selected company'
      );
    }
  }

  if (assignedTo) {
    const user = await User.findById(assignedTo).select('-passwordHash');
    if (!user || !user.active) {
      throw new ApiError(400, 'INVALID_ASSIGNEE', 'Assigned user does not exist or is inactive');
    }
  }
}

async function listLeads(query, currentUser) {
  let page = 1;
  if (query.page !== undefined && query.page !== '') {
    const parsedPage = Number(query.page);
    if (!Number.isInteger(parsedPage) || parsedPage < 1) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'page must be a positive integer');
    }
    page = parsedPage;
  }

  let limit = 10;
  if (query.limit !== undefined && query.limit !== '') {
    const parsedLimit = Number(query.limit);
    if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'limit must be an integer between 1 and 100');
    }
    limit = parsedLimit;
  }

  const skip = (page - 1) * limit;
  const filter = {};

  if (currentUser.role === 'Sales Representative') {
    filter.assignedTo = currentUser._id;
  } else if (query.assignedTo !== undefined && query.assignedTo !== '') {
    validateObjectId(query.assignedTo, 'assignedTo user ID');
    filter.assignedTo = query.assignedTo;
  }

  if (query.status !== undefined && query.status !== '') {
    if (!LEAD_STATUSES.includes(query.status)) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        `status must be one of: ${LEAD_STATUSES.join(', ')}`
      );
    }
    filter.status = query.status;
  }

  if (query.companyId !== undefined && query.companyId !== '') {
    validateObjectId(query.companyId, 'companyId');
    filter.companyId = query.companyId;
  }

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    const term = query.search.trim();
    filter.$or = [
      { title: { $regex: term, $options: 'i' } },
      { notes: { $regex: term, $options: 'i' } },
    ];
  }

  const sortField = ALLOWED_SORT_FIELDS.includes(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;
  const sort = { [sortField]: sortOrder };

  const [leads, total] = await Promise.all([
    Lead.find(filter)
      .populate('companyId', 'name industry location')
      .populate('contactId', 'firstName lastName email designation')
      .populate('assignedTo', 'name email role')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Lead.countDocuments(filter),
  ]);

  return {
    leads,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getLeadById(id, currentUser) {
  validateObjectId(id, 'Lead ID');
  const lead = await Lead.findById(id)
    .populate('companyId', 'name industry location')
    .populate('contactId', 'firstName lastName email designation')
    .populate('assignedTo', 'name email role');

  if (!lead) {
    throw new ApiError(404, 'LEAD_NOT_FOUND', 'Lead not found');
  }

  if (currentUser.role === 'Sales Representative') {
    const assignedId = lead.assignedTo?._id?.toString() || lead.assignedTo?.toString() || null;
    if (assignedId !== currentUser._id.toString()) {
      throw new ApiError(403, 'FORBIDDEN', 'You do not have access to this lead');
    }
  }

  return lead;
}

async function createLead(payload, currentUser) {
  if (
    currentUser.role === 'Sales Representative' &&
    payload.assignedTo !== undefined &&
    payload.assignedTo !== null &&
    payload.assignedTo !== '' &&
    String(payload.assignedTo) !== currentUser._id.toString()
  ) {
    throw new ApiError(403, 'FORBIDDEN', 'Sales Representatives cannot assign leads to other users');
  }

  const data = validateLeadPayload(payload, { isUpdate: false });
  if (currentUser.role === 'Sales Representative') {
    data.assignedTo = currentUser._id;
  }

  await validateReferences({
    companyId: data.companyId,
    contactId: data.contactId,
    assignedTo: data.assignedTo,
  });

  const lead = await Lead.create(data);
  if (data.assignedTo) {
    await createNotification({
      recipientId: data.assignedTo,
      type: 'lead_assigned',
      title: 'New Lead Assigned',
      message: `A new lead (${data.status || 'New'}) has been assigned to you.`,
      relatedEntityType: 'Lead',
      relatedEntityId: lead._id,
    }).catch(() => {});
  }
  return Lead.findById(lead._id)
    .populate('companyId', 'name industry location')
    .populate('contactId', 'firstName lastName email designation')
    .populate('assignedTo', 'name email role');
}

async function updateLead(id, payload, currentUser) {
  validateObjectId(id, 'Lead ID');
  const existing = await Lead.findById(id);
  if (!existing) {
    throw new ApiError(404, 'LEAD_NOT_FOUND', 'Lead not found');
  }

  if (currentUser.role === 'Sales Representative') {
    const assignedId = existing.assignedTo ? existing.assignedTo.toString() : null;
    if (assignedId !== currentUser._id.toString()) {
      throw new ApiError(403, 'FORBIDDEN', 'You can only update leads assigned to you');
    }
    if (
      payload.assignedTo !== undefined &&
      String(payload.assignedTo) !== currentUser._id.toString()
    ) {
      throw new ApiError(403, 'FORBIDDEN', 'Sales Representatives cannot reassign leads to other users');
    }
  }

  const data = validateLeadPayload(payload, { isUpdate: true });
  const effectiveCompanyId = data.companyId || existing.companyId;
  const effectiveContactId = data.contactId !== undefined ? data.contactId : existing.contactId;

  await validateReferences({
    companyId: effectiveCompanyId,
    contactId: effectiveContactId,
    assignedTo: data.assignedTo,
  });

  return Lead.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  })
    .populate('companyId', 'name industry location')
    .populate('contactId', 'firstName lastName email designation')
    .populate('assignedTo', 'name email role');
}

async function updateLeadStatus(id, status, currentUser) {
  if (!status || !LEAD_STATUSES.includes(status)) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      `Status must be one of: ${LEAD_STATUSES.join(', ')}`
    );
  }
  return updateLead(id, { status }, currentUser);
}

async function deleteLead(id, currentUser) {
  validateObjectId(id, 'Lead ID');
  const existing = await Lead.findById(id);
  if (!existing) {
    throw new ApiError(404, 'LEAD_NOT_FOUND', 'Lead not found');
  }

  if (currentUser.role === 'Sales Representative') {
    const assignedId = existing.assignedTo ? existing.assignedTo.toString() : null;
    if (assignedId !== currentUser._id.toString()) {
      throw new ApiError(403, 'FORBIDDEN', 'You can only delete leads assigned to you');
    }
  }

  await Lead.findByIdAndDelete(id);
}

module.exports = {
  LEAD_STATUSES,
  listLeads,
  getLeadById,
  createLead,
  updateLead,
  updateLeadStatus,
  deleteLead,
};
