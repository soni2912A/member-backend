
// const express  = require('express');
// const router   = express.Router();
// const ctrl     = require('../../controllers/member/emailtemplate.controller');
// const { auth, requireRole } = require('../../middleware/auth.middleware');

// router.use(auth, requireRole('sales'));

// router.get('/',       ctrl.getAll);   
// router.get('/:id',    ctrl.getOne);   
// router.post('/',      ctrl.create);   
// router.put('/:id',    ctrl.update);   
// router.delete('/:id', ctrl.remove);   

// module.exports = router;
const express  = require('express');
const router   = express.Router();
const ctrl     = require('../../controllers/member/emailtemplate.controller');
const { auth, requireRole } = require('../../middleware/auth.middleware');

router.use(auth, requireRole('member','sales'));

router.get('/',       ctrl.getAll);   
router.get('/:id',    ctrl.getOne);   
router.post('/',      ctrl.create);   
router.put('/:id',    ctrl.update);   
router.delete('/:id', ctrl.remove);   

module.exports = router;