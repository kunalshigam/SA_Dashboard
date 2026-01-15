import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Paper, Typography, Box } from '@mui/material';

export default function PriceChart({ data, sma20, sma50, symbol }) {
  const chartData = data.closes.map((close, index) => ({
    date: new Date(data.timestamps[index] * 1000).toLocaleDateString(),
    timestamp: data.timestamps[index] * 1000,
    price: close,
    sma20: sma20,
    sma50: sma50,
  }));

  return (
    <Paper elevation={0} sx={{ p: 3, mb: 3, background: '#131829', border: '1px solid #1e293b' }}>
      <Typography variant="h6" sx={{ mb: 2, color: '#e2e8f0', fontWeight: 600, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: 1 }}>
        Price Chart - {symbol}
      </Typography>
      <Box sx={{ background: '#0f172a', borderRadius: 1, p: 2, border: '1px solid #1e293b' }}>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 11, fill: '#64748b' }}
              angle={-45}
              textAnchor="end"
              height={80}
              stroke="#334155"
            />
            <YAxis 
              domain={['auto', 'auto']}
              tick={{ fontSize: 11, fill: '#64748b' }}
              label={{ value: 'Price (₹)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
              stroke="#334155"
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#131829', border: '1px solid #1e293b', borderRadius: 4, color: '#e2e8f0' }}
              formatter={(value) => [`₹${value.toFixed(2)}`, 'Price']}
            />
            <Line 
              type="monotone" 
              dataKey="price" 
              stroke="#00d4ff" 
              strokeWidth={2}
              dot={false}
              name="Price"
            />
            {sma20 && (
              <Line 
                type="monotone" 
                dataKey="sma20" 
                stroke="#f59e0b" 
                strokeWidth={1.5}
                strokeDasharray="5 5"
                dot={false}
                name="SMA 20"
              />
            )}
            {sma50 && (
              <Line 
                type="monotone" 
                dataKey="sma50" 
                stroke="#10b981" 
                strokeWidth={1.5}
                strokeDasharray="5 5"
                dot={false}
                name="SMA 50"
              />
            )}
            <ReferenceLine 
              y={data.price} 
              stroke="#ef4444" 
              strokeDasharray="3 3"
              label={{ value: `Current: ₹${data.price}`, position: 'right', fill: '#ef4444' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
}

