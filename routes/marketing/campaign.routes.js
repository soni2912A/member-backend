const router = require('express').Router();
const ctrl   = require('../../controllers/marketing/campaign.controller');
const { auth, requireRole } = require('../../middleware/auth.middleware');

router.use(auth, requireRole('marketing'));

router.get('/',       ctrl.getMyCampaigns);  // GET    /api/marketing/campaigns
router.get('/:id',    ctrl.getCampaign);     
router.delete('/:id', ctrl.deleteCampaign);  // DELETE /api/marketing/campaigns/:id

module.exports = router;