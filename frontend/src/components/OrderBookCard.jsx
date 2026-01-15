import { Paper, Typography, Box, LinearProgress } from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';

export default function OrderBookCard({ orderBook }) {
  const buyPressure = orderBook.buyPressure || 0;
  const sellPressure = 1 - buyPressure;
  const totalQty = orderBook.bidQty + orderBook.askQty;

  return (
    <Paper 
      elevation={0}
      sx={{ 
        p: 3, 
        height: '100%',
        minWidth:'600px',
        minHeight: '400px',
        background: '#131829',
        border: '1px solid #1e293b',
        color: '#e2e8f0',
      }}
    >
      <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: 1, color: '#e2e8f0' }}>
        Order Book Analysis
      </Typography>
      
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TrendingUp sx={{ color: '#10b981', fontSize: 18 }} />
            <Typography variant="body2" sx={{ fontWeight: 500, color: '#e2e8f0' }}>
              Buy Pressure
            </Typography>
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#e2e8f0' }}>
            {(buyPressure * 100).toFixed(1)}%
          </Typography>
        </Box>
        <LinearProgress 
          variant="determinate" 
          value={buyPressure * 100} 
          sx={{ 
            height: 8, 
            borderRadius: 1,
            backgroundColor: '#1e293b',
            '& .MuiLinearProgress-bar': {
              backgroundColor: '#10b981',
            }
          }} 
        />
      </Box>

      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TrendingDown sx={{ color: '#ef4444', fontSize: 18 }} />
            <Typography variant="body2" sx={{ fontWeight: 500, color: '#e2e8f0' }}>
              Sell Pressure
            </Typography>
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#e2e8f0' }}>
            {(sellPressure * 100).toFixed(1)}%
          </Typography>
        </Box>
        <LinearProgress 
          variant="determinate" 
          value={sellPressure * 100} 
          sx={{ 
            height: 8, 
            borderRadius: 1,
            backgroundColor: '#1e293b',
            '& .MuiLinearProgress-bar': {
              backgroundColor: '#ef4444',
            }
          }} 
        />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mt: 3, pt: 3, borderTop: '1px solid #1e293b' }}>
        <Box>
          <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 0.5 }}>Bid Quantity</Typography>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#e2e8f0' }}>
            {orderBook.bidQty?.toLocaleString() || 0}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 0.5 }}>Ask Quantity</Typography>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#e2e8f0' }}>
            {orderBook.askQty?.toLocaleString() || 0}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 0.5 }}>Spread</Typography>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#e2e8f0' }}>
            {(orderBook.spreadPct * 100).toFixed(2)}%
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 0.5 }}>Total Volume</Typography>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#e2e8f0' }}>
            {totalQty.toLocaleString()}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}

