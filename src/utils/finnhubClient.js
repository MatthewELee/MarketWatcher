const axios = require('axios');

const BASE_URL = 'https://finnhub.io/api/v1';
const API_KEY = process.env.FINNHUB_API_KEY;

class FinnhubClient {
  constructor() {
    this.requestCount = 0;
    this.lastResetTime = Date.now();
    this.MAX_REQUESTS_PER_MINUTE = 60;
  }

  async checkRateLimit() {
    const now = Date.now();
    if (now - this.lastResetTime > 60000) {
      this.requestCount = 0;
      this.lastResetTime = now;
    }

    if (this.requestCount >= this.MAX_REQUESTS_PER_MINUTE) {
      const waitTime = 60000 - (now - this.lastResetTime);
      throw new Error(`Rate limit reached. Wait ${Math.ceil(waitTime / 1000)}s`);
    }

    this.requestCount++;
  }

  async getQuote(symbol) {
    await this.checkRateLimit();
    
    try {
      const response = await axios.get(`${BASE_URL}/quote`, {
        params: {
          symbol: symbol.toUpperCase(),
          token: API_KEY,
        },
      });
      
      return response.data;
    } catch (error) {
      console.error(`Error fetching quote for ${symbol}:`, error.message);
      throw error;
    }
  }

  async getCompanyProfile(symbol) {
    await this.checkRateLimit();
    
    try {
      const response = await axios.get(`${BASE_URL}/stock/profile2`, {
        params: {
          symbol: symbol.toUpperCase(),
          token: API_KEY,
        },
      });
      
      return response.data;
    } catch (error) {
      console.error(`Error fetching profile for ${symbol}:`, error.message);
      throw error;
    }
  }
}

module.exports = new FinnhubClient();
