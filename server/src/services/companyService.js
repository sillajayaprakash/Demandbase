const mongoose = require('mongoose');
const { Company } = require('../models');
const ApiError = require('../utils/ApiError');

const ALLOWED_STATUSES = ['Prospect', 'Customer', 'Inactive'];
const ALLOWED_SIZES = ['Small', 'Medium', 'Large'];
const ALLOWED_SORT_FIELDS = ['name', 'intentScore', 'annualRevenue', 'employeeCount', 'createdAt', 'updatedAt'];

function validateObjectId(id, label = 'Company ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'INVALID_ID', `Invalid ${label}`);
  }
}

function validateCompanyPayload(payload, { isUpdate = false } = {}) {
  const data = {};

  if (!isUpdate || payload.name !== undefined) {
    if (!payload.name || typeof payload.name !== 'string' || !payload.name.trim()) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Company name is required');
    }
    data.name = payload.name.trim();
  }

  if (payload.website !== undefined) {
    data.website = typeof payload.website === 'string' ? payload.website.trim() : '';
  }
  if (payload.industry !== undefined) {
    data.industry = typeof payload.industry === 'string' ? payload.industry.trim() : '';
  }
  if (payload.location !== undefined) {
    data.location = typeof payload.location === 'string' ? payload.location.trim() : '';
  }

  if (payload.employeeCount !== undefined && payload.employeeCount !== '' && payload.employeeCount !== null) {
    const count = Number(payload.employeeCount);
    if (!Number.isFinite(count) || !Number.isInteger(count) || count < 0) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Employee count must be a finite, non-negative integer');
    }
    data.employeeCount = count;
  }

  if (payload.annualRevenue !== undefined && payload.annualRevenue !== '' && payload.annualRevenue !== null) {
    const revenue = Number(payload.annualRevenue);
    if (!Number.isFinite(revenue) || revenue < 0) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Annual revenue must be a finite, non-negative number');
    }
    data.annualRevenue = revenue;
  }

  if (payload.companySize !== undefined && payload.companySize !== '') {
    if (!ALLOWED_SIZES.includes(payload.companySize)) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        `Company size must be one of: ${ALLOWED_SIZES.join(', ')}`
      );
    }
    data.companySize = payload.companySize;
  }

  if (payload.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(payload.status)) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        `Status must be one of: ${ALLOWED_STATUSES.join(', ')}`
      );
    }
    data.status = payload.status;
  }

  if (payload.assignedTo !== undefined) {
    if (payload.assignedTo === null || payload.assignedTo === '') {
      data.assignedTo = null;
    } else {
      validateObjectId(payload.assignedTo, 'assignedTo user ID');
      data.assignedTo = payload.assignedTo;
    }
  }

  return data;
}

