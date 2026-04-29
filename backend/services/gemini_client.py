import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()

def get_gemini_client():
    try:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            return None
        genai.configure(api_key=api_key)
        # Use gemini-2.5-flash for faster free tier performance
        return genai.GenerativeModel('gemini-2.5-flash')
    except Exception as e:
        return None

def generate_text(prompt):
    model = get_gemini_client()
    if not model:
        return None
    try:
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        print(f"Gemini API error: {e}")
        return None
