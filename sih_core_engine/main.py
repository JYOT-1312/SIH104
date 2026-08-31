from fastapi import FastAPI, UploadFile, File, WebSocket, WebSocketDisconnect, Depends, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import json
import numpy as np
import uuid
import asyncpg
import redis.asyncio as redis
import os
import io
import soundfile as sf

from ml.vcd_engine import VoiceCloneDetectionPipeline
from ml.ecapa_tdnn import SpeakerVerificationEngine
from ml.whisper_engine import TranscriptionEngine
from ml.risk_engine import RiskEngine
from db.database import init_db_pool
from api.websocket_handler import router as websocket_router

app = FastAPI(title="VoiceShield AI - SIH 2026 Core Engine")

app.include_router(websocket_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize ML engines lazily or on startup
vcd_engine = None
sv_engine = None
asr_engine = None
risk_engine = None
redis_client = None
db_pool = None

@app.on_event("startup")
async def startup_event():
    global vcd_engine, sv_engine, asr_engine, risk_engine, redis_client, db_pool
    print("Loading ML models...")
    vcd_engine = VoiceCloneDetectionPipeline()
    sv_engine = SpeakerVerificationEngine()
    asr_engine = TranscriptionEngine()
    risk_engine = RiskEngine()
    
    redis_url = os.environ.get("REDIS_URL", "redis://localhost:6379/0")
    # redis_client = redis.from_url(redis_url) # In real deployment, initialize redis
    
    # Attach engines and pools to app state for access in external routers
    app.state.vcd_engine = vcd_engine
    app.state.sv_engine = sv_engine
    app.state.asr_engine = asr_engine
    app.state.risk_engine = risk_engine
    
    try:
        db_pool = await init_db_pool()
        app.state.db_pool = db_pool
    except Exception as e:
        print(f"Warning: Database connection failed. Run docker-compose up to start PostgreSQL. Error: {e}")
        app.state.db_pool = None
        
    print("Core Engine Online")

def parse_audio_file(file_bytes: bytes) -> np.ndarray:
    try:
        audio_data, _ = sf.read(io.BytesIO(file_bytes), dtype='float32')
        if len(audio_data.shape) > 1:
            audio_data = audio_data.mean(axis=1)
        return audio_data
    except Exception as e:
        print(f"Audio parse error: {e}")
        return np.zeros(16000)

@app.post("/api/enroll")
async def enroll_speaker(user_id: str, file: UploadFile = File(...)):
    if not hasattr(app.state, 'db_pool'):
        return {"error": "Database not connected. Please start PostgreSQL container."}

    audio_bytes = await file.read()
    audio_data = parse_audio_file(audio_bytes)
    
    # 1. Extract ECAPA-TDNN Embedding (192-d vector)
    embedding = sv_engine.extract_embedding(audio_data)
    duration_sec = len(audio_data) / 16000.0
    
    # 2. Store in PostgreSQL using pgvector
    async with app.state.db_pool.acquire() as conn:
        # For SIH Demo: Ensure the user exists before adding their voiceprint
        # In a real app, users would be created during registration
        await conn.execute("""
            INSERT INTO users (id, full_name, phone_number) 
            VALUES ($1, 'Demo User', '1234567890') 
            ON CONFLICT (id) DO NOTHING
        """, user_id)
        
        await conn.execute("""
            INSERT INTO voiceprints (user_id, embedding, audio_duration_sec) 
            VALUES ($1, $2, $3)
        """, user_id, embedding, duration_sec)
    
    return {
        "status": "success",
        "message": "Voiceprint enrolled successfully",
        "user_id": user_id,
        "embedding_dim": len(embedding)
    }

@app.post("/api/verify")
async def verify_speaker(user_id: str, file: UploadFile = File(...)):
    if not hasattr(app.state, 'db_pool'):
        return {"error": "Database not connected."}

    audio_bytes = await file.read()
    audio_data = parse_audio_file(audio_bytes)
    
    # 1. Fetch reference embedding from DB using pgvector
    async with app.state.db_pool.acquire() as conn:
        record = await conn.fetchrow("""
            SELECT embedding FROM voiceprints 
            WHERE user_id = $1 
            ORDER BY created_at DESC LIMIT 1
        """, user_id)
        
    if not record:
        return {"error": "Speaker not enrolled."}
        
    reference_emb = record['embedding']
    
    # 2. Calculate Cosine Similarity Match Score via ECAPA-TDNN engine
    match_result = sv_engine.match_speaker(audio_data, reference_emb)
    
    return match_result

@app.post("/api/upload-audio")
async def analyze_audio(file: UploadFile = File(...)):
    audio_bytes = await file.read()
    audio_data = parse_audio_file(audio_bytes)
    
    vcd_res = vcd_engine.analyze(audio_data)
    asr_res = asr_engine.transcribe(audio_data)
    
    ref_emb = np.random.randn(192)
    sv_res = sv_engine.match_speaker(audio_data, ref_emb)
    
    risk_res = risk_engine.calculate_risk(vcd_res, sv_res, asr_res)
    
    return {
        "voice_clone_analysis": vcd_res,
        "speaker_verification": sv_res,
        "transcription": asr_res,
        "risk_assessment": risk_res
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
