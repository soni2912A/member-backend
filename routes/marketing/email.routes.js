// routes/marketing/email.routes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/marketing/email.controller');
const { auth, requireRole } = require('../../middleware/auth.middleware');

router.use(auth, requireRole('marketing'));
// router.use(auth);


// Single email
router.post('/send', ctrl.sendSingleEmail);

// Campaign management
router.post('/campaigns', ctrl.createEmailCampaign);
router.post('/campaigns/:id/recipients', ctrl.addRecipients);
router.post('/campaigns/:id/send', ctrl.sendCampaign);
router.get('/campaigns/:id/analytics', ctrl.getCampaignAnalytics);

module.exports = router;