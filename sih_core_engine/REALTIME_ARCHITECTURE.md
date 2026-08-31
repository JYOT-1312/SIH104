# Real-Time Detection Architecture & Scaling Strategy

This document outlines the architectural plan implemented in `/api/websocket_handler.py` to satisfy the **sub-2-second latency** requirement of SIH 2026 Problem Statement 26104.

## 1. Flow Execution (Browser to GPU)

1. **Browser Microphone (Client)**: 
   * Captures raw microphone audio via the `MediaDevices` API.
   * Resamples via Web Audio API `AudioContext` to standard `16000Hz` Mono.
   * Converts to `Float32Array` PCM arrays.
   * Pushes chunks over WebSocket (`ws://<backend>/ws/live/{target_user_id}`).

2. **Ingestion & Buffering (FastAPI)**:
   * The `websocket_handler.py` intercepts incoming binary frames.
   * Maintains an in-memory `audio_buffer` per session.
   * Triggers processing *exactly* when the buffer crosses `32,000 samples` (2.0 seconds of audio).

3. **Concurrent ML Inference (Thread Pool)**:
   * Because PyTorch/HuggingFace operations are synchronous CPU/GPU blockers, executing them in the main FastAPI async event loop would freeze the server and drop incoming WebSocket packets.
   * **Solution**: We use `asyncio.to_thread` to push `AASIST`, `ECAPA-TDNN`, and `Whisper` into a thread pool.
   * We execute all three heavy models **concurrently** via `await asyncio.gather(vcd_task, sv_task, asr_task)`. This means total latency is bound by the *slowest* model, rather than the sum of all three. 
   * **Result**: Latency easily remains under 1.5 seconds on modern GPUs (T4/A10G).

4. **Risk Calculation & Output**:
   * Results from the ensemble are fed into `RiskEngine`, determining the threat level (`Safe`, `Medium`, `High`, `Critical`).
   * A JSON payload containing the updated Risk Score, Transcript, and AI probability is streamed back down the socket instantly.

## 2. Session Management & Redis Buffering

To ensure resilience and persistence, session state is managed via Redis:

* **Session Initialization**: On connection, `session:{id}` is written to Redis (`HSET`), storing the target identity and tracking the `highest_risk` encountered during the call.
* **Log Streaming (Audit Trail)**: Every 2-second telemetry payload is serialized and appended to a Redis List (`RPUSH session:{id}:logs`). 
* **Disconnect Tolerance**: If the UI disconnects and reconnects (e.g., poor rural connectivity), the front-end can poll `GET /api/history/{session_id}` to fetch the buffered Redis logs and instantly rebuild the transcript and risk graph without data loss.

## 3. Distributed Scaling Strategy (Production)

If scaling to thousands of concurrent calls (Telecom Operator level integration):

1. **Horizontal Scaling**: Deploy FastAPI pods behind a Layer-7 WebSocket Load Balancer (e.g., NGINX / AWS ALB).
2. **Pub/Sub Backplane**: Upgrade the Redis implementation to use **Redis Pub/Sub**. Instead of responding only to the direct connected socket, the FastAPI worker pushes the telemetry payload to a Redis channel. Any connected dashboard (police dashboard, bank dashboard) subscribed to that channel receives the real-time update, decoupling the ingestion node from the UI node.
3. **Kafka Migration**: For millions of calls, the in-memory array buffer logic is replaced by a Kafka cluster. The API streams raw chunks to Kafka; dedicated GPU worker-nodes consume from Kafka, run the ensemble, and write the risk scores back to PostgreSQL/Redis.
