import google.generativeai as genai
from app.core.config import settings

def generate_threat_explanation(scan_data: dict) -> str:
    if not settings.GEMINI_API_KEY:
        return "Gemini API key not configured. Threat explanation unavailable."
        
    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        system_prompt = """You are PhishGuard AI, a cybersecurity expert specializing in phishing detection. Analyze the provided scan data and explain in 3-4 sentences: (1) what makes this URL suspicious or safe, (2) what techniques the attacker might be using, (3) what the user should do. Be specific, mention the actual domain/data. Use plain English that a non-technical person can understand."""
        
        prompt = f"{system_prompt}\n\nScan Data:\n{str(scan_data)}"
        
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        return f"Error generating explanation: {str(e)}"
