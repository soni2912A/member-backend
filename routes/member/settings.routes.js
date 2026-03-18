
// const express = require('express');
// const router  = express.Router();
// const ctrl    = require('../../controllers/member/settings.controller');
// const { auth, requireRole } = require('../../middleware/auth.middleware');

// router.use(auth, requireRole('sales'));

// router.get('/table-fields',        ctrl.getFields);     
// router.put('/table-fields',        ctrl.updateFields);  
// router.patch('/table-fields/:id',  ctrl.toggleField);   

// module.exports = router;
const express = require('express');
const router  = express.Router();
const ctrl    = require('../../controllers/member/settings.controller');
const { auth, requireRole } = require('../../middleware/auth.middleware');

router.use(auth, requireRole('member','sales'));

router.get('/table-fields',        ctrl.getFields);     
router.put('/table-fields',        ctrl.updateFields);  
router.patch('/table-fields/:id',  ctrl.toggleField);   

module.exports = router;