const express = require('express');
const router = express.Router();
const {
  createEvent,
  getEventByCode,
  getMyEvents,
  getEventSalesAnalytics,
  updateEvent,
  cancelEvent,
} = require('../controllers/eventController');
const { authenticateUser } = require('../middleware/authMiddleware');
const { isOrganiser } = require('../middleware/roleMiddleware');

// Public access via private event link
router.get('/:eventCode', getEventByCode);

// Organiser routes
router.post('/', authenticateUser, isOrganiser, createEvent);
router.get('/organiser/my-events', authenticateUser, isOrganiser, getMyEvents);
router.get('/:id/sales', authenticateUser, isOrganiser, getEventSalesAnalytics);
router.put('/:id', authenticateUser, isOrganiser, updateEvent);
router.delete('/:id', authenticateUser, isOrganiser, cancelEvent);

module.exports = router;
