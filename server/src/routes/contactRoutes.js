const express = require('express');
const contactController = require('../controllers/contactController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', contactController.list);
router.get('/:id', contactController.getById);
router.post(
  '/',
  authorize('Admin', 'Sales Manager', 'Sales Representative'),
  contactController.create
);
router.put(
  '/:id',
  authorize('Admin', 'Sales Manager', 'Sales Representative'),
  contactController.update
);
router.delete(
  '/:id',
  authorize('Admin', 'Sales Manager', 'Sales Representative'),
  contactController.remove
);

module.exports = router;
