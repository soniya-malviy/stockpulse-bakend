const cron = require('node-cron');
const PriceAlert = require('../models/PriceAlert');
const { fetchPrice } = require('../services/priceService');

const runPriceAlerts = async () => {
  try {
    const alerts = await PriceAlert.find({ triggered: false }).populate('user', 'email name');
    if (alerts.length === 0) return;

    for (const alert of alerts) {
      const { price, error } = await fetchPrice(alert.symbol);
      if (error || price === null) continue;

      alert.currentPrice = price;

      const crossed = price >= alert.targetPrice;
      if (crossed) {
        alert.triggered = true;
        alert.triggeredAt = new Date();
      }

      await alert.save();
    }
  } catch (err) {
    console.error('Price alert job error:', err.message);
  }
};

const startPriceAlertJob = () => {
  cron.schedule('0 * * * *', () => {
    runPriceAlerts();
  });
  console.log('Price alert cron job scheduled (every hour)');
};

module.exports = { startPriceAlertJob, runPriceAlerts };