async function listCompanies(query, currentUser) {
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
  }

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    filter.name = { $regex: query.search.trim(), $options: 'i' };
  }
  if (query.industry && typeof query.industry === 'string' && query.industry.trim()) {
    filter.industry = { $regex: query.industry.trim(), $options: 'i' };
  }
  if (query.location && typeof query.location === 'string' && query.location.trim()) {
    filter.location = { $regex: query.location.trim(), $options: 'i' };
  }
  if (query.companySize !== undefined && query.companySize !== '') {
    if (!ALLOWED_SIZES.includes(query.companySize)) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        `companySize must be one of: ${ALLOWED_SIZES.join(', ')}`
      );
    }
    filter.companySize = query.companySize;
  }
  if (query.status !== undefined && query.status !== '') {
    if (!ALLOWED_STATUSES.includes(query.status)) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        `status must be one of: ${ALLOWED_STATUSES.join(', ')}`
      );
    }
    filter.status = query.status;
  }

  let minEmp;
  if (query.minEmployees !== undefined && query.minEmployees !== '') {
    minEmp = Number(query.minEmployees);
    if (!Number.isFinite(minEmp) || !Number.isInteger(minEmp) || minEmp < 0) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'minEmployees must be a finite, non-negative integer');
    }
    filter.employeeCount = { ...(filter.employeeCount || {}), $gte: minEmp };
  }

  let maxEmp;
  if (query.maxEmployees !== undefined && query.maxEmployees !== '') {
    maxEmp = Number(query.maxEmployees);
    if (!Number.isFinite(maxEmp) || !Number.isInteger(maxEmp) || maxEmp < 0) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'maxEmployees must be a finite, non-negative integer');
    }
    filter.employeeCount = { ...(filter.employeeCount || {}), $lte: maxEmp };
  }

  if (minEmp !== undefined && maxEmp !== undefined && minEmp > maxEmp) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'minEmployees cannot exceed maxEmployees');
  }

  const sortField = ALLOWED_SORT_FIELDS.includes(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;
  const sort = { [sortField]: sortOrder };

  const [companies, total] = await Promise.all([
    Company.find(filter)
      .populate('assignedTo', 'name email role')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Company.countDocuments(filter),
  ]);

  return {
    companies,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getCompanyById(id, currentUser) {
  validateObjectId(id);
  const company = await Company.findById(id).populate('assignedTo', 'name email role');
  if (!company) {
    throw new ApiError(404, 'COMPANY_NOT_FOUND', 'Company not found');
  }

  if (currentUser.role === 'Sales Representative') {
    const assignedId = company.assignedTo?._id?.toString() || company.assignedTo?.toString();
    if (assignedId !== currentUser._id.toString()) {
      throw new ApiError(403, 'FORBIDDEN', 'You do not have access to this company');
    }
  }

  return company;
}

async function createCompany(payload, currentUser) {
  if (
    currentUser.role === 'Sales Representative' &&
    payload.assignedTo !== undefined &&
    payload.assignedTo !== null &&
    payload.assignedTo !== '' &&
    String(payload.assignedTo) !== currentUser._id.toString()
  ) {
    throw new ApiError(403, 'FORBIDDEN', 'Sales Representatives cannot assign companies to other users');
  }

  const data = validateCompanyPayload(payload, { isUpdate: false });

  if (currentUser.role === 'Sales Representative') {
    data.assignedTo = currentUser._id;
  }

  const company = await Company.create(data);
  return Company.findById(company._id).populate('assignedTo', 'name email role');
}

async function updateCompany(id, payload, currentUser) {
  validateObjectId(id);
  const existing = await Company.findById(id);
  if (!existing) {
    throw new ApiError(404, 'COMPANY_NOT_FOUND', 'Company not found');
  }

  if (currentUser.role === 'Sales Representative') {
    const assignedId = existing.assignedTo ? existing.assignedTo.toString() : null;
    if (assignedId !== currentUser._id.toString()) {
      throw new ApiError(403, 'FORBIDDEN', 'You can only update companies assigned to you');
    }
    if (
      payload.assignedTo !== undefined &&
      String(payload.assignedTo) !== currentUser._id.toString()
    ) {
      throw new ApiError(403, 'FORBIDDEN', 'Sales Representatives cannot reassign companies to other users');
    }
  }

  const data = validateCompanyPayload(payload, { isUpdate: true });

  if (currentUser.role === 'Sales Representative') {
    delete data.assignedTo;
  }

  const updated = await Company.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).populate('assignedTo', 'name email role');

  return updated;
}

async function archiveCompany(id) {
  validateObjectId(id);
  const company = await Company.findByIdAndUpdate(
    id,
    { status: 'Inactive' },
    { new: true, runValidators: true }
  ).populate('assignedTo', 'name email role');

  if (!company) {
    throw new ApiError(404, 'COMPANY_NOT_FOUND', 'Company not found');
  }

  return company;
}

module.exports = {
  ALLOWED_STATUSES,
  ALLOWED_SIZES,
  listCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  archiveCompany,
};
