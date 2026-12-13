const express = require('express');
const companyController = require('../controllers/companyController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', companyController.list);
router.get('/:id/intent', companyController.getIntentBreakdown);
router.get('/:id', companyController.getById);
router.post(
  '/',
  authorize('Admin', 'Sales Manager', 'Sales Representative'),
  companyController.create
);
router.put(
  '/:id',
  authorize('Admin', 'Sales Manager', 'Sales Representative'),
  companyController.update
);
router.delete(
  '/:id',
  authorize('Admin', 'Sales Manager'),
  companyController.archive
);

module.exports = router;
