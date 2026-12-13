const express = require('express');
const taskController = require('../controllers/taskController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', taskController.list);
router.get('/:id', taskController.getById);
router.post(
  '/',
  authorize('Admin', 'Sales Manager', 'Sales Representative'),
  taskController.create
);
router.put(
  '/:id',
  authorize('Admin', 'Sales Manager', 'Sales Representative'),
  taskController.update
);
router.delete('/:id', authorize('Admin', 'Sales Manager'), taskController.remove);

module.exports = router;
