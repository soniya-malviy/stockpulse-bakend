const mongoose = require('mongoose');

const priceAlertSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  watchlist: { type: mongoose.Schema.Types.ObjectId, ref: 'Watchlist', required: true },
  symbol: { type: String, required: true, uppercase: true, trim: true },
  targetPrice: { type: Number, required: true },
  currentPrice: { type: Number, default: null },
  triggered: { type: Boolean, default: false },
  triggeredAt: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('PriceAlert', priceAlertSchema);
