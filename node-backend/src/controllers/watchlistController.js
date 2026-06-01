const { validationResult } = require('express-validator');
const Watchlist = require('../models/Watchlist');
const PriceAlert = require('../models/PriceAlert');

exports.getAll = async (req, res, next) => {
  try {
    const items = await Watchlist.find({ user: req.user._id }).sort('-createdAt');
    res.json({ watchlist: items });
  } catch (err) {
    next(err);
  }
};

exports.add = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const { symbol, targetPrice, notes } = req.body;
    const existing = await Watchlist.findOne({ user: req.user._id, symbol });
    if (existing) {
      return res.status(409).json({ error: 'Stock already in watchlist' });
    }

    const item = await Watchlist.create({ user: req.user._id, symbol, targetPrice, notes });

    await PriceAlert.create({
      user: req.user._id,
      watchlist: item._id,
      symbol,
      targetPrice,
    });

    res.status(201).json({ watchlist: item });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const item = await Watchlist.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!item) {
      return res.status(404).json({ error: 'Watchlist item not found' });
    }
    await PriceAlert.deleteMany({ watchlist: item._id });
    res.json({ message: 'Removed from watchlist' });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const { targetPrice, notes } = req.body;
    const item = await Watchlist.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { targetPrice, notes },
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({ error: 'Watchlist item not found' });
    }

    await PriceAlert.findOneAndUpdate(
      { watchlist: item._id },
      { targetPrice, triggered: false, triggeredAt: null }
    );

    res.json({ watchlist: item });
  } catch (err) {
    next(err);
  }
};
