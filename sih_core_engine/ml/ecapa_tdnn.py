import torch
import numpy as np
from speechbrain.inference.speaker import EncoderClassifier

class SpeakerVerificationEngine:
    def __init__(self, device='cuda' if torch.cuda.is_available() else 'cpu'):
        self.device = device
        # Load real ECAPA-TDNN from SpeechBrain HuggingFace repository
        self.classifier = EncoderClassifier.from_hparams(
            source="speechbrain/spkrec-ecapa-voxceleb",
            run_opts={"device": self.device}
        )
        print(f"[SV] ECAPA-TDNN loaded on {self.device}")

    def extract_embedding(self, audio_data: np.ndarray) -> np.ndarray:
        """
        Extracts a 192-dimensional x-vector (embedding) from audio.
        """
        tensor = torch.FloatTensor(audio_data).unsqueeze(0).to(self.device)
        with torch.no_grad():
            embeddings = self.classifier.encode_batch(tensor)
        return embeddings.squeeze().cpu().numpy()

    def compute_similarity(self, emb1: np.ndarray, emb2: np.ndarray) -> float:
        """
        Compute Cosine Similarity between two embeddings.
        """
        cosine_sim = np.dot(emb1, emb2) / (np.linalg.norm(emb1) * np.linalg.norm(emb2))
        return float(cosine_sim)

    def match_speaker(self, incoming_audio: np.ndarray, reference_embedding: np.ndarray, threshold: float = 0.25) -> dict:
        incoming_emb = self.extract_embedding(incoming_audio)
        score = self.compute_similarity(incoming_emb, reference_embedding)
        
        # Convert raw cosine similarity (-1 to 1) to a percentage score for UI
        match_percentage = max(0, min(100, int(((score + 0.2) / 1.2) * 100)))
        
        return {
            "speaker_match": match_percentage,
            "raw_cosine_score": round(score, 4),
            "status": "Possible Impersonation" if score < threshold else "Verified Match"
        }
