import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { ThemeProvider, createTheme, CssBaseline, AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import { Analytics, Dashboard as DashboardIcon } from "@mui/icons-material";
import Dashboard from "./pages/Dashboard";
import Analyzer from "./pages/Analyzer";
import ErrorBoundary from "./components/ErrorBoundary";

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#00d4ff',
      dark: '#0099cc',
    },
    secondary: {
      main: '#7c3aed',
    },
    background: {
      default: '#0a0e27',
      paper: '#131829',
    },
    text: {
      primary: '#e2e8f0',
      secondary: '#94a3b8',
    },
    divider: '#1e293b',
    success: {
      main: '#10b981',
      dark: '#059669',
    },
    error: {
      main: '#ef4444',
      dark: '#dc2626',
    },
    warning: {
      main: '#f59e0b',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h3: {
      fontWeight: 700,
      fontSize: '2rem',
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.5rem',
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.25rem',
    },
    h6: {
      fontWeight: 600,
      fontSize: '1rem',
    },
    body1: {
      fontSize: '0.875rem',
    },
    body2: {
      fontSize: '0.75rem',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
        },
      },
    },
  },
});

function NavLink({ to, children, icon }) {
  const navigate = useNavigate();
  const location = useLocation();
  const IconComponent = icon;
  const isActive = location.pathname === to;
  
  return (
    <Button
      onClick={() => navigate(to)}
      startIcon={IconComponent ? <IconComponent /> : null}
      sx={{
        color: isActive ? '#00d4ff' : '#94a3b8',
        fontWeight: 600,
        textTransform: 'none',
        fontSize: '0.875rem',
        backgroundColor: isActive ? 'rgba(0, 212, 255, 0.1)' : 'transparent',
        borderBottom: isActive ? '2px solid #00d4ff' : '2px solid transparent',
        borderRadius: 0,
        px: 2,
        py: 1,
        '&:hover': {
          backgroundColor: 'rgba(0, 212, 255, 0.05)',
          color: '#00d4ff',
        },
      }}
    >
      {children}
    </Button>
  );
}

function Navigation() {
  return (
    <AppBar 
      position="sticky" 
      sx={{ 
        background: '#0f172a',
        borderBottom: '1px solid #1e293b',
        boxShadow: 'none',
      }}
    >
      <Toolbar sx={{ px: { xs: 2, md: 4 } }}>
        <Analytics sx={{ mr: 2, fontSize: 28, color: '#00d4ff' }} />
        <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 700, color: '#e2e8f0' }}>
          SA Dashboard
        </Typography>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <NavLink to="/" icon={DashboardIcon}>
            Dashboard
          </NavLink>
          <NavLink to="/analyzer" icon={Analytics}>
            Analyzer
          </NavLink>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Navigation />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/analyzer" element={<Analyzer />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
