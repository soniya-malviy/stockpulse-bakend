const mongoose = require('mongoose');
const app = require('./app');
const { startPriceAlertJob } = require('./jobs/priceAlertJob');

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/stockpulse';

const start = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    startPriceAlertJob();

    app.listen(PORT, () => {
      console.log(`StockPulse API running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

start();
