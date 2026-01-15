import { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  Alert,
  CircularProgress,
  Tooltip,
} from "@mui/material";
import { Search, Analytics, Download, PictureAsPdf, TableChart } from "@mui/icons-material";
import api, { ai } from "../api";
import StockAnalysis from "../components/StockAnalysis";
import FullScreenLoader from "../components/FullScreenLoader";

export default function Analyzer() {
  const [symbol, setSymbol] = useState("");
  const [stockData, setStockData] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloadingReport, setDownloadingReport] = useState(false);
  const [reportFormat, setReportFormat] = useState('pdf');
  const [error, setError] = useState(null);

  async function analyze() {
    if (!symbol.trim()) {
      setError("Please enter a stock symbol");
      return;
    }

    setLoading(true);
    setError(null);
    setStockData(null);
    setAnalysisResult(null);

    try {
      // Fetch stock data
      const stockResponse = await api.get(`/stocks/${symbol}`);
      setStockData(stockResponse.data);

      // Get AI analysis (wait for it to complete)
      try {
        const analysisResponse = await ai.post("/analyze", stockResponse.data);
        setAnalysisResult(analysisResponse.data);
      } catch (analysisErr) {
        console.warn("Analysis failed, continuing with stock data:", analysisErr);
        // Set a default analysis result so loader knows it's done
        // Calculate a basic score from the stock data
        const basicScore = Math.min(
          (stockResponse.data.roe > 15 ? 20 : 0) +
          (stockResponse.data.debt < 0.5 ? 10 : 0) +
          (stockResponse.data.price > stockResponse.data.sma50 ? 15 : 0) +
          (stockResponse.data.rsi > 40 && stockResponse.data.rsi < 70 ? 10 : 0) +
          (stockResponse.data.orderBook?.buyPressure > 0.6 ? 20 : 0) +
          (stockResponse.data.delivery > 60 ? 15 : 0) +
          (stockResponse.data.price < stockResponse.data.high52 * 0.9 ? 10 : 0),
          100
        );
        setAnalysisResult({
          score: basicScore,
          summary: "AI analysis unavailable. Please check analyzer-engine service and GEMINI_API_KEY. Basic score calculated from available data."
        });
      }
    } catch (err) {
      console.error("Analysis error:", err);
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "Failed to analyze stock. Please check if both backend (port 4000) and analyzer-engine (port 5001) are running."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleDownloadReport(format = 'pdf') {
    if (!symbol.trim()) {
      setError("Please enter a stock symbol first");
      return;
    }
    
    setDownloadingReport(true);
    setError(null);
    try {
      const response = await api.get("/report/download", {
        params: { symbol: symbol.trim(), format },
        responseType: 'blob',
      });
      
      if (response.data instanceof Blob) {
        // Determine file extension
        const ext = format === 'excel' || format === 'xlsx' ? 'xlsx' : 'pdf';
        const contentType = format === 'excel' || format === 'xlsx' 
          ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          : 'application/pdf';
        
        // Validate file type
        if (response.headers['content-type']?.includes(contentType.split('/')[1]) || response.data.size > 100) {
          // Create a blob URL and trigger download
          const url = window.URL.createObjectURL(response.data);
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', `Stock_Report_${symbol}_${new Date().toISOString().split('T')[0]}.${ext}`);
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.URL.revokeObjectURL(url);
          return;
        }
      }
      
      setError("Invalid file received. Please try again.");
    } catch (err) {
      console.error("Report download error:", err);
      setError(err.response?.data?.message || err.message || "Failed to generate report. Please try again.");
    } finally {
      setDownloadingReport(false);
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !loading && symbol.trim()) {
      analyze();
    }
  };

  // Show full screen loader if we're loading and don't have both data and analysis
  // Also show if we have stockData but are still waiting for analysis
  const showFullScreenLoader = loading && (!stockData || (stockData && !analysisResult));

  return (
    <Box sx={{ minHeight: '100vh', background: '#0a0e27', width: '100%', position: 'relative' }}>
      {/* Full Screen Loader */}
      {showFullScreenLoader && (
        <FullScreenLoader 
          message={!stockData ? "Fetching stock data..." : "Generating AI analysis..."} 
        />
      )}

      <Box sx={{ px: { xs: 2, sm: 3, md: 4 }, py: 3 }}>
        {/* Search Section */}
        <Paper 
          elevation={0}
          sx={{ 
            p: 3, 
            mb: 3, 
            background: '#131829',
            border: '1px solid #1e293b',
          }}
        >
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
            <TextField
              variant="outlined"
              placeholder="Enter symbol (e.g., RELIANCE, TCS, RVNL)"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              onKeyPress={handleKeyPress}
              disabled={loading}
              sx={{
                flex: 1,
                minWidth: 250,
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#0f172a',
                  color: '#e2e8f0',
                  border: '1px solid #1e293b',
                  '& fieldset': {
                    borderColor: '#1e293b',
                  },
                  '&:hover fieldset': {
                    borderColor: '#334155',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#00d4ff',
                  },
                },
              }}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: '#64748b' }} />,
              }}
            />
            <Button
              variant="contained"
              size="large"
              onClick={analyze}
              disabled={loading || !symbol.trim()}
              sx={{
                minWidth: 120,
                height: 56,
                fontSize: '0.875rem',
                fontWeight: 600,
                background: '#00d4ff',
                color: '#0a0e27',
                '&:hover': {
                  background: '#0099cc',
                },
                '&:disabled': {
                  background: '#1e293b',
                  color: '#64748b',
                },
              }}
            >
              {loading ? (
                <CircularProgress size={20} sx={{ color: '#0a0e27' }} />
              ) : (
                "Analyze"
              )}
            </Button>
            <Tooltip title="Download Comprehensive Stock Report (PDF/Excel)">
              <Button
                variant="outlined"
                size="large"
                onClick={() => handleDownloadReport(reportFormat)}
                disabled={downloadingReport || !symbol.trim()}
                startIcon={downloadingReport ? <CircularProgress size={16} /> : (reportFormat === 'pdf' ? <PictureAsPdf /> : <TableChart />)}
                sx={{
                  height: 56,
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  borderColor: '#1e293b',
                  color: '#e2e8f0',
                  '&:hover': {
                    borderColor: '#00d4ff',
                    color: '#00d4ff',
                    background: 'rgba(0, 212, 255, 0.1)',
                  },
                  '&:disabled': {
                    borderColor: '#1e293b',
                    color: '#64748b',
                  },
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  // Right-click to change format
                  const newFormat = reportFormat === 'pdf' ? 'excel' : 'pdf';
                  setReportFormat(newFormat);
                }}
              >
                {downloadingReport ? "Generating..." : `Download Report (${reportFormat.toUpperCase()})`}
              </Button>
            </Tooltip>
          </Box>
        </Paper>

        {/* Error Display */}
        {error && (
          <Alert 
            severity="error" 
            sx={{ 
              mb: 3,
              backgroundColor: '#1e293b',
              color: '#ef4444',
              border: '1px solid #ef4444',
              '& .MuiAlert-icon': {
                color: '#ef4444',
              },
            }}
          >
            <strong>Error:</strong> {error}
          </Alert>
        )}

        {/* Stock Analysis Results - Only show when both data and analysis are ready */}
        {stockData && analysisResult && !loading && (
          <StockAnalysis stockData={stockData} analysisResult={analysisResult} />
        )}
      </Box>
    </Box>
  );
}
