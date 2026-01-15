import {
  Grid,
  Paper,
  Typography,
  Box,
  Chip,
  Divider,
} from '@mui/material';
import {
  TrendingUp,
  Assessment,
  AccountBalance,
  ShowChart,
  Speed,
  Analytics,
} from '@mui/icons-material';
import PriceChart from './PriceChart';
import MACDChart from './MACDChart';
import MetricCard from './MetricCard';
import ScoreGauge from './ScoreGauge';
import OrderBookCard from './OrderBookCard';

export default function StockAnalysis({ stockData, analysisResult }) {
  if (!stockData) return null;

  const getRSIColor = (rsi) => {
    if (rsi > 70) return '#ef4444'; // Overbought - Red
    if (rsi < 30) return '#10b981'; // Oversold - Green
    return '#f59e0b'; // Neutral - Orange
  };

  const getRSILabel = (rsi) => {
    if (rsi > 70) return 'Overbought';
    if (rsi < 30) return 'Oversold';
    return 'Neutral';
  };

  const priceChange = stockData.price && stockData.previousClose 
    ? ((stockData.price - stockData.previousClose) / stockData.previousClose) * 100 
    : 0;

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, background: '#131829', border: '1px solid #1e293b' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#e2e8f0', mb: 0.5 }}>
              {stockData.symbol}
            </Typography>
            <Typography variant="body2" sx={{ color: '#94a3b8' }}>
              NSE • Equity
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: priceChange >= 0 ? '#10b981' : '#ef4444' }}>
              ₹{stockData.price?.toFixed(2) || 0}
            </Typography>
            <Typography variant="body2" sx={{ color: priceChange >= 0 ? '#10b981' : '#ef4444', fontWeight: 600 }}>
              {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}% ({priceChange >= 0 ? '+' : ''}₹{(stockData.price - stockData.previousClose)?.toFixed(2)})
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', pt: 2, borderTop: '1px solid #1e293b' }}>
          <Box>
            <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>Previous Close</Typography>
            <Typography variant="body1" sx={{ color: '#e2e8f0', fontWeight: 600 }}>₹{stockData.previousClose?.toFixed(2)}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>52W High</Typography>
            <Typography variant="body1" sx={{ color: '#e2e8f0', fontWeight: 600 }}>₹{stockData.high52?.toFixed(2)}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>Volume</Typography>
            <Typography variant="body1" sx={{ color: '#e2e8f0', fontWeight: 600 }}>{(stockData.volume / 1000000)?.toFixed(2)}M</Typography>
          </Box>
        </Box>
      </Paper>

      {/* Score Gauge */}
      {analysisResult && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <ScoreGauge score={analysisResult.score} />
          </Grid>
          <Grid item xs={12} md={8}>
            <Paper 
              elevation={0}
              sx={{ 
                p: 3, 
                height: '100%',
                minHeight: '350px',
                background: '#131829',
                border: '1px solid #1e293b',
              }}
            >
              <Typography variant="h6" sx={{ mb: 2, color: '#e2e8f0', fontWeight: 600, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                AI Analysis Summary
              </Typography>
              <Box sx={{ background: '#0f172a', borderRadius: 1, p: 3, height: 'calc(100% - 60px)', overflow: 'auto', border: '1px solid #1e293b' }}>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, color: '#94a3b8' }}>
                  {analysisResult.summary || 'Analysis not available'}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Price Chart */}
      <PriceChart 
        data={stockData} 
        sma20={stockData.sma20} 
        sma50={stockData.sma50}
        symbol={stockData.symbol}
      />

      {/* MACD Chart */}
      {stockData.macd && <MACDChart data={stockData} macd={stockData.macd} />}

      {/* Financial Metrics */}
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, mt: 3, color: '#e2e8f0', textTransform: 'uppercase', letterSpacing: 1, fontSize: '0.75rem' }}>
        Financial Metrics
      </Typography>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="ROE"
            value={stockData.roe || 0}
            unit="%"
            icon={TrendingUp}
            trend={stockData.roe > 15 ? 5 : -2}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Debt Ratio"
            value={stockData.debt ? (stockData.debt * 100) : 0}
            unit="%"
            icon={AccountBalance}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="52 Week High"
            value={stockData.high52 || 0}
            unit="₹"
            icon={ShowChart}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Volume"
            value={stockData.volume ? (stockData.volume / 1000000) : 0}
            unit="M"
            icon={Speed}
          />
        </Grid>
      </Grid>

      {/* Technical Indicators */}
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, mt: 3, color: '#e2e8f0', textTransform: 'uppercase', letterSpacing: 1, fontSize: '0.75rem' }}>
        Technical Indicators
      </Typography>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <MetricCard
              title="RSI"
              value={stockData.rsi || 0}
              unit=""
              icon={Analytics}
            />
            <Box sx={{ mt: 1.5, textAlign: 'center' }}>
              <Chip 
                label={getRSILabel(stockData.rsi)} 
                size="small" 
                sx={{ 
                  bgcolor: getRSIColor(stockData.rsi),
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '0.75rem',
                  height: 24
                }} 
              />
            </Box>
          </Box>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <MetricCard
              title="SMA 20"
              value={stockData.sma20 || 0}
              unit="₹"
              icon={ShowChart}
            />
            <Box sx={{ mt: 1.5, textAlign: 'center' }}>
              <Chip 
                label={stockData.price > stockData.sma20 ? 'Above SMA' : 'Below SMA'} 
                size="small" 
                color={stockData.price > stockData.sma20 ? 'success' : 'error'}
                sx={{ fontSize: '0.75rem', height: 24 }}
              />
            </Box>
          </Box>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <MetricCard
              title="SMA 50"
              value={stockData.sma50 || 0}
              unit="₹"
              icon={ShowChart}
            />
            <Box sx={{ mt: 1.5, textAlign: 'center' }}>
              <Chip 
                label={stockData.price > stockData.sma50 ? 'Above SMA' : 'Below SMA'} 
                size="small" 
                color={stockData.price > stockData.sma50 ? 'success' : 'error'}
                sx={{ fontSize: '0.75rem', height: 24 }}
              />
            </Box>
          </Box>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Delivery"
            value={stockData.delivery || 0}
            unit="%"
            icon={Assessment}
          />
        </Grid>
      </Grid>

      {/* Order Book */}
      {stockData.orderBook && (
        <Grid style={{display: 'flex', flexDirection:'row', justifyContent:'space-between'}}>
          {/* <Grid item xs={12} md={6}> */}
            <OrderBookCard orderBook={stockData.orderBook} />
          {/* </Grid> */}
          {/* <Grid item xs={12} md={6}> */}
            <Paper 
              elevation={0}
              sx={{ 
                p: 3, 
                height: '100%', 
                minHeight: '400px',
                minWidth:'600px',
                background: '#131829',
                border: '1px solid #1e293b',
              }}
            >
              <Typography variant="h6" sx={{ mb: 3, color: '#e2e8f0', fontWeight: 600, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                Market Insights
              </Typography>
              <Box sx={{ background: '#0f172a', borderRadius: 1, p: 3, border: '1px solid #1e293b' }}>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 1 }}>
                    Price vs 52W High
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#00d4ff' }}>
                    {stockData.high52 ? ((stockData.price / stockData.high52) * 100).toFixed(2) : 0}% of 52W High
                  </Typography>
                </Box>
                <Divider sx={{ my: 2.5, borderColor: '#1e293b' }} />
                <Box sx={{ mb: 3 }}>
                  <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 1 }}>
                    Buy vs Sell Pressure
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: stockData.orderBook.buyPressure > 0.6 ? '#10b981' : '#ef4444' }}>
                    {stockData.orderBook.buyPressure > 0.6 ? 'Strong Buy Pressure' : 'Weak Buy Pressure'}
                  </Typography>
                </Box>
                <Divider sx={{ my: 2.5, borderColor: '#1e293b' }} />
                <Box>
                  <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 1 }}>
                    Market Trend
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: stockData.price > stockData.sma50 ? '#10b981' : '#ef4444' }}>
                    {stockData.price > stockData.sma50 ? 'Uptrend (Above SMA50)' : 'Downtrend (Below SMA50)'}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          {/* </Grid> */}
        </Grid>
      )}
    </Box>
  );
}

