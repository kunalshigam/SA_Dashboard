import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import { getYahooData } from './yahoo.service.js';
import { getTechnicals } from './technicals.service.js';
import { getOrderBook } from './orderbook.service.js';
import { getDeliveryData } from './nse.service.js';
import axios from 'axios';

// Helper function to safely format numbers
function safeToFixed(value, decimals = 2, fallback = 'N/A') {
  if (value == null || value === undefined || isNaN(value)) {
    return fallback;
  }
  return Number(value).toFixed(decimals);
}

// Helper function to safely format currency
function safeCurrency(value, decimals = 2, fallback = 'N/A') {
  if (value == null || value === undefined || isNaN(value)) {
    return fallback;
  }
  return `₹${Number(value).toFixed(decimals)}`;
}

// Calculate key support and resistance levels
function calculateKeyLevels(prices, currentPrice) {
  if (!prices || prices.length === 0) return {};
  
  const validPrices = prices.filter(p => p != null && !isNaN(p));
  if (validPrices.length === 0) return {};
  
  const sorted = [...validPrices].sort((a, b) => a - b);
  const high = Math.max(...validPrices);
  const low = Math.min(...validPrices);
  const range = high - low;
  
  // Fibonacci retracement levels
  const fibLevels = {
    '0%': high,
    '23.6%': high - (range * 0.236),
    '38.2%': high - (range * 0.382),
    '50%': high - (range * 0.5),
    '61.8%': high - (range * 0.618),
    '78.6%': high - (range * 0.786),
    '100%': low,
  };
  
  // Pivot points
  const pivot = (high + low + currentPrice) / 3;
  const pivotLevels = {
    'R3': high + 2 * (pivot - low),
    'R2': pivot + (high - low),
    'R1': 2 * pivot - low,
    'Pivot': pivot,
    'S1': 2 * pivot - high,
    'S2': pivot - (high - low),
    'S3': low - 2 * (high - pivot),
  };
  
  // Support and resistance zones (price clusters)
  const priceMap = {};
  validPrices.forEach(p => {
    const rounded = Math.round(p / 10) * 10; // Round to nearest 10
    priceMap[rounded] = (priceMap[rounded] || 0) + 1;
  });
  
  const supportZones = Object.entries(priceMap)
    .filter(([price, count]) => count >= 3 && parseFloat(price) < currentPrice)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([price]) => parseFloat(price));
  
  const resistanceZones = Object.entries(priceMap)
    .filter(([price, count]) => count >= 3 && parseFloat(price) > currentPrice)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([price]) => parseFloat(price));
  
  return {
    high,
    low,
    range,
    fibonacci: fibLevels,
    pivotPoints: pivotLevels,
    supportZones: supportZones.sort((a, b) => b - a),
    resistanceZones: resistanceZones.sort((a, b) => a - b),
  };
}

// Get peer comparison data (similar stocks in same sector)
async function getPeerComparison(symbol, sector = null) {
  // For now, return a mock peer comparison
  // In production, you'd fetch from a financial API
  const commonPeers = {
    'RELIANCE': ['ONGC', 'BPCL', 'IOC'],
    'TCS': ['INFY', 'WIPRO', 'HCLTECH'],
    'INFY': ['TCS', 'WIPRO', 'HCLTECH'],
    'HDFCBANK': ['ICICIBANK', 'KOTAKBANK', 'AXISBANK'],
    'ICICIBANK': ['HDFCBANK', 'KOTAKBANK', 'AXISBANK'],
  };
  
  const baseSymbol = symbol.replace('.NS', '').toUpperCase();
  const peers = commonPeers[baseSymbol] || ['RELIANCE', 'TCS', 'INFY'];
  
  // Try to fetch data for peers (simplified - in production use proper API)
  const peerData = [];
  for (const peer of peers.slice(0, 3)) {
    try {
      const data = await getYahooData(peer);
      peerData.push({
        symbol: peer,
        price: data.meta.regularMarketPrice,
        change: ((data.meta.regularMarketPrice - data.meta.previousClose) / data.meta.previousClose) * 100,
      });
    } catch (e) {
      // Skip if peer data unavailable
    }
  }
  
  return peerData;
}

