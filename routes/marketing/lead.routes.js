const router = require('express').Router();
const ctrl   = require('../../controllers/marketing/lead.controller');
const { auth, requireRole } = require('../../middleware/auth.middleware');

router.use(auth, requireRole('marketing'));

router.get('/',               ctrl.getAllLeads);  
router.get('/stats',          ctrl.leadStats);    
router.get('/segment/:tag',   ctrl.getSegment);    
router.post('/',              ctrl.createLead);    
router.post('/import',        ctrl.importLeads);   
router.post('/:id/tags',      ctrl.tagLead);
router.delete('/:id/tags',    ctrl.removeTag);     

module.exports = router;