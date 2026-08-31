import uvicorn
from fastapi import FastAPI, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
import uuid

from database import SessionLocal, SpeakerProfile, init_db
from ml_service import SpeakerVerificationService

app = FastAPI(
    title="VoiceShield AI - Speaker Verification Engine",
    description="Part B: Real-time Speaker Verification API utilizing ECAPA-TDNN and PostgreSQL pgvector.",
    version="1.0.0"
)

# Initialize ML Service globally
ml_service = SpeakerVerificationService()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.on_event("startup")
def on_startup():
    init_db()

class EnrollResponse(BaseModel):
    speaker_id: str
    speaker_name: str
    message: str

class VerifyResponse(BaseModel):
    speaker_match: int
    status: str
    distance: float

@app.post("/api/enroll", response_model=EnrollResponse)
async def enroll_speaker(
    speaker_name: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Enroll a new speaker by extracting their voice print and storing it in PostgreSQL.
    """
    if not file.filename.endswith((".wav", ".mp3", ".flac", ".ogg", ".m4a")):
        raise HTTPException(status_code=400, detail="Invalid audio format.")
        
    audio_bytes = await file.read()
    
    try:
        # 1. Extract 192-d embedding
        embedding = ml_service.extract_embedding(audio_bytes)
        
        # 2. Save to database using pgvector
        new_profile = SpeakerProfile(
            speaker_name=speaker_name,
            embedding=embedding
        )
        db.add(new_profile)
        db.commit()
        db.refresh(new_profile)
        
        return EnrollResponse(
            speaker_id=str(new_profile.id),
            speaker_name=new_profile.speaker_name,
            message="Speaker successfully enrolled."
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Enrollment failed: {str(e)}")


@app.post("/api/verify", response_model=VerifyResponse)
async def verify_speaker(
    speaker_id: uuid.UUID = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Verify a voice sample against an enrolled speaker ID using cosine similarity.
    """
    if not file.filename.endswith((".wav", ".mp3", ".flac", ".ogg", ".m4a")):
        raise HTTPException(status_code=400, detail="Invalid audio format.")
        
    # Fetch the target speaker profile
    target_profile = db.query(SpeakerProfile).filter(SpeakerProfile.id == speaker_id).first()
    if not target_profile:
        raise HTTPException(status_code=404, detail="Speaker profile not found.")
        
    audio_bytes = await file.read()
    
    try:
        # 1. Extract embedding from incoming audio
        query_embedding = ml_service.extract_embedding(audio_bytes)
        
        # 2. Calculate Cosine Distance via pgvector within PostgreSQL
        # cosine_distance operator is <=>
        distance_query = db.query(
            SpeakerProfile.embedding.cosine_distance(query_embedding).label("distance")
        ).filter(SpeakerProfile.id == speaker_id).first()
        
        if not distance_query:
            raise HTTPException(status_code=500, detail="Failed to compute vector distance.")
            
        distance = distance_query.distance
        
        # 3. Convert Distance to Similarity Score (Cosine distance = 1 - Cosine similarity)
        # Cosine similarity ranges from -1 to 1. 
        # For verification, we map typical ranges to a 0-100% confidence match.
        similarity = 1.0 - distance
        
        # Map similarity to a 0-100 scale (Assuming typical thresholds where >0.65 is a very strong match)
        # We will use a linear mapping bounded to 0-100
        match_percentage = max(0, min(100, int((similarity + 0.1) * 100)))
        
        # Verification Threshold logic
        # Typically, a cosine similarity > 0.40 - 0.50 with ECAPA-TDNN indicates the same speaker
        status = "Speaker Authenticated" if similarity >= 0.45 else "Possible Impersonation"
        
        return VerifyResponse(
            speaker_match=match_percentage,
            status=status,
            distance=round(distance, 4)
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Verification failed: {str(e)}")

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=False, workers=1)
