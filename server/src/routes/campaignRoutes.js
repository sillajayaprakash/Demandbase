const express = require('express');
const campaignController = require('../controllers/campaignController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', campaignController.list);
router.post(
  '/audience-preview',
  authorize('Admin', 'Marketing Manager'),
  campaignController.previewAudience
);
router.get('/:id', campaignController.getById);
router.post('/', authorize('Admin', 'Marketing Manager'), campaignController.create);
router.put('/:id', authorize('Admin', 'Marketing Manager'), campaignController.update);
router.delete('/:id', authorize('Admin', 'Marketing Manager'), campaignController.remove);
router.post('/:id/accounts', authorize('Admin', 'Marketing Manager'), campaignController.addAccounts);
router.delete(
  '/:id/accounts/:companyId',
  authorize('Admin', 'Marketing Manager'),
  campaignController.removeAccount
);

module.exports = router;
