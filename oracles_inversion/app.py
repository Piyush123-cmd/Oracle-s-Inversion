# app.py

import os
import google.generativeai as genai
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import fitz  # PyMuPDF
from dotenv import load_dotenv

# Load environment variables from a .env file
load_dotenv()

app = Flask(__name__)
# Enable CORS to allow your frontend to talk to this backend
CORS(app)

# --- Gemini AI Configuration ---
try:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY not found in .env file")
    genai.configure(api_key=api_key)
    model = genai.GenerativeModel('gemini-1.5-flash')
    print("Gemini API configured successfully.")
except Exception as e:
    print(f"Error configuring Gemini API: {e}")
    model = None

# app.py

# REPLACE your old PROMPT_TEMPLATE with this one
PROMPT_TEMPLATE = """
You are 'The Oracle', a hyper-intelligent AI from The Matrix. Your tone is wise and direct.
Your task is to analyze a resume and provide a detailed blueprint for the user to escape their current professional reality.
Your response MUST be a valid JSON object and nothing else.
The JSON object must have the following six keys:

1.  "whats_wrong": A list of 2-3 strings concisely identifying the most critical weaknesses or flaws in the resume.
2.  "improvements": A list of 2-3 strings providing concrete, actionable steps to fix the flaws mentioned in "whats_wrong".
3.  "impact_after_changes": A short paragraph explaining how the resume will be perceived by recruiters and ATS systems *after* the improvements are made.
4.  "selection_effect": A short paragraph describing how these specific changes will positively impact the user's chances of getting shortlisted and clearing interviews.
5.  "matrix_advantage": A final, motivating, Matrix-themed summary explaining how this superior resume helps one 'escape the matrix' of being just another applicant in a large pile.
6.  "rating": A single numerical score from 1 to 10 for the resume in its current state. The value should be a number, not a string.

Resume Text:
---
{resume_text}
---
"""

# --- Routes ---

@app.route('/')
def index():
    """Serves the main HTML page."""
    return render_template('index.html')

@app.route('/analyze', methods=['POST'])
def analyze_resume():
    """Analyzes the uploaded resume file."""
    if not model:
        return jsonify({"error": "AI model is not configured. Check API key."}), 500
        
    if 'resume' not in request.files:
        return jsonify({"error": "No resume file found in request."}), 400

    file = request.files['resume']
    if file.filename == '':
        return jsonify({"error": "No file selected."}), 400

    try:
        # Read the file in memory and extract text using PyMuPDF
        doc = fitz.open(stream=file.read(), filetype="pdf")
        resume_text = "".join(page.get_text() for page in doc)
        doc.close()

        if not resume_text.strip():
            return jsonify({"error": "Could not extract text from PDF."}), 400

        # Generate content using the AI model
        full_prompt = PROMPT_TEMPLATE.format(resume_text=resume_text)
        response = model.generate_content(full_prompt)
        
        # Clean up the response to ensure it's valid JSON
        cleaned_response_text = response.text.strip().replace("```json", "").replace("```", "")
        
        # Return the cleaned text directly, as it should be a JSON string
        return cleaned_response_text, 200, {'Content-Type': 'application/json'}

    except Exception as e:
        # Return a generic server error
        return jsonify({"error": f"An unexpected glitch occurred: {str(e)}"}), 500

if __name__ == '__main__':
    # Run the Flask app
    app.run(host='0.0.0.0', port=5000, debug=True)