import express from "express";
import cors from "cors";
import stockRoutes from "./routes/stock.routes.js";
import { downloadBhavcopy, getBhavcopyLinks } from "./controllers/bhavcopy.controller.js";
import { downloadStockReport } from "./controllers/report.controller.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/stocks", stockRoutes);

// Bhavcopy download endpoints
app.get("/api/bhavcopy/download", downloadBhavcopy);
app.get("/api/bhavcopy/links", getBhavcopyLinks);

// Stock report download endpoint
app.get("/api/report/download", downloadStockReport);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "backend" });
});

// Test Yahoo Finance endpoint
app.get("/api/test-yahoo/:symbol", async (req, res) => {
  try {
    const { getYahooData } = await import("./services/yahoo.service.js");
    const data = await getYahooData(req.params.symbol);
    res.json({ success: true, data: { symbol: data.meta.symbol, price: data.meta.regularMarketPrice } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(4000, () => {
  console.log("Backend running on port 4000");
});
