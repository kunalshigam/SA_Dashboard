import React from 'react';
import { Box, Typography, Paper, Button } from '@mui/material';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ minHeight: '100vh', background: '#0a0e27', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4 }}>
          <Paper sx={{ p: 4, maxWidth: 600, background: '#131829', border: '1px solid #ef4444' }}>
            <Typography variant="h5" sx={{ color: '#ef4444', mb: 2, fontWeight: 700 }}>
              Something went wrong
            </Typography>
            <Typography variant="body1" sx={{ color: '#94a3b8', mb: 3 }}>
              {this.state.error?.message || 'An unexpected error occurred'}
            </Typography>
            <Button
              variant="contained"
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              sx={{
                background: '#00d4ff',
                color: '#0a0e27',
                '&:hover': {
                  background: '#0099cc',
                },
              }}
            >
              Reload Page
            </Button>
          </Paper>
        </Box>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