// Gather all stock data for comprehensive report
export async function gatherStockReportData(symbol) {
  const symbolUpper = symbol.toUpperCase();
  
  // Fetch all data
  const yahooData = await getYahooData(symbolUpper);
  const closes = yahooData.indicators.quote[0].close;
  const price = yahooData.meta.regularMarketPrice;
  const highs = yahooData.indicators.quote[0].high || [];
  const lows = yahooData.indicators.quote[0].low || [];
  const volumes = yahooData.indicators.quote[0].volume || [];
  const high52 = highs.length > 0 ? Math.max(...highs.filter(h => h != null)) : price * 1.2;
  const low52 = lows.length > 0 ? Math.min(...lows.filter(l => l != null)) : price * 0.8;
  
  const technicals = getTechnicals(closes);
  const orderBook = getOrderBook(symbolUpper);
  const deliveryData = await getDeliveryData();
  const stockDelivery = deliveryData.find(
    (d) => d.symbol === symbolUpper.replace(".NS", "")
  );
  const delivery = stockDelivery ? stockDelivery.delivery : 65;
  
  // Calculate key levels
  const keyLevels = calculateKeyLevels(closes, price);
  
  // Get peer comparison
  const peers = await getPeerComparison(symbolUpper);
  
  // Get AI analysis
  let aiAnalysis = null;
  try {
    const analysisResponse = await axios.post('http://localhost:5001/analyze', {
      symbol: symbolUpper,
      price: price,
      sma50: technicals.sma50,
      rsi: technicals.rsi,
      orderBook: orderBook,
      delivery: delivery,
      high52: high52,
    });
    aiAnalysis = analysisResponse.data;
  } catch (e) {
    console.log('AI analysis unavailable:', e.message);
  }
  
  const previousClose = yahooData.meta.previousClose || price;
  const priceChange = price - previousClose;
  const priceChangePercent = previousClose ? (priceChange / previousClose) * 100 : 0;
  
  return {
    symbol: symbolUpper,
    companyName: yahooData.meta.longName || symbolUpper,
    price: price || 0,
    previousClose: previousClose || 0,
    change: priceChange || 0,
    changePercent: priceChangePercent || 0,
    volume: volumes && volumes.length > 0 ? (volumes[volumes.length - 1] || 0) : 0,
    high52: high52 || price || 0,
    low52: low52 || price || 0,
    marketCap: yahooData.meta.marketCap || 0,
    peRatio: yahooData.meta.trailingPE || 0,
    // Financials (defaults - in production fetch from financial API)
    financials: {
      roe: 18,
      debt: 0.3,
      revenue: 0,
      profit: 0,
      eps: yahooData.meta.trailingEps || 0,
    } || {},
    // Technical indicators
    technicals: {
      rsi: technicals.rsi || null,
      sma20: technicals.sma20 || null,
      sma50: technicals.sma50 || null,
      macd: technicals.macd || null,
    } || {},
    // Order book
    orderBook: orderBook || {
      buyPressure: 0.5,
      bidQty: 0,
      askQty: 0,
      spreadPct: 0,
    },
    // Delivery
    delivery: delivery || 0,
    // Key levels
    keyLevels: keyLevels || {
      pivotPoints: {},
      supportZones: [],
      resistanceZones: [],
    },
    // Peer comparison
    peers: peers || [],
    // AI Analysis
    aiAnalysis: aiAnalysis,
    // Price history
    priceHistory: {
      timestamps: yahooData.timestamp,
      closes: closes,
      highs: highs,
      lows: lows,
      volumes: volumes,
    },
  };
}

