const campaignService = require('../services/campaignService');
const { sendSuccess } = require('../utils/response');

async function list(req, res, next) {
  try {
    const result = await campaignService.listCampaigns(req.query);
    return sendSuccess(res, 200, result, 'Campaigns retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  try {
    const result = await campaignService.getCampaignById(req.params.id, req.user);
    return sendSuccess(res, 200, result, 'Campaign retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const campaign = await campaignService.createCampaign(req.body || {}, req.user);
    return sendSuccess(res, 201, { campaign }, 'Campaign created successfully');
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const campaign = await campaignService.updateCampaign(req.params.id, req.body || {});
    return sendSuccess(res, 200, { campaign }, 'Campaign updated successfully');
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    const result = await campaignService.deleteCampaign(req.params.id);
    return sendSuccess(res, 200, result, 'Campaign deleted successfully');
  } catch (err) {
    return next(err);
  }
}

async function previewAudience(req, res, next) {
  try {
    const companies = await campaignService.findMatchingCompanies(req.body || {}, req.user);
    return sendSuccess(res, 200, { companies }, 'Matching companies retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

async function addAccounts(req, res, next) {
  try {
    const { companyIds, selectionSource } = req.body || {};
    const result = await campaignService.addCompaniesToCampaign(
      req.params.id,
      companyIds,
      selectionSource
    );
    return sendSuccess(res, 200, result, 'Companies associated with campaign successfully');
  } catch (err) {
    return next(err);
  }
}

async function removeAccount(req, res, next) {
  try {
    const result = await campaignService.removeCompanyFromCampaign(
      req.params.id,
      req.params.companyId
    );
    return sendSuccess(res, 200, result, 'Company removed from campaign successfully');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  list,
  getById,
  create,
  update,
  remove,
  previewAudience,
  addAccounts,
  removeAccount,
};
