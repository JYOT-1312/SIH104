import uvicorn
from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel

from audio_utils import preprocess_audio, extract_features
from models import EnsembleModelService

app = FastAPI(
    title="VoiceShield AI - Voice Clone Detection Engine",
    description="Part A: Real-time Voice Clone Detection API utilizing AASIST & RawNet2 ensembles.",
    version="1.0.0"
)

# Initialize the Ensemble Model Service
# Models are loaded into memory once at startup
model_service = EnsembleModelService()

class AnalysisResponse(BaseModel):
    human_probability: float
    ai_probability: float
    classification: str
    confidence: float

@app.post("/api/analyze/audio", response_model=AnalysisResponse)
async def analyze_audio(file: UploadFile = File(...)):
    if not file.filename.endswith((".wav", ".mp3", ".flac", ".ogg", ".m4a")):
        raise HTTPException(status_code=400, detail="Invalid audio file format. Must be WAV, MP3, FLAC, OGG, or M4A.")
    
    try:
        # Read file bytes
        audio_bytes = await file.read()
        
        # 1. Preprocess Audio (Resample 16kHz, Mono, Noise reduction, VAD)
        waveform, sr = preprocess_audio(audio_bytes)
        
        if len(waveform) < 16000 * 0.5:  # Less than 0.5 seconds
            raise ValueError("Audio file is too short after VAD trimming.")

        # 2. Extract Features (MFCC, LFCC, Log-Mel)
        features = extract_features(waveform, sr)
        
        # 3. Model Inference & Ensemble Scoring
        # Returns probability of being synthetic (AI clone)
        ai_prob = model_service.predict(features)
        
        # 4. Calibration (Mathematical Output formatting)
        human_prob = 1.0 - ai_prob
        
        # Classification thresholds
        if ai_prob > 0.65:
            classification = "Definitive Voice Clone"
        elif ai_prob > 0.45:
            classification = "Possible Voice Clone"
        else:
            classification = "Authentic Human Voice"
            
        confidence = max(human_prob, ai_prob)

        return AnalysisResponse(
            human_probability=round(human_prob, 4),
            ai_probability=round(ai_prob, 4),
            classification=classification,
            confidence=round(confidence, 4)
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Audio processing failed: {str(e)}")

if __name__ == "__main__":
    # Run the production server via Uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False, workers=1)
