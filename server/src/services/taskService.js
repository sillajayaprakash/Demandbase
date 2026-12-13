const mongoose = require('mongoose');
const { Task, User, Company, Lead } = require('../models');
const ApiError = require('../utils/ApiError');
const { createNotification } = require('./notificationService');

const TASK_STATUSES = ['Pending', 'In Progress', 'Completed', 'Overdue'];
const ALLOWED_SORT_FIELDS = ['dueDate', 'createdAt', 'updatedAt', 'status', 'title'];

function validateObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'INVALID_ID', `Invalid ${label}`);
  }
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseDate(value, label) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) {
    throw new ApiError(400, 'VALIDATION_ERROR', `${label} must be a valid date`);
  }
  return date;
}

async function syncOverdueTasks() {
  const now = new Date();
  await Task.updateMany(
    {
      status: { $in: ['Pending', 'In Progress'] },
      dueDate: { $lt: now },
    },
    { $set: { status: 'Overdue' } }
  );
}

async function listTasks(query = {}, currentUser) {
  await syncOverdueTasks();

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

  const filter = {};

  if (currentUser && currentUser.role === 'Sales Representative') {
    filter.assignedTo = currentUser._id;
  } else if (query.assignedTo) {
    validateObjectId(query.assignedTo, 'assignedTo');
    filter.assignedTo = query.assignedTo;
  }

  if (query.status !== undefined && query.status !== '') {
    if (!TASK_STATUSES.includes(query.status)) {
      throw new ApiError(400, 'VALIDATION_ERROR', `status must be one of: ${TASK_STATUSES.join(', ')}`);
    }
    filter.status = query.status;
  }

  if (query.dueBefore || query.dueAfter) {
    filter.dueDate = {};
    if (query.dueAfter) filter.dueDate.$gte = parseDate(query.dueAfter, 'dueAfter');
    if (query.dueBefore) filter.dueDate.$lte = parseDate(query.dueBefore, 'dueBefore');
  }

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const sortField = ALLOWED_SORT_FIELDS.includes(query.sortBy) ? query.sortBy : 'dueDate';
  const sortOrder = query.sortOrder === 'desc' ? -1 : 1;

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate('assignedTo', 'name email role')
      .populate('companyId', 'name')
      .populate('leadId', 'status value')
      .sort({ [sortField]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit),
    Task.countDocuments(filter),
  ]);

  return {
    tasks,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getTaskById(id, currentUser) {
  validateObjectId(id, 'taskId');
  await syncOverdueTasks();

  const task = await Task.findById(id)
    .populate('assignedTo', 'name email role')
    .populate('companyId', 'name')
    .populate('leadId', 'status value');

  if (!task) {
    throw new ApiError(404, 'TASK_NOT_FOUND', 'Task not found');
  }

  const assigneeId = task.assignedTo?._id || task.assignedTo;
  if (
    currentUser &&
    currentUser.role === 'Sales Representative' &&
    String(assigneeId) !== String(currentUser._id)
  ) {
    throw new ApiError(403, 'FORBIDDEN', 'You do not have access to this task');
  }

  return task;
}

async function createTask(payload, currentUser) {
  const {
    title,
    description = '',
    assignedTo,
    companyId = null,
    leadId = null,
    dueDate,
    status = 'Pending',
  } = payload || {};

  if (!title || typeof title !== 'string' || !title.trim()) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Task title is required');
  }
  if (!TASK_STATUSES.includes(status)) {
    throw new ApiError(400, 'VALIDATION_ERROR', `status must be one of: ${TASK_STATUSES.join(', ')}`);
  }

  const parsedDueDate = parseDate(dueDate, 'dueDate');
  const targetAssigneeId = assignedTo || currentUser._id;
  validateObjectId(targetAssigneeId, 'assignedTo');

  if (
    currentUser.role === 'Sales Representative' &&
    String(targetAssigneeId) !== String(currentUser._id)
  ) {
    throw new ApiError(403, 'FORBIDDEN', 'Sales Representatives can only assign tasks to themselves');
  }

  const assignee = await User.findById(targetAssigneeId);
  if (!assignee) {
    throw new ApiError(404, 'USER_NOT_FOUND', 'Assigned user not found');
  }

  let company = null;
  if (companyId) {
    validateObjectId(companyId, 'companyId');
    company = await Company.findById(companyId);
    if (!company) {
      throw new ApiError(404, 'COMPANY_NOT_FOUND', 'Referenced company not found');
    }
    if (
      currentUser.role === 'Sales Representative' &&
      String(company.assignedTo) !== String(currentUser._id)
    ) {
      throw new ApiError(403, 'FORBIDDEN', 'You can only link tasks to companies assigned to you');
    }
  }

  let lead = null;
  if (leadId) {
    validateObjectId(leadId, 'leadId');
    lead = await Lead.findById(leadId);
    if (!lead) {
      throw new ApiError(404, 'LEAD_NOT_FOUND', 'Referenced lead not found');
    }
    if (
      currentUser.role === 'Sales Representative' &&
      String(lead.assignedTo) !== String(currentUser._id)
    ) {
      throw new ApiError(403, 'FORBIDDEN', 'You can only link tasks to leads assigned to you');
    }
  }

  if (company && lead && String(lead.companyId) !== String(companyId)) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Lead does not belong to the specified company');
  }

  const effectiveStatus =
    ['Pending', 'In Progress'].includes(status) && parsedDueDate < new Date() ? 'Overdue' : status;

  const task = await Task.create({
    title: title.trim(),
    description: typeof description === 'string' ? description.trim() : '',
    assignedTo: targetAssigneeId,
    companyId: companyId || null,
    leadId: leadId || null,
    dueDate: parsedDueDate,
    status: effectiveStatus,
  });

  const hoursUntilDue = (parsedDueDate.getTime() - Date.now()) / (1000 * 60 * 60);
  if (effectiveStatus !== 'Completed' && hoursUntilDue >= 0 && hoursUntilDue <= 24) {
    await createNotification({
      recipientId: targetAssigneeId,
      type: 'task_due_soon',
      title: 'Task Due Soon',
      message: `Task "${task.title}" is due within 24 hours.`,
      relatedEntityType: 'Task',
      relatedEntityId: task._id,
    });
  }

  return task;
}

