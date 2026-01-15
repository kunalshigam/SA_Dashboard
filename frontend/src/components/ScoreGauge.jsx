import { Box, CircularProgress, Typography, Paper } from '@mui/material';

export default function ScoreGauge({ score }) {
  const getScoreColor = (score) => {
    if (score >= 70) return '#10b981';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  };

  const getScoreLabel = (score) => {
    if (score >= 70) return 'Strong Buy';
    if (score >= 50) return 'Hold';
    return 'Sell';
  };

  return (
    <Paper 
      elevation={0}
      sx={{ 
        p: 4, 
        textAlign: 'center',
        height: '100%',
        minHeight: '350px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        background: '#131829',
        border: '1px solid #1e293b',
      }}
    >
      <Box sx={{ position: 'relative', display: 'inline-flex', mb: 2 }}>
        <CircularProgress
          variant="determinate"
          value={100}
          size={200}
          thickness={6}
          sx={{
            color: '#1e293b',
            position: 'absolute',
          }}
        />
        <CircularProgress
          variant="determinate"
          value={score}
          size={200}
          thickness={6}
          sx={{
            color: getScoreColor(score),
            '& .MuiCircularProgress-circle': {
              strokeLinecap: 'round',
            },
          }}
        />
        <Box
          sx={{
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
          }}
        >
          <Typography variant="h3" component="div" sx={{ fontWeight: 'bold', color: getScoreColor(score) }}>
            {score}
          </Typography>
          <Typography variant="h6" component="div" sx={{ color: '#64748b', mt: 1 }}>
            / 100
          </Typography>
        </Box>
      </Box>
      <Typography 
        variant="h6" 
        sx={{ 
          fontWeight: 600, 
          color: getScoreColor(score),
          textTransform: 'uppercase',
          letterSpacing: 1,
          fontSize: '0.875rem',
          mt: 2
        }}
      >
        {getScoreLabel(score)}
      </Typography>
    </Paper>
  );
}
