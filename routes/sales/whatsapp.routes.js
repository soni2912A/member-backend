// // const express = require('express');
// // const router = express.Router();
// // const ctrl = require('../../controllers/sales/whatsapp.controller');
// // const { auth, requireRole } = require('../../middleware/auth.middleware');

// // router.use(auth, requireRole('sales'));

// // router.post('/reply', ctrl.sendReply);
// // router.get('/chat/:leadId', ctrl.getChatHistory);

// // module.exports = router;


// const express = require('express');
// const router = express.Router();
// const { auth, requireRole } = require('../../middleware/auth.middleware');

// router.use(auth, requireRole('sales'));

// router.post('/reply', async (req, res) => {
//   const ctrl = require('../../controllers/sales/whatsapp.controller');
//   return ctrl.sendReply(req, res);
// });

// router.get('/chat/:leadId', async (req, res) => {
//   const ctrl = require('../../controllers/sales/whatsapp.controller');
//   return ctrl.getChatHistory(req, res);
// });

// module.exports = router;
// const express = require('express');
// const router = express.Router();
// const ctrl = require('../../controllers/sales/whatsapp.controller');
// const { auth, requireRole } = require('../../middleware/auth.middleware');

// router.use(auth, requireRole('sales'));

// router.post('/reply', ctrl.sendReply);
// router.get('/chat/:leadId', ctrl.getChatHistory);

// module.exports = router;


const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/sales/whatsapp.controller');
const { auth, requireRole } = require('../../middleware/auth.middleware');

router.use(auth, requireRole('sales'));

router.post('/reply',  ctrl.sendReply);
router.post('/direct', ctrl.sendDirect);
router.get('/chat/:leadId', ctrl.getChatHistory);

module.exports = router;