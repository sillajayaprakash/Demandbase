const companyService = require('../services/companyService');
const intentScoringService = require('../services/intentScoringService');
const { sendSuccess } = require('../utils/response');

async function list(req, res, next) {
  try {
    const result = await companyService.listCompanies(req.query, req.user);
    return sendSuccess(res, 200, result, 'Companies retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  try {
    const company = await companyService.getCompanyById(req.params.id, req.user);
    return sendSuccess(res, 200, { company }, 'Company retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const company = await companyService.createCompany(req.body || {}, req.user);
    return sendSuccess(res, 201, { company }, 'Company created successfully');
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const company = await companyService.updateCompany(req.params.id, req.body || {}, req.user);
    return sendSuccess(res, 200, { company }, 'Company updated successfully');
  } catch (err) {
    return next(err);
  }
}

async function archive(req, res, next) {
  try {
    const company = await companyService.archiveCompany(req.params.id);
    return sendSuccess(res, 200, { company }, 'Company archived successfully');
  } catch (err) {
    return next(err);
  }
}

async function getIntentBreakdown(req, res, next) {
  try {
    const intent = await intentScoringService.getCompanyIntentBreakdown(req.params.id, req.user);
    return sendSuccess(res, 200, { intent }, 'Company intent score retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  list,
  getById,
  getIntentBreakdown,
  create,
  update,
  archive,
};
