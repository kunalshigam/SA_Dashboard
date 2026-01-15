import axios from "axios";

export async function getYahooData(symbol) {
  // Ensure NSE suffix
  const ticker = symbol.toUpperCase().endsWith(".NS")
    ? symbol.toUpperCase()
    : symbol.toUpperCase() + ".NS";

  // Try multiple endpoints
  const endpoints = [
    `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?range=6mo&interval=1d`,
    `https://query2.finance.yahoo.com/v8/finance/chart/${ticker}?range=6mo&interval=1d`
  ];

  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'application/json',
    'Accept-Language': 'en-US,en;q=0.9',
    'Referer': 'https://finance.yahoo.com/',
    'Origin': 'https://finance.yahoo.com'
  };

  let lastError = null;

  // Try each endpoint
  for (const url of endpoints) {
    try {
      console.log(`Attempting to fetch data from: ${url}`);
      
      const response = await axios.get(url, {
        headers: headers,
        timeout: 15000, // 15 second timeout
        validateStatus: function (status) {
          return status < 500; // Don't throw for 4xx errors, we'll handle them
        }
      });

      console.log(`Response status: ${response.status}`);

      // Check for 404 or empty response
      if (response.status === 404) {
        throw new Error(`Stock symbol "${ticker}" not found on Yahoo Finance. Please verify the symbol is correct.`);
      }

      // Check if response has data
      if (!response.data) {
        throw new Error(`Empty response from Yahoo Finance for symbol: ${ticker}`);
      }

      // Check response structure
      if (!response.data.chart) {
        console.error("Unexpected response structure:", JSON.stringify(response.data).substring(0, 200));
        throw new Error(`Invalid response structure from Yahoo Finance. Response: ${JSON.stringify(response.data).substring(0, 100)}`);
      }

      if (!response.data.chart.result || response.data.chart.result.length === 0) {
        throw new Error(`No data returned for symbol: ${ticker}. The symbol might not exist or Yahoo Finance might be blocking the request.`);
      }

      const result = response.data.chart.result[0];

      // Validate required data exists
      if (!result) {
        throw new Error(`Empty result for symbol: ${ticker}`);
      }

      if (!result.meta) {
        throw new Error(`Missing meta data for symbol: ${ticker}`);
      }

      if (!result.indicators || !result.indicators.quote || !result.indicators.quote[0]) {
        throw new Error(`Missing quote data for symbol: ${ticker}`);
      }

      // Validate that we have price data
      const quote = result.indicators.quote[0];
      if (!quote.close || quote.close.length === 0) {
        throw new Error(`No price data available for symbol: ${ticker}`);
      }

      console.log(`Successfully fetched data for ${ticker}`);
      return result;

    } catch (err) {
      console.error(`Failed to fetch from ${url}:`, {
        status: err.response?.status,
        statusText: err.response?.statusText,
        message: err.message,
        code: err.code,
        symbol: ticker
      });
      lastError = err;
      // Continue to next endpoint
      continue;
    }
  }

  // If all endpoints failed, throw the last error with helpful message
  if (lastError) {
    if (lastError.response?.status === 404) {
      throw new Error(`Stock symbol "${ticker}" not found on Yahoo Finance. Try symbols like "RELIANCE", "TCS", "INFY" (without .NS suffix).`);
    } else if (lastError.response?.status === 429) {
      throw new Error("Yahoo Finance API rate limit exceeded. Please wait a few minutes and try again.");
    } else if (lastError.code === 'ECONNABORTED' || lastError.code === 'ETIMEDOUT') {
      throw new Error("Request to Yahoo Finance timed out. The service might be temporarily unavailable. Please try again later.");
    } else if (lastError.code === 'ENOTFOUND' || lastError.code === 'ECONNREFUSED') {
      throw new Error("Cannot connect to Yahoo Finance. Please check your internet connection.");
    } else if (lastError.message) {
      throw lastError;
    } else {
      throw new Error(`Yahoo Finance API error for symbol "${ticker}": ${lastError.response?.status || lastError.code || 'Unknown error'}. Please verify the symbol exists on Yahoo Finance.`);
    }
  }

  throw new Error(`Failed to fetch data from Yahoo Finance for symbol: ${ticker}`);
}
