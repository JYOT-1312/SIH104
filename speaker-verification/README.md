# VoiceShield AI - Speaker Verification Engine (Part B)

This is the production-ready Python backend for real-time Speaker Verification. It utilizes SpeechBrain's **ECAPA-TDNN** (Emphasized Channel Attention, propagation, and aggregation in TDNN) architecture to extract 192-dimensional voice biometric embeddings, and stores them in a **PostgreSQL** database using the **pgvector** extension for hardware-accelerated cosine similarity scoring.

## Architecture

1.  **Voice Enrollment (`/api/enroll`)**: Accepts a reference audio file. The ECAPA-TDNN model processes it (16kHz resampling, Mono, Feature Extraction) to generate a 192-D biometric vector. This vector is persistently stored in PostgreSQL alongside the speaker's name.
2.  **Voice Verification (`/api/verify`)**: Accepts a claimed `speaker_id` (UUID) and a new live audio file. Extracts the vector of the new audio and leverages PostgreSQL's native vector distance operator (`<=>`) to compute the mathematical Cosine Similarity in a fraction of a millisecond.

## Requirements

*   Docker and Docker Compose (Easiest way to spin up Postgres + pgvector alongside the API)

## Setup & Installation

The fastest way to run this production setup is via Docker Compose, which will automatically provision the PostgreSQL database with `pgvector` pre-installed, and boot the FastAPI neural inference engine.

```bash
cd speaker-verification
docker-compose up --build -d
```

*   The API will boot up on `http://localhost:8001`
*   The Database will boot up on `localhost:5432`

## Testing the API

### 1. Enroll a User

Enroll a human voice to generate their foundational Voice DNA.

```bash
curl -X POST "http://localhost:8001/api/enroll" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "speaker_name=Sunil Sharma" \
  -F "file=@sunil_authentic_reference.wav"
```

**Response:**
```json
{
  "speaker_id": "c1f7a0b3-4f9e-4a7c-8e4d-1e5b8d9c2a3b",
  "speaker_name": "Sunil Sharma",
  "message": "Speaker successfully enrolled."
}
```

### 2. Verify a User

Provide the exact `speaker_id` returned from the enrollment step, and pass in a new audio recording to test if it matches their biometric voice print.

```bash
curl -X POST "http://localhost:8001/api/verify" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "speaker_id=c1f7a0b3-4f9e-4a7c-8e4d-1e5b8d9c2a3b" \
  -F "file=@incoming_call_clip.wav"
```

**Expected Response (Impersonation):**
```json
{
  "speaker_match": 24,
  "status": "Possible Impersonation",
  "distance": 0.8142
}
```

**Expected Response (Authentic):**
```json
{
  "speaker_match": 88,
  "status": "Speaker Authenticated",
  "distance": 0.2104
}
```

## Note on Model Caching
SpeechBrain will automatically download the required `spkrec-ecapa-voxceleb` model checkpoints from HuggingFace upon the first boot. They are cached within the container in the `pretrained_models/` directory.
