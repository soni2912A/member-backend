const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/marketing/whatsapp.controller');
const { auth, requireRole } = require('../../middleware/auth.middleware');

router.use(auth, requireRole('marketing'));

router.post('/', ctrl.createCampaign);
router.post('/:id/recipients', ctrl.addRecipients);
router.post('/:id/send', ctrl.sendCampaign);
router.get('/:id/analytics', ctrl.getCampaignAnalytics);
router.get('/:id/failed', ctrl.getFailedRecipients);

module.exports = router;