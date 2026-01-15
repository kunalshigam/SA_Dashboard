export default function StockCard({ stock }) {
  return (
    <div style={{ border: "1px solid #ccc", margin: 8, padding: 8 }}>
      <strong>{stock.symbol}</strong>
      <div>Delivery: {stock.delivery}%</div>
      <div>Volume Change: {stock.volumeChange}%</div>
      <div>Price Change: {stock.priceChange}%</div>
    </div>
  );
}
