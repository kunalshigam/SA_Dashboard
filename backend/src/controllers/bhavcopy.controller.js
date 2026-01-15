import axios from "axios";

// Helper function to get date in DDMMMYYYY format (e.g., 15JAN2025)
function getDateForURL(date = null) {
  const targetDate = date || new Date();
  const day = String(targetDate.getDate()).padStart(2, '0');
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const month = months[targetDate.getMonth()];
  const year = targetDate.getFullYear();
  return `${day}${month}${year}`;
}

// Helper function to get previous trading day (skip weekends)
function getPreviousTradingDay(date, maxDaysBack = 5) {
  const prevDate = new Date(date);
  let daysBack = 0;
  while (daysBack < maxDaysBack) {
    prevDate.setDate(prevDate.getDate() - 1);
    const dayOfWeek = prevDate.getDay();
    // Skip weekends (0 = Sunday, 6 = Saturday)
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      return prevDate;
    }
    daysBack++;
  }
  return prevDate;
}

// Helper function to extract cookies from response headers
function extractCookies(response) {
  const cookies = [];
  const setCookieHeaders = response.headers['set-cookie'] || [];
  setCookieHeaders.forEach(cookie => {
    // Extract cookie name and value (before first semicolon)
    const cookiePart = cookie.split(';')[0];
    cookies.push(cookiePart);
  });
  return cookies.join('; ');
}

// Create an axios instance that will maintain cookies
const nseAxios = axios.create({
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept-Language': 'en-US,en;q=0.9',
  },
  timeout: 30000,
  maxRedirects: 5,
  withCredentials: false, // We'll handle cookies manually
});

// Cookie store to maintain session
let cookieStore = '';

// Helper function to establish NSE session and get cookies
async function getNSESessionCookies() {
  try {
    // First, visit NSE homepage to establish session
    const sessionResponse = await nseAxios.get('https://www.nseindia.com/', {
      headers: {
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
      },
    });

    // Extract and store cookies from response
    const cookies1 = extractCookies(sessionResponse);
    cookieStore = cookies1;
    console.log('NSE homepage cookies:', cookies1 ? 'Received' : 'None');
    
    // Also try visiting the market data page to get additional cookies
    try {
      const marketDataResponse = await nseAxios.get('https://www.nseindia.com/market-data/day-end', {
        headers: {
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Referer': 'https://www.nseindia.com/',
          'Cookie': cookieStore, // Use cookies from previous request
        },
      });
      const cookies2 = extractCookies(marketDataResponse);
      if (cookies2) {
        // Merge cookies
        cookieStore = cookieStore ? `${cookieStore}; ${cookies2}` : cookies2;
        console.log('Market data page cookies:', 'Received');
      }
    } catch (e) {
      console.log('Could not visit market data page, using homepage cookies only');
    }
    
    return cookieStore;
  } catch (error) {
    console.error('Failed to establish NSE session:', error.message);
    return cookieStore || '';
  }
}

// Helper function to generate NSE bhavcopy URLs for a given date
function generateBhavcopyUrls(dateObj) {
  const dateStr = getDateForURL(dateObj);
  const year = dateObj.getFullYear();
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const month = months[dateObj.getMonth()];
  
  return {
    // Primary: Standard NSE archive URL
    archiveUrl: `https://archives.nseindia.com/content/historical/EQUITIES/${year}/${month}/cm${dateStr}bhav.csv.zip`,
    // Alternative: Direct CSV (if available)
    csvUrl: `https://archives.nseindia.com/content/historical/EQUITIES/${year}/${month}/cm${dateStr}bhav.csv`,
    // Official NSE page
    officialPage: 'https://www.nseindia.com/market-data/day-end',
    // Market data page
    marketDataPage: 'https://www.nseindia.com/market-data/equity-market-information',
  };
}

