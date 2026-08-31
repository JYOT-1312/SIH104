# VoiceShield AI - SIH 2026 Core Engine Roadmap (PS 26104)

This directory (`/sih_core_engine`) contains the **real** Python implementation of the VoiceShield AI backend designed to run on GPU instances, utilizing state-of-the-art AI models exactly as required by the SIH 2026 problem statement.

## 1. Core Architecture

The backend is built with **FastAPI** for low-latency asynchronous processing, integrated with **WebSockets** for real-time streaming, **Redis** for state buffering, and **PostgreSQL with pgvector** for high-speed voiceprint vector similarity matching.

### Implemented Modules:
*   **AASIST / RawNet2 Ensembles (`ml/aasist_wrapper.py`)**: End-to-end tensor processing for deepfake/synthetic voice detection.
*   **SpeechBrain ECAPA-TDNN (`ml/ecapa_tdnn.py`)**: Extracts 192-dimensional x-vectors (voiceprints) and uses Cosine Similarity against pgvector stored enrollments.
*   **Faster-Whisper Large-v3 (`ml/whisper_engine.py`)**: Performs real-time multilingual transcription and intent tagging using CTranslate2 optimization.
*   **Heuristic Risk Engine (`ml/risk_engine.py`)**: Combines the models via mathematical weighted formulas (40% VCD, 25% SV, 20% Intent, 15% Metadata) to output `Safe`, `Medium`, `High`, or `Critical` alert payloads.

## 2. Docker Deployment (GPU Support)

To deploy this locally or on a cloud VM (AWS EC2 g4dn, GCP T4):

```bash
cd sih_core_engine
docker-compose up --build -d
```
*Note: Ensure NVIDIA Container Toolkit is installed for GPU passthrough.*

## 3. SIH Demo Scenario

**The "Fake CEO / Digital Arrest" Extortion Call**
1.  **Incoming Call**: Browser records WebRTC audio, streams to `ws://localhost:8000/ws/live`.
2.  **Audio Buffering**: Backend buffers 2-second chunks.
3.  **Real-Time Processing**:
    *   `AASIST` detects audio artifacts indicating AI generation -> returns `ai_probability: 0.85`.
    *   `ECAPA-TDNN` compares caller's embedding to enrolled CEO voiceprint -> returns `speaker_match: 12%`.
    *   `Whisper` transcribes: "This is the police, your account is blocked, transfer money..."
4.  **Risk Engine**: Multiplies weights. VCD (34) + SV (22) + Intent (20) = Risk Score 76.
5.  **Alert Dispatch**: WebSocket pushes `{"risk_level": "Critical", "alert": "Possible Voice Clone + Speaker Mismatch + Fraud Intent"}` back to the React UI instantly.

## 4. API Endpoints

*   `POST /api/enroll`: Accepts `audio/wav`, extracts ECAPA-TDNN embedding, stores in Postgres.
*   `POST /api/verify`: Accepts `audio/wav`, calculates cosine similarity against stored vectors.
*   `POST /api/upload-audio`: Forensic analysis of full audio files.
*   `WS /ws/live`: Continuous binary stream connection for real-time interception.
