const { Router } = require('express');
const alertController = require('../controllers/alertController');
const auth = require('../middleware/auth');

const router = Router();

router.use(auth);

router.get('/', alertController.getAlerts);
router.get('/triggered', alertController.getTriggeredAlerts);

module.exports = router;