async function updateTask(id, payload, currentUser) {
  validateObjectId(id, 'taskId');

  const task = await Task.findById(id);
  if (!task) {
    throw new ApiError(404, 'TASK_NOT_FOUND', 'Task not found');
  }

  if (
    currentUser.role === 'Sales Representative' &&
    String(task.assignedTo) !== String(currentUser._id)
  ) {
    throw new ApiError(403, 'FORBIDDEN', 'You do not have access to this task');
  }

  const updates = {};

  if (payload.title !== undefined) {
    if (typeof payload.title !== 'string' || !payload.title.trim()) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Task title cannot be empty');
    }
    updates.title = payload.title.trim();
  }

  if (payload.description !== undefined) {
    updates.description = typeof payload.description === 'string' ? payload.description.trim() : '';
  }

  if (payload.assignedTo !== undefined) {
    validateObjectId(payload.assignedTo, 'assignedTo');
    if (
      currentUser.role === 'Sales Representative' &&
      String(payload.assignedTo) !== String(currentUser._id)
    ) {
      throw new ApiError(403, 'FORBIDDEN', 'Sales Representatives cannot reassign tasks');
    }
    const assignee = await User.findById(payload.assignedTo);
    if (!assignee) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'Assigned user not found');
    }
    updates.assignedTo = payload.assignedTo;
  }

  if (payload.dueDate !== undefined) {
    updates.dueDate = parseDate(payload.dueDate, 'dueDate');
  }

  if (payload.status !== undefined) {
    if (!TASK_STATUSES.includes(payload.status)) {
      throw new ApiError(400, 'VALIDATION_ERROR', `status must be one of: ${TASK_STATUSES.join(', ')}`);
    }
    updates.status = payload.status;
  }

  const updated = await Task.findByIdAndUpdate(id, updates, { new: true })
    .populate('assignedTo', 'name email role')
    .populate('companyId', 'name')
    .populate('leadId', 'status value');

  return updated;
}

async function deleteTask(id) {
  validateObjectId(id, 'taskId');

  const deleted = await Task.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, 'TASK_NOT_FOUND', 'Task not found');
  }

  return { deleted: true, id };
}

module.exports = {
  TASK_STATUSES,
  listTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  syncOverdueTasks,
};
