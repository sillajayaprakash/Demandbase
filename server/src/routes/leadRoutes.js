const express = require('express');
const leadController = require('../controllers/leadController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', leadController.list);
router.get('/:id', leadController.getById);
router.post(
  '/',
  authorize('Admin', 'Sales Manager', 'Sales Representative'),
  leadController.create
);
router.put(
  '/:id',
  authorize('Admin', 'Sales Manager', 'Sales Representative'),
  leadController.update
);
router.patch(
  '/:id/status',
  authorize('Admin', 'Sales Manager', 'Sales Representative'),
  leadController.updateStatus
);
router.delete(
  '/:id',
  authorize('Admin', 'Sales Manager', 'Sales Representative'),
  leadController.remove
);

module.exports = router;
