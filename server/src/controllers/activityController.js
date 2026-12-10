const activityService = require('../services/activityService');
const { sendSuccess } = require('../utils/response');

async function track(req, res, next) {
  try {
    const result = await activityService.trackActivity(req.body || {});
    const status = result.duplicate ? 200 : 201;
    const message = result.duplicate
      ? 'Duplicate activity ignored'
      : 'Activity tracked successfully';
    return sendSuccess(res, status, result, message);
  } catch (err) {
    return next(err);
  }
}

async function list(req, res, next) {
  try {
    const result = await activityService.listActivities(req.query, req.user);
    return sendSuccess(res, 200, result, 'Activities retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  try {
    const activity = await activityService.getActivityById(req.params.id, req.user);
    return sendSuccess(res, 200, { activity }, 'Activity retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  track,
  list,
  getById,
};
