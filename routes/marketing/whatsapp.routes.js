// const router = require('express').Router();
// const ctrl   = require('../../controllers/marketing/whatsapp.controller');
// const { auth, requireRole } = require('../../middleware/auth.middleware');

// router.use(auth, requireRole('marketing'));

// router.post('/',                    ctrl.createCampaign);        // POST /api/marketing/whatsapp
// router.post('/:id/recipients',      ctrl.addRecipients);         // POST /api/marketing/whatsapp/:id/recipients
// router.post('/:id/send',            ctrl.sendCampaign);          // POST /api/marketing/whatsapp/:id/send
// router.get('/:id/analytics',        ctrl.getCampaignAnalytics);  // GET  /api/marketing/whatsapp/:id/analytics
// router.get('/:id/failed',           ctrl.getFailedRecipients);   // GET  /api/marketing/whatsapp/:id/failed

// module.exports = router;