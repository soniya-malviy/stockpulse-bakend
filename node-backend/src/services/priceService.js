const axios = require('axios');

const fetchPrice = async (symbol) => {
  const key = process.env.ALPHA_VANTAGE_KEY;
  if (!key || key === 'your_alpha_vantage_api_key') {
    return { price: null, error: 'No API key configured' };
  }

  try {
    const { data } = await axios.get('https://www.alphavantage.co/query', {
      params: {
        function: 'GLOBAL_QUOTE',
        symbol,
        apikey: key,
      },
      timeout: 10000,
    });

    const quote = data['Global Quote'];
    if (!quote || !quote['05. price']) {
      return { price: null, error: 'Symbol not found or API limit reached' };
    }

    return { price: parseFloat(quote['05. price']), error: null };
  } catch (err) {
    return { price: null, error: err.message };
  }
};

module.exports = { fetchPrice };
