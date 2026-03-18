// const express = require('express');
// const router = express.Router();
// const ctrl = require('../../controllers/sales/followup.controller');
// const { auth, requireRole } = require('../../middleware/auth.middleware');

// router.use(auth, requireRole('sales'));

// router.get('/', ctrl.getMyFollowUps);
// router.get('/today', ctrl.getTodaysFollowUps);
// router.post('/', ctrl.scheduleFollowUp);
// router.put('/:id', ctrl.updateFollowUp);
// router.patch('/:id/done', ctrl.completeFollowUp);
// router.patch('/:id/missed', ctrl.missFollowUp);

// module.exports = router;

const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/sales/followup.controller');
const { auth, requireRole } = require('../../middleware/auth.middleware');

router.use(auth, requireRole('member','sales'));

router.get('/', ctrl.getMyFollowUps);
router.get('/today', ctrl.getTodaysFollowUps);
router.post('/', ctrl.scheduleFollowUp);
router.put('/:id', ctrl.updateFollowUp);
router.patch('/:id/done', ctrl.completeFollowUp);
router.patch('/:id/missed', ctrl.missFollowUp);

module.exports = router;