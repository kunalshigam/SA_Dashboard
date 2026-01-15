import { useEffect, useState } from "react";
import { Box, Paper, Typography, Grid, CircularProgress, Alert } from "@mui/material";
import api from "../api";

export default function Dashboard() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    api.get("/stocks/top-performers")
      .then(r => {
        setStocks(r.data);
        setError(null);
      })
      .catch(err => {
        setError(err.message || "Failed to load stocks");
        console.error("Dashboard error:", err);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <Box sx={{ minHeight: '100vh', background: '#0a0e27', width: '100%', py: 4 }}>
      <Box sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
        <Typography variant="h4" sx={{ mb: 3, color: '#e2e8f0', fontWeight: 700 }}>
          High Delivery Stocks
        </Typography>

        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress sx={{ color: '#00d4ff' }} />
          </Box>
        )}

        {error && (
          <Alert 
            severity="error" 
            sx={{ 
              mb: 3,
              backgroundColor: '#1e293b',
              color: '#ef4444',
              border: '1px solid #ef4444',
            }}
          >
            {error}
          </Alert>
        )}

        {!loading && !error && (
          <Grid container spacing={2}>
            {stocks.map(s => (
              <Grid item xs={12} sm={6} md={4} key={s.symbol}>
                <Paper 
                  elevation={0}
                  sx={{ 
                    p: 2, 
                    background: '#131829',
                    border: '1px solid #1e293b',
                    '&:hover': {
                      borderColor: '#334155',
                    }
                  }}
                >
                  <Typography variant="h6" sx={{ color: '#e2e8f0', fontWeight: 600, mb: 1 }}>
                    {s.symbol}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#94a3b8' }}>
                    Delivery: <span style={{ color: '#10b981', fontWeight: 600 }}>{s.delivery}%</span>
                  </Typography>
                  {s.volumeChange && (
                    <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mt: 0.5 }}>
                      Volume Change: {s.volumeChange}%
                    </Typography>
                  )}
                </Paper>
              </Grid>
            ))}
          </Grid>
        )}

        {!loading && !error && stocks.length === 0 && (
          <Paper 
            elevation={0}
            sx={{ 
              p: 4, 
              textAlign: 'center',
              background: '#131829',
              border: '1px solid #1e293b',
            }}
          >
            <Typography variant="body1" sx={{ color: '#94a3b8' }}>
              No stocks available
            </Typography>
          </Paper>
        )}
      </Box>
    </Box>
  );
}
