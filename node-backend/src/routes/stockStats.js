const { Router } = require('express');
const { param } = require('express-validator');
const stockStatsController = require('../controllers/stockStatsController');
const auth = require('../middleware/auth');

const router = Router();

router.use(auth);

router.get(
  '/:symbol',
  [param('symbol').trim().isLength({ min: 1, max: 10 }).withMessage('Valid symbol required')],
  stockStatsController.getStats
);

module.exports = router;