// Generate PDF Report
export async function generatePDFReport(reportData) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const chunks = [];
      
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);
      
      // Header
      doc.fontSize(20).font('Helvetica-Bold').text(reportData.companyName || reportData.symbol, { align: 'center' });
      doc.fontSize(14).font('Helvetica').text(`Symbol: ${reportData.symbol}`, { align: 'center' });
      doc.moveDown();
      
      // Price Summary
      doc.fontSize(16).font('Helvetica-Bold').text('Price Summary', { underline: true });
      doc.fontSize(10).font('Helvetica');
      doc.text(`Current Price: ${safeCurrency(reportData.price)}`);
      doc.text(`Previous Close: ${safeCurrency(reportData.previousClose)}`);
      doc.text(`Change: ${safeCurrency(reportData.change)} (${safeToFixed(reportData.changePercent)}%)`);
      doc.text(`52 Week High: ${safeCurrency(reportData.high52)}`);
      doc.text(`52 Week Low: ${safeCurrency(reportData.low52)}`);
      doc.text(`Volume: ${reportData.volume ? safeToFixed(reportData.volume / 1000000) + 'M' : 'N/A'}`);
      doc.moveDown();
      
      // Financial Metrics
      doc.fontSize(16).font('Helvetica-Bold').text('Financial Metrics', { underline: true });
      doc.fontSize(10).font('Helvetica');
      doc.text(`Market Cap: ${reportData.marketCap ? safeCurrency(reportData.marketCap / 10000000) + ' Cr' : 'N/A'}`);
      doc.text(`P/E Ratio: ${safeToFixed(reportData.peRatio)}`);
      doc.text(`ROE: ${reportData.financials?.roe != null ? reportData.financials.roe + '%' : 'N/A'}`);
      doc.text(`Debt/Equity: ${reportData.financials?.debt != null ? safeToFixed(reportData.financials.debt) : 'N/A'}`);
      doc.text(`EPS: ${safeCurrency(reportData.financials?.eps)}`);
      doc.moveDown();
      
      // Technical Analysis
      doc.fontSize(16).font('Helvetica-Bold').text('Technical Analysis', { underline: true });
      doc.fontSize(10).font('Helvetica');
      doc.text(`RSI (14): ${reportData.technicals.rsi?.toFixed(2) || 'N/A'}`);
      doc.text(`SMA 20: ₹${reportData.technicals.sma20?.toFixed(2) || 'N/A'}`);
      doc.text(`SMA 50: ₹${reportData.technicals.sma50?.toFixed(2) || 'N/A'}`);
      if (reportData.technicals.macd) {
        doc.text(`MACD: ${reportData.technicals.macd.MACD?.toFixed(2) || 'N/A'}`);
        doc.text(`Signal: ${reportData.technicals.macd.signal?.toFixed(2) || 'N/A'}`);
        doc.text(`Histogram: ${reportData.technicals.macd.histogram?.toFixed(2) || 'N/A'}`);
      }
      doc.moveDown();
      
      // Order Book Analysis
      doc.fontSize(16).font('Helvetica-Bold').text('Order Book Analysis', { underline: true });
      doc.fontSize(10).font('Helvetica');
      const buyPressure = reportData.orderBook?.buyPressure != null ? (reportData.orderBook.buyPressure * 100) : null;
      doc.text(`Buy Pressure: ${safeToFixed(buyPressure)}%`);
      doc.text(`Bid Quantity: ${reportData.orderBook?.bidQty != null ? reportData.orderBook.bidQty.toLocaleString() : 'N/A'}`);
      doc.text(`Ask Quantity: ${reportData.orderBook?.askQty != null ? reportData.orderBook.askQty.toLocaleString() : 'N/A'}`);
      const spread = reportData.orderBook?.spreadPct != null ? (reportData.orderBook.spreadPct * 100) : null;
      doc.text(`Spread: ${safeToFixed(spread)}%`);
      doc.moveDown();
      
      // Key Levels
      doc.fontSize(16).font('Helvetica-Bold').text('Key Levels & Zones', { underline: true });
      doc.fontSize(10).font('Helvetica');
      
      if (reportData.keyLevels?.pivotPoints) {
        doc.text('Pivot Points:', { continued: false });
        Object.entries(reportData.keyLevels.pivotPoints).forEach(([level, value]) => {
          if (value != null && !isNaN(value)) {
            doc.text(`  ${level}: ${safeCurrency(value)}`, { indent: 20 });
          }
        });
      }
      
      if (reportData.keyLevels?.supportZones?.length > 0) {
        doc.text('Support Zones:', { continued: false });
        reportData.keyLevels.supportZones.forEach(zone => {
          if (zone != null && !isNaN(zone)) {
            doc.text(`  ${safeCurrency(zone)}`, { indent: 20 });
          }
        });
      }
      
      if (reportData.keyLevels?.resistanceZones?.length > 0) {
        doc.text('Resistance Zones:', { continued: false });
        reportData.keyLevels.resistanceZones.forEach(zone => {
          if (zone != null && !isNaN(zone)) {
            doc.text(`  ${safeCurrency(zone)}`, { indent: 20 });
          }
        });
      }
      
      doc.moveDown();
      
      // Peer Comparison
      if (reportData.peers?.length > 0) {
        doc.fontSize(16).font('Helvetica-Bold').text('Peer Comparison', { underline: true });
        doc.fontSize(10).font('Helvetica');
        reportData.peers.forEach(peer => {
          if (peer && peer.symbol && peer.price != null) {
            const changeStr = peer.change != null ? `${peer.change > 0 ? '+' : ''}${safeToFixed(peer.change)}%` : 'N/A';
            doc.text(`${peer.symbol}: ${safeCurrency(peer.price)} (${changeStr})`);
          }
        });
        doc.moveDown();
      }
      
      // AI Analysis
      if (reportData.aiAnalysis) {
        doc.fontSize(16).font('Helvetica-Bold').text('AI Analysis Summary', { underline: true });
        doc.fontSize(10).font('Helvetica');
        doc.text(`Score: ${reportData.aiAnalysis.score}/100`);
        doc.moveDown();
        if (reportData.aiAnalysis.summary) {
          doc.fontSize(10).font('Helvetica');
          const summaryLines = reportData.aiAnalysis.summary.split('\n');
          summaryLines.forEach(line => {
            if (line.trim()) {
              doc.text(line.trim(), { align: 'left' });
            }
          });
        }
        doc.moveDown();
      }
      
      // Delivery Data
      doc.fontSize(16).font('Helvetica-Bold').text('Delivery Data', { underline: true });
      doc.fontSize(10).font('Helvetica');
      doc.text(`Delivery Percentage: ${safeToFixed(reportData.delivery)}%`);
      doc.moveDown();
      
      // Footer
      doc.fontSize(8).font('Helvetica').text(
        `Report Generated: ${new Date().toLocaleString()}`,
        { align: 'center' }
      );
      
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

