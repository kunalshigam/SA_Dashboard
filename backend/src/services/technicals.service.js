import { RSI, SMA, MACD } from "technicalindicators";

export function getTechnicals(prices) {
  if (!prices || prices.length < 50) {
    throw new Error("Insufficient price data. Need at least 50 data points for technical analysis.");
  }

  // Filter out null/undefined values
  const validPrices = prices.filter(p => p != null && !isNaN(p));
  
  if (validPrices.length < 50) {
    throw new Error("Insufficient valid price data for technical analysis.");
  }

  const rsiValues = RSI.calculate({ values: validPrices, period: 14 });
  const sma20Values = SMA.calculate({ values: validPrices, period: 20 });
  const sma50Values = SMA.calculate({ values: validPrices, period: 50 });
  const macdValues = MACD.calculate({
    values: validPrices,
    fastPeriod: 12,
    slowPeriod: 26,
    signalPeriod: 9
  });

  return {
    rsi: rsiValues.length > 0 ? rsiValues.slice(-1)[0] : null,
    sma20: sma20Values.length > 0 ? sma20Values.slice(-1)[0] : null,
    sma50: sma50Values.length > 0 ? sma50Values.slice(-1)[0] : null,
    macd: macdValues.length > 0 ? macdValues.slice(-1)[0] : null
  };
}
