import os
import torch
import torch.nn as nn
from faster_whisper import WhisperModel
import torchaudio
import torchaudio.transforms as T
from speechbrain.inference.speaker import EncoderClassifier
import librosa
import numpy as np

# --- 1. Voice Clone Detection Model (AASIST Light Wrapper) ---
class AASISTLight(nn.Module):
    def __init__(self):
        super(AASISTLight, self).__init__()
        # Matches Part A's log-mel architecture
        self.conv1 = nn.Conv1d(in_channels=80, out_channels=64, kernel_size=5, padding=2)
        self.bn1 = nn.BatchNorm1d(64)
        self.selu = nn.SELU()
        self.pool1 = nn.MaxPool1d(2)
        
        self.conv2 = nn.Conv1d(64, 128, kernel_size=3, padding=1)
        self.bn2 = nn.BatchNorm1d(128)
        self.pool2 = nn.MaxPool1d(2)
        
        self.adaptive_pool = nn.AdaptiveAvgPool1d(1)
        self.fc = nn.Linear(128, 1)
        self.sigmoid = nn.Sigmoid()

    def forward(self, x):
        x = self.conv1(x)
        x = self.bn1(x)
        x = self.selu(x)
        x = self.pool1(x)
        x = self.conv2(x)
        x = self.bn2(x)
        x = self.selu(x)
        x = self.pool2(x)
        x = self.adaptive_pool(x).squeeze(2)
        out = self.fc(x)
        return self.sigmoid(out).squeeze(1)

# --- 2. Live ML Pipeline Orchestrator ---
class RealTimeMLPipeline:
    def __init__(self):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        
        print("Loading Whisper ASR...")
        # Use INT8 for real-time CPU speed if CUDA isn't available
        compute_type = "float16" if self.device == "cuda" else "int8"
        self.asr_model = WhisperModel("base", device=self.device, compute_type=compute_type)
        
        print("Loading AASIST (VCD)...")
        self.vcd_model = AASISTLight().to(self.device)
        self.vcd_model.eval()
        
        aasist_path = "models/aasist_weights.pth"
        if os.path.exists(aasist_path):
            try:
                state_dict = torch.load(aasist_path, map_location=self.device)
                self.vcd_model.load_state_dict(state_dict, strict=False)
                print(f"[AASIST] Successfully loaded weights from {aasist_path}")
            except Exception as e:
                print(f"[AASIST] Failed to load weights from {aasist_path}: {e}")
        else:
            print(f"[AASIST] Warning: {aasist_path} not found. Using randomly initialized weights.")
        
        print("Loading ECAPA-TDNN (SV)...")
        self.sv_model = EncoderClassifier.from_hparams(
            source="speechbrain/spkrec-ecapa-voxceleb",
            savedir="models/spkrec-ecapa-voxceleb",
            run_opts={"device": self.device}
        )
        
    def extract_log_mel(self, waveform: np.ndarray, sr: int = 16000) -> torch.Tensor:
        mel_spec = librosa.feature.melspectrogram(y=waveform, sr=sr, n_mels=80, n_fft=512, hop_length=256)
        log_mel = librosa.power_to_db(mel_spec, ref=np.max)
        return torch.tensor(log_mel, dtype=torch.float32).unsqueeze(0).to(self.device)

    @torch.no_grad()
    def process_window(self, waveform: np.ndarray, target_embedding: list = None) -> dict:
        """
        Runs the full 3-step pipeline on a live audio window (e.g. 3 seconds of audio).
        """
        # 1. Automatic Speech Recognition (ASR)
        # We pass the float32 array directly to Whisper
        segments, info = self.asr_model.transcribe(waveform, beam_size=1, vad_filter=True)
        transcript = " ".join([segment.text for segment in segments]).strip()
        
        # Language mapping
        lang_map = {
            "hi": "Hindi", "gu": "Gujarati", "mr": "Marathi", "bn": "Bengali", 
            "ta": "Tamil", "te": "Telugu", "kn": "Kannada", "ml": "Malayalam",
            "pa": "Punjabi", "ur": "Urdu", "en": "English"
        }
        detected_lang = lang_map.get(info.language, info.language.capitalize())
        
        # 2. Voice Clone Detection (AASIST)
        log_mel = self.extract_log_mel(waveform)
        vcd_score = self.vcd_model(log_mel).item()  # 0.0 to 1.0 (1.0 = AI)
        
        # 3. Speaker Verification (ECAPA-TDNN)
        sv_score = 1.0
        if target_embedding:
            # Convert NumPy waveform to Torch tensor for SpeechBrain
            wav_tensor = torch.from_numpy(waveform).unsqueeze(0).to(self.device)
            current_embedding = self.sv_model.encode_batch(wav_tensor).squeeze()
            target_tensor = torch.tensor(target_embedding).to(self.device)
            
            # Compute Cosine Similarity
            cos_sim = torch.nn.functional.cosine_similarity(current_embedding, target_tensor, dim=0).item()
            # Normalize to 0-1 scale for risk engine (0 = match, 1 = complete mismatch)
            sv_score = 1.0 - max(0.0, min(1.0, (cos_sim + 1) / 2))
            
        return {
            "language": detected_lang,
            "transcript": transcript,
            "confidence": round(info.language_probability, 4),
            "vcd_score": vcd_score,      # Synthetic probability
            "sv_distance": sv_score      # Biometric mismatch distance
        }
