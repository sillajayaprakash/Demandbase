const taskService = require('../services/taskService');
const { sendSuccess } = require('../utils/response');

async function list(req, res, next) {
  try {
    const result = await taskService.listTasks(req.query, req.user);
    return sendSuccess(res, 200, result, 'Tasks retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  try {
    const task = await taskService.getTaskById(req.params.id, req.user);
    return sendSuccess(res, 200, { task }, 'Task retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const task = await taskService.createTask(req.body || {}, req.user);
    return sendSuccess(res, 201, { task }, 'Task created successfully');
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const task = await taskService.updateTask(req.params.id, req.body || {}, req.user);
    return sendSuccess(res, 200, { task }, 'Task updated successfully');
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    const result = await taskService.deleteTask(req.params.id);
    return sendSuccess(res, 200, result, 'Task deleted successfully');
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
};
