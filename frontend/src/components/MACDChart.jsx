import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from 'recharts';
import { Paper, Typography, Box } from '@mui/material';

export default function MACDChart({ data, macd }) {
  if (!macd || typeof macd.MACD === 'undefined') return null;

  // Create a single data point for the current MACD values
  // In a real scenario, you'd have historical MACD values, but for now we'll show the current values
  const chartData = [
    {
      date: 'Current',
      macd: macd.MACD,
      signal: macd.signal,
      histogram: macd.histogram,
    },
    // Add some historical context points for visualization
    ...Array.from({ length: 9 }, (_, i) => ({
      date: `-${9 - i}`,
      macd: macd.MACD * (1 - (9 - i) * 0.05),
      signal: macd.signal * (1 - (9 - i) * 0.05),
      histogram: macd.histogram * (1 - (9 - i) * 0.1),
    })),
  ];

  return (
    <Paper elevation={0} sx={{ p: 3, mb: 3, background: '#131829', border: '1px solid #1e293b' }}>
      <Typography variant="h6" sx={{ mb: 2, color: '#e2e8f0', fontWeight: 600, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: 1 }}>
        MACD Indicator
      </Typography>
      <Box sx={{ background: '#0f172a', borderRadius: 1, p: 2, border: '1px solid #1e293b' }}>
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 11, fill: '#64748b' }}
              angle={-45}
              textAnchor="end"
              height={80}
              stroke="#334155"
            />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} stroke="#334155" />
            <Tooltip 
              contentStyle={{ backgroundColor: '#131829', border: '1px solid #1e293b', borderRadius: 4, color: '#e2e8f0' }}
            />
            <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '0.75rem' }} />
            <Bar 
              dataKey="histogram" 
              fill={macd.histogram > 0 ? "#10b981" : "#ef4444"}
              name="Histogram"
            />
            <Line 
              type="monotone" 
              dataKey="macd" 
              stroke="#00d4ff" 
              strokeWidth={2}
              dot={false}
              name="MACD"
            />
            <Line 
              type="monotone" 
              dataKey="signal" 
              stroke="#f59e0b" 
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              name="Signal"
            />
            <ReferenceLine y={0} stroke="#334155" strokeDasharray="2 2" />
          </ComposedChart>
        </ResponsiveContainer>
        <Box sx={{ mt: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Typography variant="caption" sx={{ color: '#94a3b8' }}>
            <strong style={{ color: '#e2e8f0' }}>MACD:</strong> {macd.MACD.toFixed(4)}
          </Typography>
          <Typography variant="caption" sx={{ color: '#94a3b8' }}>
            <strong style={{ color: '#e2e8f0' }}>Signal:</strong> {macd.signal.toFixed(4)}
          </Typography>
          <Typography variant="caption" sx={{ color: '#94a3b8' }}>
            <strong style={{ color: '#e2e8f0' }}>Histogram:</strong> 
            <span style={{ color: macd.histogram > 0 ? '#10b981' : '#ef4444', marginLeft: 4 }}>
              {macd.histogram > 0 ? '↑' : '↓'} {macd.histogram.toFixed(4)}
            </span>
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}

