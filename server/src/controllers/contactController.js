const contactService = require('../services/contactService');
const { sendSuccess } = require('../utils/response');

async function list(req, res, next) {
  try {
    const result = await contactService.listContacts(req.query, req.user);
    return sendSuccess(res, 200, result, 'Contacts retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  try {
    const contact = await contactService.getContactById(req.params.id, req.user);
    return sendSuccess(res, 200, { contact }, 'Contact retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const contact = await contactService.createContact(req.body || {}, req.user);
    return sendSuccess(res, 201, { contact }, 'Contact created successfully');
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const contact = await contactService.updateContact(req.params.id, req.body || {}, req.user);
    return sendSuccess(res, 200, { contact }, 'Contact updated successfully');
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    await contactService.deleteContact(req.params.id, req.user);
    return sendSuccess(res, 200, null, 'Contact deleted successfully');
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
