import google.generativeai as genai
import os
from dotenv import load_dotenv

# Load environment variables from .env file
# Try loading from current directory first, then parent directory
load_dotenv()
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '.env'))

api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)
    print("Gemini API key loaded successfully")
else:
    print("WARNING: GEMINI_API_KEY not found in environment variables")

def get_available_models():
    """List all available Gemini models"""
    try:
        models = genai.list_models()
        available = []
        for model in models:
            if 'generateContent' in model.supported_generation_methods:
                available.append(model.name)
        return available
    except Exception as e:
        print(f"Error listing models: {e}")
        return []

def analyze_with_gemini(data, score):
    if not api_key:
        raise ValueError("GEMINI_API_KEY environment variable is not set")
    
    try:
        prompt = f"""
        Analyze this stock data and provide insights:

        Stock Symbol: {data.get('symbol', 'N/A')}
        Current Price: {data.get('price', 'N/A')}
        RSI: {data.get('rsi', 'N/A')}
        SMA50: {data.get('sma50', 'N/A')}
        Buy Pressure: {data.get('orderBook', {}).get('buyPressure', 'N/A')}
        Delivery: {data.get('delivery', 'N/A')}%

        Score: {score}/100

        Provide:
        - Trend analysis
        - Institutional activity assessment
        - Key risks
        - Short-term (1-3 months) & long-term (6-12 months) view
        """
        
        # First, get available models and prioritize them
        available_models = get_available_models()
        if available_models:
            print(f"Available models: {available_models}")
        
        # Prioritize models based on what's available
        # Use the latest and best models first
        preferred_models = [
            "models/gemini-2.5-pro",           # Latest pro model
            "models/gemini-2.5-flash",         # Latest flash model
            "models/gemini-pro-latest",         # Latest pro
            "models/gemini-flash-latest",       # Latest flash
            "models/gemini-2.0-flash",          # Stable 2.0 flash
            "models/gemini-1.5-pro",            # Fallback to 1.5
            "models/gemini-1.5-flash",          # Fallback to 1.5 flash
        ]
        
        # Filter to only use models that are actually available
        models_to_try = [m for m in preferred_models if m in available_models]
        
        # If no preferred models are available, use any available model
        if not models_to_try and available_models:
            # Use the first available model that's not a preview/experimental
            stable_models = [m for m in available_models if 'preview' not in m.lower() and 'exp' not in m.lower()]
            if stable_models:
                models_to_try = stable_models[:3]  # Try first 3 stable models
            else:
                models_to_try = available_models[:3]  # Fallback to any available
        
        last_error = None
        for model_name in models_to_try:
            try:
                model = genai.GenerativeModel(model_name)
                response = model.generate_content(prompt)
                print(f"Successfully used model: {model_name}")
                return response.text
            except Exception as e:
                last_error = e
                print(f"Model {model_name} failed: {str(e)}")
                continue
        
        # If all models failed, show available models in error
        error_msg = f"All Gemini models failed. Last error: {str(last_error)}"
        if available_models:
            error_msg += f"\nAvailable models: {', '.join(available_models)}"
        raise Exception(error_msg)
    except Exception as e:
        raise Exception(f"Gemini API error: {str(e)}")