export const downloadBhavcopy = async (req, res) => {
  const { date } = req.query;
  
  // Use provided date or today's date
  let targetDateObj = date ? new Date(date) : new Date();
  let targetDate = getDateForURL(targetDateObj);
  
  // NSE bhavcopy URL format
  const year = targetDateObj.getFullYear();
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const month = months[targetDateObj.getMonth()];
  
  try {
    // First, establish NSE session to get cookies
    const cookies = await getNSESessionCookies();
    
    // Try downloading for today and previous trading days if needed
    const datesToTry = [targetDateObj];
    for (let i = 0; i < 3; i++) {
      const prevDay = getPreviousTradingDay(datesToTry[datesToTry.length - 1]);
      datesToTry.push(prevDay);
    }

    for (let attempt = 0; attempt < datesToTry.length; attempt++) {
      const tryDate = datesToTry[attempt];
      const tryDateStr = getDateForURL(tryDate);
      const tryYear = tryDate.getFullYear();
      const tryMonth = months[tryDate.getMonth()];
      
      // Generate URLs for this date
      const urls = generateBhavcopyUrls(tryDate);
      const bhavcopyUrls = [urls.archiveUrl, urls.csvUrl];
      
      // Try each URL format
      let bhavcopyUrl = bhavcopyUrls[0];
      let response = null;
      let lastError = null;
      
      for (const url of bhavcopyUrls) {
        bhavcopyUrl = url;

        try {
          console.log(`Trying URL format: ${bhavcopyUrl}`);
          
          // Prepare headers with cookies
          const headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': url.includes('.zip') ? 'application/zip, application/octet-stream, */*' : 'text/csv, application/csv, */*',
            'Referer': 'https://www.nseindia.com/',
            'Origin': 'https://www.nseindia.com',
            'Accept-Language': 'en-US,en;q=0.9',
            'Connection': 'keep-alive',
            'Sec-Fetch-Dest': 'document',
            'Sec-Fetch-Mode': 'navigate',
            'Sec-Fetch-Site': 'same-origin',
          };
          
          // Add cookies if we got them
          if (cookies) {
            headers['Cookie'] = cookies;
          }
          
          response = await nseAxios.get(bhavcopyUrl, {
            responseType: 'arraybuffer',
            headers: headers,
            validateStatus: function (status) {
              return status < 500; // Don't throw for 4xx errors
            }
          });
          
          // If we got a response, break out of URL loop
          if (response && response.status === 200) {
            break;
          }
        } catch (urlError) {
          console.log(`URL ${bhavcopyUrl} failed:`, urlError.message);
          lastError = urlError;
          continue; // Try next URL
        }
      }
      
      // If no URL worked, throw error
      if (!response || response.status !== 200) {
        throw lastError || new Error('All URL formats failed');
      }
      
      try {
        console.log(`Successfully downloaded from: ${bhavcopyUrl} (attempt ${attempt + 1}/${datesToTry.length})`);

      // Validate that we got a ZIP file
      const data = Buffer.from(response.data);
      const contentType = response.headers['content-type'] || '';
      
      // Check ZIP file signature (PK header - first 2 bytes should be 0x50 0x4B)
      // Valid ZIP signatures: PK\x03\x04, PK\x05\x06, PK\x07\x08
      const isZipFile = data.length > 4 && 
        data[0] === 0x50 && data[1] === 0x4B && 
        (data[2] === 0x03 || data[2] === 0x05 || data[2] === 0x07);
      
      // Check if it's HTML (error page)
      const dataPreview = data.toString('utf-8', 0, 500).toLowerCase();
      const isHtml = dataPreview.includes('<!doctype') || 
                     dataPreview.includes('<html') || 
                     dataPreview.includes('error') || 
                     dataPreview.includes('not found') ||
                     dataPreview.includes('access denied') ||
                     dataPreview.includes('403') ||
                     dataPreview.includes('404');
      
      console.log('File validation:', {
        size: data.length,
        contentType,
        status: response.status,
        isZipFile,
        isHtml,
        firstBytes: Array.from(data.slice(0, 4)).map(b => '0x' + b.toString(16).padStart(2, '0')).join(' '),
        preview: dataPreview.substring(0, 150)
      });

      // Check if it's CSV (not ZIP) - that's also valid
      const isCsv = dataPreview.startsWith('symbol,series') || 
                   dataPreview.includes('SYMBOL,SERIES') ||
                   contentType.includes('csv') ||
                   bhavcopyUrl.endsWith('.csv');

      if ((!isZipFile && !isCsv) || isHtml || response.status !== 200) {
        console.error('Invalid file received - not a valid ZIP or CSV file');
        throw new Error(
          response.status === 404 
            ? 'Bhavcopy file not found for today. It may not be available yet or the date format is incorrect.'
            : response.status === 403
            ? 'Access denied. NSE may require session cookies. Please download manually.'
            : 'NSE returned invalid file. The file may not exist for today or requires manual download.'
        );
      }

        // Set headers for file download
        const isZip = isZipFile && !isCsv;
        res.setHeader('Content-Type', isZip ? 'application/zip' : 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="bhavcopy_${tryDateStr}.${isZip ? 'zip' : 'csv'}"`);
        res.setHeader('Content-Length', data.length);
        
        // Send the file
        res.send(data);
        return; // Success! Exit the function
      } catch (downloadErr) {
        console.log(`Failed for date ${tryDateStr}:`, downloadErr.message);
        // Continue to next date
        if (attempt === datesToTry.length - 1) {
          // Last attempt failed
          throw downloadErr;
        }
      }
    }
    
    // If we get here, all attempts failed
    throw new Error('Failed to download bhavcopy for any of the attempted dates');
    
  } catch (err) {
    console.error("Bhavcopy download error:", err);
    
    // Generate URLs for the requested date
    const urls = generateBhavcopyUrls(targetDateObj);
    
    // If automatic download fails, return JSON with manual download links
    res.status(200).json({
      success: false,
      error: "Bhavcopy not available for automatic download",
      message: err.message || "NSE archives may require manual access. Use the links below to download manually.",
      directLinks: {
        archiveUrl: urls.archiveUrl,
        csvUrl: urls.csvUrl,
        officialPage: urls.officialPage,
        marketDataPage: urls.marketDataPage,
      },
      instructions: "NSE requires cookies/session. Visit the official page first, then use the direct archive link.",
      manualDownloadUrl: urls.officialPage,
    });
  }
};

// New endpoint to get bhavcopy download links
export const getBhavcopyLinks = async (req, res) => {
  try {
    const { date } = req.query;
    const targetDateObj = date ? new Date(date) : new Date();
    
    // Generate URLs for today and previous trading days
    const datesToTry = [targetDateObj];
    for (let i = 0; i < 3; i++) {
      const prevDay = getPreviousTradingDay(datesToTry[datesToTry.length - 1]);
      datesToTry.push(prevDay);
    }
    
    const links = datesToTry.map(date => ({
      date: date.toISOString().split('T')[0],
      dateFormatted: getDateForURL(date),
      ...generateBhavcopyUrls(date),
    }));
    
    res.json({
      success: true,
      currentDate: targetDateObj.toISOString().split('T')[0],
      links: links,
      note: "NSE requires cookies/session. Visit the official page first, then use the direct archive link.",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};
