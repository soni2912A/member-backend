// const router = require('express').Router();
// const ctrl   = require('../../controllers/marketing/email.controller');
// const { auth, requireRole } = require('../../middleware/auth.middleware');

// router.use(auth, requireRole('marketing'));

// router.post('/send',                     ctrl.sendSingleEmail);       // POST /api/marketing/email/send
// router.post('/campaigns',                ctrl.createEmailCampaign);   // POST /api/marketing/email/campaigns
// router.post('/campaigns/:id/recipients', ctrl.addRecipients);         // POST /api/marketing/email/campaigns/:id/recipients
// router.post('/campaigns/:id/send',       ctrl.sendCampaign);          // POST /api/marketing/email/campaigns/:id/send
// router.get('/campaigns/:id/analytics',   ctrl.getCampaignAnalytics);  // GET  /api/marketing/email/campaigns/:id/analytics

// module.exports = router;