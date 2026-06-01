const { Router } = require('express');
const { body } = require('express-validator');
const watchlistController = require('../controllers/watchlistController');
const auth = require('../middleware/auth');

const router = Router();

router.use(auth);

router.get('/', watchlistController.getAll);

router.post(
  '/',
  [
    body('symbol').trim().isLength({ min: 1, max: 10 }).withMessage('Valid symbol required'),
    body('targetPrice').isFloat({ min: 0.01 }).withMessage('Target price must be positive'),
    body('notes').optional().trim(),
  ],
  watchlistController.add
);

router.put(
  '/:id',
  [
    body('targetPrice').isFloat({ min: 0.01 }).withMessage('Target price must be positive'),
    body('notes').optional().trim(),
  ],
  watchlistController.update
);

router.delete('/:id', watchlistController.remove);

module.exports = router;
