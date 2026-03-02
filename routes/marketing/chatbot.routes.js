const router = require('express').Router();
const ctrl   = require('../../controllers/marketing/chatbot.controller');
const { auth, requireRole } = require('../../middleware/auth.middleware');

router.use(auth, requireRole('marketing'));

router.get('/',             ctrl.getFlows);    
router.post('/',            ctrl.createFlow);  
router.post('/test',        ctrl.testKeyword); 
router.put('/:id',          ctrl.updateFlow);  
router.patch('/:id/toggle', ctrl.toggleFlow);  
router.delete('/:id',       ctrl.deleteFlow);  

module.exports = router;