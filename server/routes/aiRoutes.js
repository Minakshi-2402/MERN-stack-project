const express = require('express');
const router = express.Router();
const {
  generateDescription,
  generateFaq,
  askEventAssistant,
} = require('../controllers/aiController');
const { authenticateUser } = require('../middleware/authMiddleware');
const { isOrganiser } = require('../middleware/roleMiddleware');

router.post('/generate-description', authenticateUser, isOrganiser, generateDescription);
router.post('/generate-faq', authenticateUser, isOrganiser, generateFaq);
router.post('/ask-event', askEventAssistant);

module.exports = router;
