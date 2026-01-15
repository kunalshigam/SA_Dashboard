export function getOrderBook(symbol) {
  // NSE market depth (simulated)
  const bidQty = 180000;
  const askQty = 120000;

  return {
    bidQty,
    askQty,
    buyPressure: bidQty / (bidQty + askQty),
    spreadPct: 0.08
  };
}
