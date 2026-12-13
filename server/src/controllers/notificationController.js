const notificationService = require('../services/notificationService');
const { sendSuccess } = require('../utils/response');

async function list(req, res, next) {
  try {
    const result = await notificationService.listNotifications(req.user, req.query);
    return sendSuccess(res, 200, result, 'Notifications retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

async function markRead(req, res, next) {
  try {
    const notification = await notificationService.markAsRead(req.params.id, req.user);
    return sendSuccess(res, 200, { notification }, 'Notification marked as read');
  } catch (err) {
    return next(err);
  }
}

async function markAllRead(req, res, next) {
  try {
    const result = await notificationService.markAllAsRead(req.user);
    return sendSuccess(res, 200, result, 'All notifications marked as read');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  list,
  markRead,
  markAllRead,
};
