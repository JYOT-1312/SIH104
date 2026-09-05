import asyncio
import json
import uvicorn
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
import numpy as np

from redis_manager import RedisBufferManager
from ml_pipeline import RealTimeMLPipeline
from risk_engine import LiveRiskEngine

app = FastAPI(title="VoiceShield AI - Real-Time Detection WebSocket Engine")

redis_manager = RedisBufferManager()
# We instantiate models at boot time so the WebSocket is instantly ready
ml_pipeline = RealTimeMLPipeline()
risk_engine = LiveRiskEngine()

async def processing_loop(websocket: WebSocket, session_id: str, target_embedding: list = None):
    """
    Background task that continuously pulls the latest audio window from Redis,
    runs the ML pipeline, and streams JSON results back to the frontend.
    """
    try:
        while True:
            # Wait 1 second between processing windows (1000ms latency budget)
            await asyncio.sleep(1.0)
            
            # Fetch the last ~3 seconds of audio (if chunk size is 250ms -> 12 chunks)
            audio_window = await redis_manager.get_audio_window(session_id, num_chunks=12)
            
            if len(audio_window) < 16000 * 1.5:
                # Need at least 1.5 seconds of audio for meaningful ML analysis
                continue
                
            # Run ML Models (VCD, SV, ASR)
            # In production, this can be offloaded to an asyncio Executor to prevent blocking the event loop
            ml_results = await asyncio.to_thread(ml_pipeline.process_window, audio_window, target_embedding)
            
            # Run Risk Scoring
            risk_assessment = risk_engine.evaluate(ml_results)
            
            # Send live telemetry to Frontend
            payload = {
                "event": "live_analysis",
                "session_id": session_id,
                "language": ml_results["language"],
                "transcript": ml_results["transcript"],
                "confidence": ml_results["confidence"],
                "risk_assessment": risk_assessment
            }
            await websocket.send_json(payload)
            
    except asyncio.CancelledError:
        pass
    except Exception as e:
        print(f"Processing error in session {session_id}: {e}")

@app.websocket("/ws/stream/{session_id}")
async def websocket_endpoint(websocket: WebSocket, session_id: str):
    """
    WebSocket endpoint for real-time browser audio streaming.
    Accepts raw PCM 16-bit 16kHz binary frames from the client.
    """
    await websocket.accept()
    
    # In a real system, you might receive the target profile ID during connection setup
    # and fetch the 192-D embedding from PostgreSQL here.
    # For standalone testing, we use a randomly initialized target embedding to simulate SV.
    target_embedding = list(np.random.randn(192))
    
    # Start the async processing loop
    processor_task = asyncio.create_task(processing_loop(websocket, session_id, target_embedding))
    
    try:
        while True:
            # Receive raw binary audio chunks from the frontend (Browser MediaRecorder or AudioContext)
            data = await websocket.receive_bytes()
            
            # Append chunk to Redis Buffer
            await redis_manager.append_audio_chunk(session_id, data)
            
    except WebSocketDisconnect:
        print(f"Client disconnected: {session_id}")
    finally:
        processor_task.cancel()
        await redis_manager.clear_session(session_id)

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8002, workers=1)
