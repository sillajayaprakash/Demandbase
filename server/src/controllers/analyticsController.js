const analyticsService = require('../services/analyticsService');
const { sendSuccess } = require('../utils/response');

async function dashboard(req, res, next) {
  try {
    const analytics = await analyticsService.getDashboardAnalytics(req.query, req.user);
    return sendSuccess(res, 200, { analytics }, 'Dashboard analytics retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  dashboard,
};
