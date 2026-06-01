const { Router } = require('express');
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

const router = Router();

router.use(auth, admin);

router.get('/users', adminController.getAllUsers);

module.exports = router;
