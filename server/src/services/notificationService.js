const mongoose = require('mongoose');
const { Notification } = require('../models');
const ApiError = require('../utils/ApiError');
const { emitToUser } = require('./socketService');

function validateObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'INVALID_ID', `Invalid ${label}`);
  }
}

async function createNotification({
  recipientId,
  type,
  title,
  message,
  relatedEntityType = null,
  relatedEntityId = null,
  deduplicate = true,
}) {
  if (!recipientId || !mongoose.Types.ObjectId.isValid(recipientId)) {
    return { notification: null, duplicate: false };
  }

  if (deduplicate && relatedEntityId) {
    const existing = await Notification.findOne({
      recipientId,
      type,
      relatedEntityId,
      readAt: null,
    });
    if (existing) {
      return { notification: existing, duplicate: true };
    }
  }

  const notification = await Notification.create({
    recipientId,
    type,
    title,
    message,
    relatedEntityType,
    relatedEntityId,
  });

  emitToUser(recipientId, 'notification:new', notification);

  return { notification, duplicate: false };
}

async function listNotifications(currentUser, query = {}) {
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

  const filter = { recipientId: currentUser._id };
  if (query.unreadOnly === 'true' || query.unreadOnly === true) {
    filter.readAt = null;
  }

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipientId: currentUser._id, readAt: null }),
  ]);

  return {
    notifications,
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function markAsRead(id, currentUser) {
  validateObjectId(id, 'notificationId');

  const notification = await Notification.findById(id);
  if (!notification) {
    throw new ApiError(404, 'NOTIFICATION_NOT_FOUND', 'Notification not found');
  }

  if (String(notification.recipientId) !== String(currentUser._id)) {
    throw new ApiError(403, 'FORBIDDEN', 'You do not have access to this notification');
  }

  if (!notification.readAt) {
    notification.readAt = new Date();
    await notification.save();
  }

  return notification;
}

async function markAllAsRead(currentUser) {
  await Notification.updateMany(
    { recipientId: currentUser._id, readAt: null },
    { $set: { readAt: new Date() } }
  );
  return { updated: true };
}

module.exports = {
  createNotification,
  listNotifications,
  markAsRead,
  markAllAsRead,
};
