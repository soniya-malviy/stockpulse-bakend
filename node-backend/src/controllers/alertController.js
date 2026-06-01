const PriceAlert = require('../models/PriceAlert');

exports.getAlerts = async (req, res, next) => {
  try {
    const alerts = await PriceAlert.find({ user: req.user._id }).sort('-createdAt');
    res.json({ alerts });
  } catch (err) {
    next(err);
  }
};

exports.getTriggeredAlerts = async (req, res, next) => {
  try {
    const alerts = await PriceAlert.find({ user: req.user._id, triggered: true }).sort('-triggeredAt');
    res.json({ alerts });
  } catch (err) {
    next(err);
  }
};
