const mongoose = require('mongoose');
const { Contact, Company } = require('../models');
const ApiError = require('../utils/ApiError');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_SORT_FIELDS = ['firstName', 'lastName', 'email', 'createdAt', 'updatedAt'];

function validateObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'INVALID_ID', `Invalid ${label}`);
  }
}

function validateContactPayload(payload, { isUpdate = false } = {}) {
  const data = {};

  if (!isUpdate || payload.firstName !== undefined) {
    if (!payload.firstName || typeof payload.firstName !== 'string' || !payload.firstName.trim()) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'First name is required');
    }
    data.firstName = payload.firstName.trim();
  }

  if (!isUpdate || payload.lastName !== undefined) {
    if (!payload.lastName || typeof payload.lastName !== 'string' || !payload.lastName.trim()) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Last name is required');
    }
    data.lastName = payload.lastName.trim();
  }

  if (payload.email !== undefined && payload.email !== '') {
    if (typeof payload.email !== 'string' || !EMAIL_REGEX.test(payload.email.trim())) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'A valid email address is required');
    }
    data.email = payload.email.trim().toLowerCase();
  } else if (payload.email === '') {
    data.email = '';
  }

  if (payload.phone !== undefined) {
    data.phone = typeof payload.phone === 'string' ? payload.phone.trim() : '';
  }

  if (payload.designation !== undefined) {
    data.designation = typeof payload.designation === 'string' ? payload.designation.trim() : '';
  }

  if (!isUpdate || payload.companyId !== undefined) {
    if (!payload.companyId) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'companyId is required');
    }
    validateObjectId(payload.companyId, 'companyId');
    data.companyId = payload.companyId;
  }

  return data;
}

async function ensureCompanyAccess(companyId, currentUser) {
  const company = await Company.findById(companyId);
  if (!company) {
    throw new ApiError(404, 'COMPANY_NOT_FOUND', 'Referenced company not found');
  }
  if (currentUser.role === 'Sales Representative') {
    const assignedId = company.assignedTo ? company.assignedTo.toString() : null;
    if (assignedId !== currentUser._id.toString()) {
      throw new ApiError(403, 'FORBIDDEN', 'You do not have access to this company');
    }
  }
  return company;
}

async function listContacts(query, currentUser) {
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

  if (query.companyId !== undefined && query.companyId !== '') {
    validateObjectId(query.companyId, 'companyId');
    if (currentUser.role === 'Sales Representative') {
      await ensureCompanyAccess(query.companyId, currentUser);
    }
    filter.companyId = query.companyId;
  } else if (currentUser.role === 'Sales Representative') {
    const assignedCompanies = await Company.find({ assignedTo: currentUser._id }).select('_id');
    filter.companyId = { $in: assignedCompanies.map((c) => c._id) };
  }

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    const term = query.search.trim();
    filter.$or = [
      { firstName: { $regex: term, $options: 'i' } },
      { lastName: { $regex: term, $options: 'i' } },
      { email: { $regex: term, $options: 'i' } },
      { designation: { $regex: term, $options: 'i' } },
    ];
  }

  const sortField = ALLOWED_SORT_FIELDS.includes(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;
  const sort = { [sortField]: sortOrder };

  const [contacts, total] = await Promise.all([
    Contact.find(filter)
      .populate('companyId', 'name industry location assignedTo')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Contact.countDocuments(filter),
  ]);

  return {
    contacts,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getContactById(id, currentUser) {
  validateObjectId(id, 'Contact ID');
  const contact = await Contact.findById(id).populate('companyId', 'name industry location assignedTo');
  if (!contact) {
    throw new ApiError(404, 'CONTACT_NOT_FOUND', 'Contact not found');
  }

  if (currentUser.role === 'Sales Representative') {
    const assignedId = contact.companyId?.assignedTo?.toString() || null;
    if (assignedId !== currentUser._id.toString()) {
      throw new ApiError(403, 'FORBIDDEN', 'You do not have access to this contact');
    }
  }

  return contact;
}

async function createContact(payload, currentUser) {
  const data = validateContactPayload(payload, { isUpdate: false });
  await ensureCompanyAccess(data.companyId, currentUser);

  const contact = await Contact.create(data);
  return Contact.findById(contact._id).populate('companyId', 'name industry location assignedTo');
}

async function updateContact(id, payload, currentUser) {
  validateObjectId(id, 'Contact ID');
  const existing = await Contact.findById(id);
  if (!existing) {
    throw new ApiError(404, 'CONTACT_NOT_FOUND', 'Contact not found');
  }

  await ensureCompanyAccess(existing.companyId, currentUser);

  const data = validateContactPayload(payload, { isUpdate: true });
  if (data.companyId) {
    await ensureCompanyAccess(data.companyId, currentUser);
  }

  return Contact.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).populate('companyId', 'name industry location assignedTo');
}

async function deleteContact(id, currentUser) {
  validateObjectId(id, 'Contact ID');
  const existing = await Contact.findById(id);
  if (!existing) {
    throw new ApiError(404, 'CONTACT_NOT_FOUND', 'Contact not found');
  }

  await ensureCompanyAccess(existing.companyId, currentUser);
  await Contact.findByIdAndDelete(id);
}

module.exports = {
  listContacts,
  getContactById,
  createContact,
  updateContact,
  deleteContact,
};
