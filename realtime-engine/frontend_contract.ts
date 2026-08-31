/**
 * VoiceShield AI - Frontend WebSocket Contract
 * 
 * This file outlines how the React frontend (or any client) should connect
 * to the FastAPI Real-Time Engine, stream binary audio, and handle incoming JSON alerts.
 */

// 1. Establish the WebSocket Connection
const sessionId = crypto.randomUUID();
const ws = new WebSocket(`ws://localhost:8002/ws/stream/${sessionId}`);

ws.onopen = () => {
    console.log('Connected to VoiceShield Real-Time Engine');
    startAudioStreaming();
};

// 2. Handle Incoming Real-Time Alerts
ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    
    if (data.event === 'live_analysis') {
        const { risk_assessment, transcript } = data;
        
        console.log("Live Transcript:", transcript);
        console.log("Risk Level:", risk_assessment.risk_level);
        console.log("VTS Score:", risk_assessment.vts);
        console.log("Action Required:", risk_assessment.action);
        
        // Update React State here...
        // if (risk_assessment.risk_level === 'CRITICAL') { triggerRedAlert(); }
    }
};

// 3. Audio Capture & Streaming using Web Audio API
async function startAudioStreaming() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const audioContext = new AudioContext({ sampleRate: 16000 }); // Enforce 16kHz
        const source = audioContext.createMediaStreamSource(stream);
        
        // Use a ScriptProcessorNode or AudioWorklet to capture raw chunks
        const processor = audioContext.createScriptProcessor(4096, 1, 1); // 4096 frames = ~256ms at 16kHz
        
        source.connect(processor);
        processor.connect(audioContext.destination); // Required for Chrome to fire the event
        
        processor.onaudioprocess = (e) => {
            if (ws.readyState === WebSocket.OPEN) {
                // Get Float32 audio data from microphone
                const float32Array = e.inputBuffer.getChannelData(0);
                
                // Convert Float32 (-1.0 to 1.0) to PCM Int16 (-32768 to 32767)
                const int16Array = new Int16Array(float32Array.length);
                for (let i = 0; i < float32Array.length; i++) {
                    int16Array[i] = Math.max(-32768, Math.min(32767, float32Array[i] * 32768));
                }
                
                // Send raw binary buffer over WebSocket
                ws.send(int16Array.buffer);
            }
        };
    } catch (err) {
        console.error("Microphone access denied or error:", err);
    }
}
