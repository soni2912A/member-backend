const router = require('express').Router();
const ctrl   = require('../controllers/auth.controller');
const { auth } = require('../middleware/auth.middleware');

router.post('/login',            ctrl.login);           
router.get('/me',          auth, ctrl.getProfile);      
router.put('/me',          auth, ctrl.updateProfile);   
router.put('/me/password', auth, ctrl.changePassword);  

module.exports = router;