import asyncio
import json
import numpy as np
import uuid
import time
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import redis.asyncio as redis
import os

router = APIRouter()

# Initialize Redis for Distributed Session Management & Buffering
REDIS_URL = os.environ.get("REDIS_URL", "redis://localhost:6379/0")
redis_client = redis.from_url(REDIS_URL, decode_responses=True)

class RealtimeSessionManager:
    """
    Handles WebSocket connections and Redis state synchronization for real-time live interception.
    Enables horizontal scaling (if load balanced, pub/sub can be added here).
    """
    def __init__(self):
        self.active_connections = {}

    async def connect(self, websocket: WebSocket, target_user_id: str) -> str:
        await websocket.accept()
        session_id = str(uuid.uuid4())
        self.active_connections[session_id] = websocket
        
        # Initialize session state in Redis
        await redis_client.hset(f"session:{session_id}", mapping={
            "status": "active",
            "target_user_id": target_user_id,
            "start_time": time.time(),
            "highest_risk": 0
        })
        
        # Expire session keys after 24 hours to prevent memory leaks
        await redis_client.expire(f"session:{session_id}", 86400)
        
        print(f"[WS] Session {session_id} connected for user {target_user_id}")
        return session_id

    def disconnect(self, session_id: str):
        if session_id in self.active_connections:
            del self.active_connections[session_id]
            print(f"[WS] Session {session_id} disconnected")
        
        # Fire-and-forget Redis cleanup (mark as ended)
        asyncio.create_task(redis_client.hset(f"session:{session_id}", "status", "ended"))

    async def broadcast_payload(self, session_id: str, payload: dict):
        if session_id in self.active_connections:
            ws = self.active_connections[session_id]
            await ws.send_json(payload)

manager = RealtimeSessionManager()

@router.websocket("/ws/live/{target_user_id}")
async def live_interception_stream(websocket: WebSocket, target_user_id: str):
    """
    Real-Time WebSocket Endpoint for Call Interception.
    Receives continuous Float32 PCM audio arrays.
    """
    session_id = await manager.connect(websocket, target_user_id)
    audio_buffer = []
    
    # Extract ML Engines & DB from FastAPI app state
    vcd = websocket.app.state.vcd_engine
    sv = websocket.app.state.sv_engine
    asr = websocket.app.state.asr_engine
    risk = websocket.app.state.risk_engine
    db_pool = websocket.app.state.db_pool

    # Pre-fetch reference ECAPA-TDNN embedding for Speaker Verification
    ref_emb = None
    if db_pool:
        async with db_pool.acquire() as conn:
            record = await conn.fetchrow(
                "SELECT embedding FROM voiceprints WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1", 
                target_user_id
            )
            if record:
                ref_emb = np.array(record['embedding'])
    
    # Fallback to random/zero embedding if not enrolled (prevents crash during demo)
    if ref_emb is None:
        ref_emb = np.zeros(192)

    try:
        while True:
            # 1. Ingest Data (Browser -> WebRTC -> WS -> Server)
            data = await websocket.receive_bytes()
            chunk = np.frombuffer(data, dtype=np.float32)
            audio_buffer.extend(chunk.tolist())
            
            # 2. Slice 2-Second Sliding Window (32,000 samples @ 16kHz)
            if len(audio_buffer) >= 32000:
                process_data = np.array(audio_buffer[:32000])
                audio_buffer = audio_buffer[32000:] # Retain remainder
                
                # 3. Offload CPU-Bound ML Inference to Async ThreadPool
                # Ensures WebSocket Receiver is NEVER blocked (Requirement: < 2s latency)
                vcd_task = asyncio.to_thread(vcd.analyze, process_data)
                sv_task = asyncio.to_thread(sv.match_speaker, process_data, ref_emb)
                asr_task = asyncio.to_thread(asr.transcribe, process_data)
                
                # Execute concurrently (Ensemble)
                vcd_res, sv_res, asr_res = await asyncio.gather(vcd_task, sv_task, asr_task)
                
                # 4. Compute Weighted Risk Score (Main Thread - very fast)
                risk_res = risk.calculate_risk(vcd_res, sv_res, asr_res)
                
                # Update highest risk score in Redis (for dashboard analytics)
                await redis_client.hset(f"session:{session_id}", "highest_risk", max(risk_res["risk_score"], 0))
                
                telemetry_payload = {
                    "event": "telemetry_update",
                    "session_id": session_id,
                    "timestamp": time.time(),
                    "metrics": {
                        "vcd": vcd_res,
                        "sv": sv_res,
                        "asr": asr_res,
                        "risk": risk_res
                    }
                }
                
                # 5. Push telemetry to Redis Buffer for auditing/history
                await redis_client.rpush(f"session:{session_id}:logs", json.dumps(telemetry_payload))
                
                # 6. Stream Live JSON Telemetry directly back to the React UI
                await manager.broadcast_payload(session_id, telemetry_payload)
                
    except WebSocketDisconnect:
        manager.disconnect(session_id)
    except Exception as e:
        print(f"[WS] Error processing stream: {e}")
        manager.disconnect(session_id)
