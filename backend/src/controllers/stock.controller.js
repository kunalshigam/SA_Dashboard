import { getYahooData } from "../services/yahoo.service.js";
import { getTechnicals } from "../services/technicals.service.js";
import { getOrderBook } from "../services/orderbook.service.js";
import { getDeliveryData } from "../services/nse.service.js";

export const getTopPerformers = async (req, res) => {
  try {
    const deliveryData = await getDeliveryData();
    
    // Sort by delivery percentage (highest first) and return top performers
    const topPerformers = deliveryData
      .sort((a, b) => b.delivery - a.delivery)
      .map(stock => ({
        symbol: stock.symbol,
        delivery: stock.delivery,
        volumeChange: stock.volumeChange,
        priceChange: stock.priceChange
      }));

    res.json(topPerformers);
  } catch (err) {
    console.error("Top performers error:", err);
    res.status(500).json({
      error: err.message || "Failed to fetch top performers",
      ...(process.env.NODE_ENV === 'development' && { 
        details: err.stack
      })
    });
  }
};

export const stockAnalyzer = async (req, res) => {
  try {
    const { symbol } = req.params;
    const symbolUpper = symbol.toUpperCase();

    // Fetch Yahoo data
    const yahooData = await getYahooData(symbolUpper);
    const closes = yahooData.indicators.quote[0].close;
    const price = yahooData.meta.regularMarketPrice;
    
    // Calculate 52-week high safely
    const highs = yahooData.indicators.quote[0].high || [];
    const high52 = highs.length > 0 ? Math.max(...highs.filter(h => h != null)) : price * 1.2; // Fallback if no high data

    // Calculate technical indicators
    const technicals = getTechnicals(closes);

    // Get order book data
    const orderBook = getOrderBook(symbolUpper);

    // Get delivery data
    const deliveryData = await getDeliveryData();
    const stockDelivery = deliveryData.find(
      (d) => d.symbol === symbolUpper.replace(".NS", "")
    );
    const delivery = stockDelivery ? stockDelivery.delivery : 65; // Default 65%

    // Transform data to match analyzer-engine expectations
    const transformedData = {
      symbol: symbolUpper,
      price: price,
      previousClose: yahooData.meta.previousClose,
      volume: yahooData.indicators.quote[0].volume.at(-1),
      timestamps: yahooData.timestamp,
      closes: closes,
      // Financial metrics (defaults if not available)
      roe: 18, // Default, should be fetched from financial API
      debt: 0.3, // Default, should be fetched from financial API
      // Technical indicators
      rsi: technicals.rsi,
      sma20: technicals.sma20,
      sma50: technicals.sma50,
      macd: technicals.macd,
      // Order book
      orderBook: orderBook,
      // Delivery
      delivery: delivery,
      // Risk metrics
      high52: high52
    };

    res.json(transformedData);
  } catch (err) {
    console.error("Stock analyzer error:", {
      message: err.message,
      stack: err.stack,
      symbol: req.params.symbol
    });
    
    // Determine appropriate status code
    const statusCode = err.message?.includes("not found") ? 404 : 
                      err.message?.includes("rate limit") ? 429 : 500;
    
    res.status(statusCode).json({
      error: err.message || "Stock analysis failed",
      symbol: req.params.symbol,
      ...(process.env.NODE_ENV === 'development' && { 
        details: err.stack,
        fullError: err.toString()
      })
    });
  }
};
