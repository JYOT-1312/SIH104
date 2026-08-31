import io
import torch
import torchaudio
from speechbrain.inference.speaker import EncoderClassifier

class SpeakerVerificationService:
    def __init__(self):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        # Load the pre-trained ECAPA-TDNN model from SpeechBrain (VoxCeleb dataset)
        self.classifier = EncoderClassifier.from_hparams(
            source="speechbrain/spkrec-ecapa-voxceleb",
            savedir="pretrained_models/spkrec-ecapa-voxceleb",
            run_opts={"device": self.device}
        )

    @torch.no_grad()
    def extract_embedding(self, audio_bytes: bytes) -> list[float]:
        """
        Reads an audio byte stream, preprocesses it to 16kHz mono, 
        and extracts the 192-dimensional ECAPA-TDNN embedding vector.
        """
        # Load audio using torchaudio
        signal, fs = torchaudio.load(io.BytesIO(audio_bytes))
        
        # Resample to 16kHz if necessary (ECAPA-TDNN expects 16kHz)
        if fs != 16000:
            resampler = torchaudio.transforms.Resample(fs, 16000)
            signal = resampler(signal)
            
        # Convert to mono by averaging channels if necessary
        if signal.shape[0] > 1:
            signal = torch.mean(signal, dim=0, keepdim=True)
            
        # Extract embeddings (Shape: Batch x 1 x Channels)
        embeddings = self.classifier.encode_batch(signal)
        
        # Squeeze down to a 1D tensor and convert to native Python float list for pgvector
        flat_embedding = embeddings.squeeze().tolist()
        return flat_embedding
