const express = require('express');
const activityController = require('../controllers/activityController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

// Public demo website tracking endpoint
router.post('/track', activityController.track);

// Protected MarketPulse activity endpoints
router.get('/', authenticate, activityController.list);
router.get('/:id', authenticate, activityController.getById);

module.exports = router;
