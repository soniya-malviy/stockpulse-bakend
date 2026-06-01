const axios = require('axios');

const getStockStats = async (symbol) => {
  const url = process.env.PYTHON_MICROSERVICE_URL || 'http://localhost:5001';
  const key = process.env.ALPHA_VANTAGE_KEY;
  try {
    const params = {};
    if (key && key !== 'your_alpha_vantage_api_key') params.apikey = key;
    const { data } = await axios.get(`${url}/api/stats/${symbol}`, { params, timeout: 15000 });
    return data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { error: `Microservice unreachable: ${err.message}` };
  }
};

module.exports = { getStockStats };
