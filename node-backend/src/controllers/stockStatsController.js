const { validationResult } = require('express-validator');
const { getStockStats } = require('../services/stockStatsService');

exports.getStats = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const data = await getStockStats(req.params.symbol);
    if (data.error) {
      return res.status(502).json({ error: data.error });
    }
    res.json({ symbol: req.params.symbol.toUpperCase(), stats: data });
  } catch (err) {
    next(err);
  }
};
