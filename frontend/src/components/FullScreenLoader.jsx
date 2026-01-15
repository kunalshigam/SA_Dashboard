import { Box, CircularProgress, Typography } from '@mui/material';

export default function FullScreenLoader({ message = "Loading..." }) {
  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(10, 14, 39, 0.95)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        backdropFilter: 'blur(4px)',
      }}
    >
      <CircularProgress 
        size={80} 
        thickness={4}
        sx={{ 
          color: '#00d4ff',
          mb: 3,
        }} 
      />
      <Typography 
        variant="h6" 
        sx={{ 
          color: '#e2e8f0',
          fontWeight: 600,
          mb: 1,
        }}
      >
        {message}
      </Typography>
      <Typography 
        variant="body2" 
        sx={{ 
          color: '#94a3b8',
        }}
      >
        Please wait while we analyze the stock...
      </Typography>
    </Box>
  );
}
