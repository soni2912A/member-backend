const router = require('express').Router();
const ctrl   = require('../../controllers/sales/lead.controller');
const { auth, requireRole } = require('../../middleware/auth.middleware');

router.use(auth, requireRole('sales'));

router.get('/',               ctrl.getMyLeads);       
router.get('/stats',          ctrl.myStats);          
router.get('/:id',            ctrl.getLead);          
router.patch('/:id/status',   ctrl.updateLeadStatus); 
router.post('/:id/close',     ctrl.closeDeal);        
router.post('/:id/notes',     ctrl.addNote);          
router.get('/:id/notes',      ctrl.getNotes);         

module.exports = router;