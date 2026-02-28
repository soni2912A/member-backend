const router = require('express').Router();
const ctrl = require('../../controllers/sales/whatsapp.controller');
const { requireRole } = require('../../middleware/auth.middleware');
const router = require('./followup.routes');


router.use(auth,requireRole('sales'));

router.post('/reply',   ctrl.sendReply);
router.get('/chat/:LeadId', ctrl.getChatHistory);

module.exports = router;