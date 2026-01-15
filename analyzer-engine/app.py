from flask import Flask, request, jsonify
from flask_cors import CORS
from scorer import calculate_score
from gemini import analyze_with_gemini

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

@app.route("/analyze", methods=["POST"])
def analyze():
    try:
        if not request.json:
            return jsonify({"error": "No JSON data provided"}), 400

        data = request.json

        # Validate required fields
        required_fields = ["price", "sma50", "rsi", "orderBook", "high52"]
        missing_fields = [field for field in required_fields if field not in data]
        if missing_fields:
            return jsonify({
                "error": f"Missing required fields: {', '.join(missing_fields)}"
            }), 400

        # Calculate score
        score = calculate_score(data)

        # Get AI analysis
        try:
            summary = analyze_with_gemini(data, score)
        except ValueError as ve:
            # API key not set
            print(f"Gemini API key error: {ve}")
            summary = f"Analysis unavailable. Score: {score}/100. Please check your GEMINI_API_KEY environment variable. Error: {str(ve)}"
        except Exception as gemini_error:
            # Other Gemini API errors
            print(f"Gemini API error: {gemini_error}")
            print(f"Error type: {type(gemini_error).__name__}")
            summary = f"Analysis unavailable. Score: {score}/100. Gemini API error: {str(gemini_error)}"

        return jsonify({
            "score": score,
            "summary": summary
        })

    except Exception as e:
        print(f"Error in analyze endpoint: {e}")
        return jsonify({
            "error": "Internal server error",
            "message": str(e)
        }), 500

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "analyzer-engine"})

@app.route("/test-gemini", methods=["GET"])
def test_gemini():
    """Test endpoint to check Gemini API connection and available models"""
    try:
        from gemini import get_available_models
        import google.generativeai as genai
        import os
        from dotenv import load_dotenv
        
        load_dotenv()
        api_key = os.getenv("GEMINI_API_KEY")
        
        if not api_key:
            return jsonify({
                "error": "GEMINI_API_KEY not set",
                "available_models": []
            }), 400
        
        genai.configure(api_key=api_key)
        available_models = get_available_models()
        
        # Try a simple test
        test_result = None
        if available_models:
            try:
                model = genai.GenerativeModel(available_models[0])
                response = model.generate_content("Say hello")
                test_result = "Success"
            except Exception as e:
                test_result = f"Error: {str(e)}"
        
        return jsonify({
            "api_key_set": bool(api_key),
            "available_models": available_models,
            "test_result": test_result
        })
    except Exception as e:
        return jsonify({
            "error": str(e),
            "available_models": []
        }), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)
