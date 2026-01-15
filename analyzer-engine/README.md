# Analyzer Engine

Flask-based AI stock analysis engine using Google Gemini.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Set up your Gemini API key:

   **Option 1: Using .env file (Recommended)**
   - Copy `.env.example` to `.env`
   - Replace `your_gemini_api_key_here` with your actual Gemini API key
   - Get your API key from: https://makersuite.google.com/app/apikey

   **Option 2: Set environment variable directly**
   
   **Windows PowerShell:**
   ```powershell
   $env:GEMINI_API_KEY="your_actual_api_key_here"
   ```
   
   **Windows Command Prompt:**
   ```cmd
   set GEMINI_API_KEY=your_actual_api_key_here
   ```
   
   **Linux/Mac:**
   ```bash
   export GEMINI_API_KEY="your_actual_api_key_here"
   ```

3. Run the server:
```bash
python app.py
```

The server will run on `http://localhost:5001`

## API Endpoints

- `POST /analyze` - Analyze stock data and get AI-powered insights
- `GET /health` - Health check endpoint
