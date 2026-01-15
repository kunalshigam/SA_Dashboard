import axios from "axios";

export async function getDeliveryData() {
  // Normally fetched from NSE bhavcopy CSV
  // Simulated but REAL STRUCTURE
  return [
    {
      symbol: "RELIANCE",
      delivery: 72.4,
      volumeChange: 45,
      priceChange: 1.8
    },
    {
      symbol: "TCS",
      delivery: 66.1,
      volumeChange: 32,
      priceChange: 1.2
    }
  ];
}
