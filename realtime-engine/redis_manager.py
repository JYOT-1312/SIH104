import os
import redis.asyncio as redis
import numpy as np

class RedisBufferManager:
    def __init__(self):
        redis_url = os.getenv("REDIS_URL", "redis://localhost:6379/0")
        self.client = redis.from_url(redis_url)

    async def append_audio_chunk(self, session_id: str, chunk_bytes: bytes):
        """
        Appends raw PCM 16-bit 16kHz audio bytes to a Redis list for a specific session.
        """
        key = f"audio_buffer:{session_id}"
        await self.client.rpush(key, chunk_bytes)
        
        # Keep only the last 30 seconds of audio in the buffer to prevent memory bloat
        # Assuming 1 chunk = roughly 250ms -> 4 chunks/sec -> 120 chunks for 30s
        await self.client.ltrim(key, -120, -1)
        
        # Reset TTL to 5 minutes so inactive sessions clean up automatically
        await self.client.expire(key, 300)

    async def get_audio_window(self, session_id: str, num_chunks: int = 12) -> np.ndarray:
        """
        Retrieves the last 'num_chunks' of audio (e.g., last 3 seconds if chunks are 250ms).
        Returns a Float32 numpy array ready for model inference.
        """
        key = f"audio_buffer:{session_id}"
        
        # Fetch the most recent N chunks
        chunks = await self.client.lrange(key, -num_chunks, -1)
        
        if not chunks:
            return np.array([], dtype=np.float32)
            
        # Combine bytes
        combined_bytes = b"".join(chunks)
        
        # Convert INT16 PCM to FLOAT32 normalized between -1.0 and 1.0
        audio_array = np.frombuffer(combined_bytes, dtype=np.int16).astype(np.float32) / 32768.0
        
        return audio_array

    async def clear_session(self, session_id: str):
        key = f"audio_buffer:{session_id}"
        await self.client.delete(key)
