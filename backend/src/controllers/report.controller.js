import { gatherStockReportData, generatePDFReport, generateExcelReport } from '../services/report.service.js';

export const downloadStockReport = async (req, res) => {
  try {
    const { symbol, format = 'pdf' } = req.query;
    
    if (!symbol) {
      return res.status(400).json({
        success: false,
        error: 'Stock symbol is required',
      });
    }
    
    console.log(`Generating ${format.toUpperCase()} report for ${symbol}...`);
    
    // Gather all stock data
    const reportData = await gatherStockReportData(symbol);
    
    // Generate report based on format
    let buffer;
    let contentType;
    let filename;
    
    if (format.toLowerCase() === 'excel' || format.toLowerCase() === 'xlsx') {
      buffer = await generateExcelReport(reportData);
      contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      filename = `Stock_Report_${reportData.symbol}_${new Date().toISOString().split('T')[0]}.xlsx`;
    } else {
      // Default to PDF
      buffer = await generatePDFReport(reportData);
      contentType = 'application/pdf';
      filename = `Stock_Report_${reportData.symbol}_${new Date().toISOString().split('T')[0]}.pdf`;
    }
    
    // Set headers and send file
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', buffer.length);
    
    res.send(buffer);
    
  } catch (err) {
    console.error('Report generation error:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to generate report',
      message: err.message,
    });
  }
};
