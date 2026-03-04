const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/marketing/campaign.controller');
const { auth, requireRole } = require('../../middleware/auth.middleware');

router.use(auth, requireRole('marketing'));

router.get('/', ctrl.getMyCampaigns);
router.get('/:id', ctrl.getCampaign);
router.delete('/:id', ctrl.deleteCampaign);

module.exports = router;