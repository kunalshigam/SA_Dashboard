import { Card, CardContent, Typography, Box } from '@mui/material';
import { TrendingUp, TrendingDown, ShowChart, Assessment } from '@mui/icons-material';

export default function MetricCard({ title, value, unit, icon, trend }) {
  const IconComponent = icon || Assessment;
  const displayValue = typeof value === 'number' ? value.toFixed(2) : value;
  
  return (
    <Card 
      elevation={0}
      sx={{ 
        height: '160px',
        display: 'flex',
        flexDirection: 'column',
        background: '#131829',
        border: '1px solid #1e293b',
        borderRadius: 1,
        color: '#e2e8f0',
        transition: 'all 0.2s ease',
        position: 'relative',
        overflow: 'hidden',
        width: '300px',
        '&:hover': {
          borderColor: '#334155',
          boxShadow: '0 4px 12px rgba(0, 212, 255, 0.1)',
        }
      }}
    >
      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', p: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Typography variant="caption" sx={{ fontWeight: 500, color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {title}
          </Typography>
          <Box
            sx={{
              backgroundColor: '#0f172a',
              borderRadius: 1,
              p: 0.75,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid #1e293b',
            }}
          >
            <IconComponent sx={{ fontSize: 18, color: '#00d4ff' }} />
          </Box>
        </Box>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5, color: '#e2e8f0', fontSize: '1.5rem' }}>
            {displayValue}{unit || ''}
          </Typography>
          {trend && (
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
              {trend > 0 ? (
                <TrendingUp sx={{ fontSize: 14, mr: 0.5, color: '#10b981' }} />
              ) : (
                <TrendingDown sx={{ fontSize: 14, mr: 0.5, color: '#ef4444' }} />
              )}
              <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.7rem', color: trend > 0 ? '#10b981' : '#ef4444' }}>
                {trend > 0 ? '+' : ''}{trend}%
              </Typography>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

