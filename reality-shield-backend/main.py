import os
import requests
from fastapi import FastAPI
from pydantic import BaseModel
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Initialize the FastAPI app
app = FastAPI()

# --- Pydantic Model for Request Body ---
# This ensures the incoming data has a 'text' field
class AnalyzeRequest(BaseModel):
    text: str

# --- Hugging Face API Configuration ---
# We use a "zero-shot-classification" model which is very flexible.
# It can classify text without being pre-trained on specific labels.
API_URL = "https://router.huggingface.co/hf-inference/models/facebook/bart-large-mnli"
HF_API_KEY = os.getenv("HF_API_KEY")
headers = {"Authorization": f"Bearer {HF_API_KEY}"}

# --- API Endpoint ---
@app.post("/analyze-text")
async def analyze_text(request: AnalyzeRequest):
    """
    Receives text and returns a trust score based on AI analysis.
    """
    payload = {
        "inputs": request.text,
        "parameters": {
            "candidate_labels": ["trustworthy", "not trustworthy"]
        },
    }
    
    # Make the API call to Hugging Face
    response = requests.post(API_URL, headers=headers, json=payload)
    result = response.json()

    # The result looks like: {'sequence': '...', 'labels': ['trustworthy', 'not trustworthy'], 'scores': [0.95, 0.05]}
    # We return this directly to the frontend.
    return result

# --- Root Endpoint for testing ---
@app.get("/")
def read_root():
    return {"message": "Reality Shield API is running."}