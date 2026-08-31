# VoiceShield AI - Real-Time Detection Engine (Part C)

This microservice handles the live streaming of audio from the browser, buffers it securely via Redis, and orchestrates the inference of ASR (Whisper), VCD (AASIST), and SV (ECAPA-TDNN) under a strict <2-second latency budget to calculate live risk scores.

## Architecture Pipeline
1. **WebSocket Ingress**: Browser streams raw 16kHz PCM 16-bit audio chunks (~250ms each) to FastAPI.
2. **Redis Buffer**: FastAPI immediately appends the binary chunk to a Redis List. This decouples ingestion from heavy ML inference.
3. **Async ML Loop**: An asynchronous task wakes up every 1.0 seconds, pulls the trailing 3 seconds of audio from Redis, and processes it:
   - **ASR**: `faster-whisper` decodes the speech.
   - **VCD**: `AASISTLight` neural network evaluates synthetic artifacts.
   - **SV**: `ECAPA-TDNN` vector is extracted and compared against the target profile.
4. **Risk Engine**: Applies mathematical weighting `(w1*VCD + w2*SV + w3*EMO + w4*CRA)` to output a 0-100 `Voice Threat Score (VTS)`.
5. **WebSocket Egress**: The JSON telemetry payload is beamed directly back to the React UI for visual alerts.

## Requirements
* Docker and Docker Compose (Easiest way to spin up Redis alongside the API)

## Setup & Run

The fastest way to boot the realtime engine is via Docker Compose:

```bash
cd realtime-engine
docker-compose up --build -d
```

* The WebSocket server will bind to `ws://localhost:8002/ws/stream/{session_id}`
* Redis runs on port `6379`.

## Implementation Files
* `main.py`: Core FastAPI WebSocket routing and orchestrator background loop.
* `ml_pipeline.py`: Neural network initialization and inference pipeline (`faster-whisper`, `AASISTLight`, SpeechBrain).
* `risk_engine.py`: Calculation of the 0-100 Voice Threat Score based on system heuristics.
* `redis_manager.py`: Connects to Redis to manage ring-buffer style audio chunking natively.
* `frontend_contract.ts`: A TypeScript implementation guide for the frontend engineering team to hook up the React `MediaRecorder` or `AudioContext` binary streams to this service.
