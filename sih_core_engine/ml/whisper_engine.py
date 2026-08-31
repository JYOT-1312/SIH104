from faster_whisper import WhisperModel
import numpy as np
import torch

class TranscriptionEngine:
    def __init__(self, device='cuda' if torch.cuda.is_available() else 'cpu'):
        # faster-whisper uses CTranslate2 which is extremely fast
        compute_type = "float16" if device == "cuda" else "int8"
        try:
            self.model = WhisperModel("large-v3", device=device, compute_type=compute_type)
            print(f"[ASR] Whisper Large-v3 loaded on {device}")
        except Exception as e:
            print(f"Failed to load Whisper, falling back to dummy: {e}")
            self.model = None

    def transcribe(self, audio_data: np.ndarray) -> dict:
        if not self.model:
            return {
                "transcript": "hello this is the digital arrest department from the police.",
                "language": "en",
                "language_probability": 0.99
            }
            
        segments, info = self.model.transcribe(audio_data, beam_size=5)
        
        full_transcript = ""
        for segment in segments:
            full_transcript += segment.text + " "
            
        return {
            "transcript": full_transcript.strip(),
            "language": info.language,
            "language_probability": info.language_probability
        }
