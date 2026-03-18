
// const express = require('express');
// const router  = express.Router();
// const ctrl    = require('../../controllers/sales/calllog.controller');
// const { auth, requireRole } = require('../../middleware/auth.middleware');

// router.use(auth, requireRole('sales'));

// router.get('/',        ctrl.getMyCalls);   
// router.get('/stats',   ctrl.callStats);    
// router.get('/:id',     ctrl.getCall);      
// router.post('/',       ctrl.logCall);      
// router.delete('/:id',  ctrl.deleteCall);   

// module.exports = router;
const express = require('express');
const router  = express.Router();
const ctrl    = require('../../controllers/sales/calllog.controller');
const { auth, requireRole } = require('../../middleware/auth.middleware');

router.use(auth, requireRole('member','sales'));

router.get('/',        ctrl.getMyCalls);   
router.get('/stats',   ctrl.callStats);    
router.get('/:id',     ctrl.getCall);      
router.post('/',       ctrl.logCall);      
router.delete('/:id',  ctrl.deleteCall);   

module.exports = router;