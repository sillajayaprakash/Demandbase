const leadService = require('../services/leadService');
const { sendSuccess } = require('../utils/response');

async function list(req, res, next) {
  try {
    const result = await leadService.listLeads(req.query, req.user);
    return sendSuccess(res, 200, result, 'Leads retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  try {
    const lead = await leadService.getLeadById(req.params.id, req.user);
    return sendSuccess(res, 200, { lead }, 'Lead retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const lead = await leadService.createLead(req.body || {}, req.user);
    return sendSuccess(res, 201, { lead }, 'Lead created successfully');
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const lead = await leadService.updateLead(req.params.id, req.body || {}, req.user);
    return sendSuccess(res, 200, { lead }, 'Lead updated successfully');
  } catch (err) {
    return next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const lead = await leadService.updateLeadStatus(req.params.id, req.body?.status, req.user);
    return sendSuccess(res, 200, { lead }, 'Lead status updated successfully');
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    await leadService.deleteLead(req.params.id, req.user);
    return sendSuccess(res, 200, null, 'Lead deleted successfully');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  list,
  getById,
  create,
  update,
  updateStatus,
  remove,
};