// Generate Excel Report
export async function generateExcelReport(reportData) {
  const workbook = new ExcelJS.Workbook();
  
  // Overview Sheet
  const overviewSheet = workbook.addWorksheet('Overview');
  overviewSheet.columns = [
    { header: 'Metric', key: 'metric', width: 30 },
    { header: 'Value', key: 'value', width: 20 },
  ];
  
  overviewSheet.addRow({ metric: 'Company Name', value: reportData.companyName || reportData.symbol });
  overviewSheet.addRow({ metric: 'Symbol', value: reportData.symbol });
  overviewSheet.addRow({ metric: 'Current Price', value: safeCurrency(reportData.price) });
  overviewSheet.addRow({ metric: 'Previous Close', value: safeCurrency(reportData.previousClose) });
  overviewSheet.addRow({ metric: 'Change', value: safeCurrency(reportData.change) });
  overviewSheet.addRow({ metric: 'Change %', value: `${safeToFixed(reportData.changePercent)}%` });
  overviewSheet.addRow({ metric: '52 Week High', value: safeCurrency(reportData.high52) });
  overviewSheet.addRow({ metric: '52 Week Low', value: safeCurrency(reportData.low52) });
  overviewSheet.addRow({ metric: 'Volume', value: reportData.volume ? `${safeToFixed(reportData.volume / 1000000)}M` : 'N/A' });
  overviewSheet.addRow({ metric: 'Market Cap', value: reportData.marketCap ? `${safeCurrency(reportData.marketCap / 10000000)} Cr` : 'N/A' });
  overviewSheet.addRow({ metric: 'P/E Ratio', value: safeToFixed(reportData.peRatio) });
  
  // Financials Sheet
  const financialsSheet = workbook.addWorksheet('Financials');
  financialsSheet.columns = [
    { header: 'Metric', key: 'metric', width: 30 },
    { header: 'Value', key: 'value', width: 20 },
  ];
  
  financialsSheet.addRow({ metric: 'ROE', value: reportData.financials?.roe != null ? `${reportData.financials.roe}%` : 'N/A' });
  financialsSheet.addRow({ metric: 'Debt/Equity', value: safeToFixed(reportData.financials?.debt) });
  financialsSheet.addRow({ metric: 'EPS', value: safeCurrency(reportData.financials?.eps) });
  financialsSheet.addRow({ metric: 'Revenue', value: reportData.financials?.revenue > 0 ? `${safeCurrency(reportData.financials.revenue / 10000000)} Cr` : 'N/A' });
  financialsSheet.addRow({ metric: 'Profit', value: reportData.financials?.profit > 0 ? `${safeCurrency(reportData.financials.profit / 10000000)} Cr` : 'N/A' });
  
  // Technicals Sheet
  const technicalsSheet = workbook.addWorksheet('Technical Analysis');
  technicalsSheet.columns = [
    { header: 'Indicator', key: 'indicator', width: 30 },
    { header: 'Value', key: 'value', width: 20 },
  ];
  
  technicalsSheet.addRow({ indicator: 'RSI (14)', value: safeToFixed(reportData.technicals?.rsi) });
  technicalsSheet.addRow({ indicator: 'SMA 20', value: reportData.technicals?.sma20 ? safeCurrency(reportData.technicals.sma20) : 'N/A' });
  technicalsSheet.addRow({ indicator: 'SMA 50', value: reportData.technicals?.sma50 ? safeCurrency(reportData.technicals.sma50) : 'N/A' });
  if (reportData.technicals?.macd) {
    technicalsSheet.addRow({ indicator: 'MACD', value: safeToFixed(reportData.technicals.macd.MACD) });
    technicalsSheet.addRow({ indicator: 'Signal', value: safeToFixed(reportData.technicals.macd.signal) });
    technicalsSheet.addRow({ indicator: 'Histogram', value: safeToFixed(reportData.technicals.macd.histogram) });
  }
  
  // Key Levels Sheet
  const levelsSheet = workbook.addWorksheet('Key Levels');
  levelsSheet.columns = [
    { header: 'Level Type', key: 'type', width: 30 },
    { header: 'Level Name', key: 'name', width: 20 },
    { header: 'Price', key: 'price', width: 20 },
  ];
  
  if (reportData.keyLevels?.pivotPoints) {
    Object.entries(reportData.keyLevels.pivotPoints).forEach(([name, price]) => {
      if (price != null && !isNaN(price)) {
        levelsSheet.addRow({ type: 'Pivot Point', name, price: safeCurrency(price) });
      }
    });
  }
  
  reportData.keyLevels?.supportZones?.forEach(zone => {
    if (zone != null && !isNaN(zone)) {
      levelsSheet.addRow({ type: 'Support Zone', name: 'Support', price: safeCurrency(zone) });
    }
  });
  
  reportData.keyLevels?.resistanceZones?.forEach(zone => {
    if (zone != null && !isNaN(zone)) {
      levelsSheet.addRow({ type: 'Resistance Zone', name: 'Resistance', price: safeCurrency(zone) });
    }
  });
  
  // Order Book Sheet
  const orderBookSheet = workbook.addWorksheet('Order Book');
  orderBookSheet.columns = [
    { header: 'Metric', key: 'metric', width: 30 },
    { header: 'Value', key: 'value', width: 20 },
  ];
  
  const buyPressure = reportData.orderBook?.buyPressure != null ? (reportData.orderBook.buyPressure * 100) : null;
  orderBookSheet.addRow({ metric: 'Buy Pressure', value: `${safeToFixed(buyPressure)}%` });
  orderBookSheet.addRow({ metric: 'Bid Quantity', value: reportData.orderBook?.bidQty != null ? reportData.orderBook.bidQty.toLocaleString() : 'N/A' });
  orderBookSheet.addRow({ metric: 'Ask Quantity', value: reportData.orderBook?.askQty != null ? reportData.orderBook.askQty.toLocaleString() : 'N/A' });
  const spread = reportData.orderBook?.spreadPct != null ? (reportData.orderBook.spreadPct * 100) : null;
  orderBookSheet.addRow({ metric: 'Spread %', value: `${safeToFixed(spread)}%` });
  
  // Peer Comparison Sheet
  if (reportData.peers?.length > 0) {
    const peersSheet = workbook.addWorksheet('Peer Comparison');
    peersSheet.columns = [
      { header: 'Symbol', key: 'symbol', width: 15 },
      { header: 'Price', key: 'price', width: 15 },
      { header: 'Change %', key: 'change', width: 15 },
    ];
    
    reportData.peers.forEach(peer => {
      if (peer && peer.symbol && peer.price != null) {
        peersSheet.addRow({
          symbol: peer.symbol,
          price: safeCurrency(peer.price),
          change: peer.change != null ? `${peer.change > 0 ? '+' : ''}${safeToFixed(peer.change)}%` : 'N/A',
        });
      }
    });
  }
  
  // AI Analysis Sheet
  if (reportData.aiAnalysis) {
    const aiSheet = workbook.addWorksheet('AI Analysis');
    aiSheet.columns = [
      { header: 'Metric', key: 'metric', width: 30 },
      { header: 'Value', key: 'value', width: 50 },
    ];
    
    aiSheet.addRow({ metric: 'AI Score', value: `${reportData.aiAnalysis.score}/100` });
    if (reportData.aiAnalysis.summary) {
      const summaryLines = reportData.aiAnalysis.summary.split('\n');
      summaryLines.forEach((line, index) => {
        if (line.trim()) {
          aiSheet.addRow({ metric: index === 0 ? 'Summary' : '', value: line.trim() });
        }
      });
    }
  }
  
  // Generate buffer
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
}
