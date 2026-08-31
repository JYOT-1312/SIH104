import io
import librosa
import numpy as np
import soundfile as sf
import torch
import torchaudio
import torchaudio.transforms as T
from scipy.signal import butter, lfilter

# --- Preprocessing Filters ---
def butter_bandpass(lowcut, highcut, fs, order=5):
    nyq = 0.5 * fs
    low = lowcut / nyq
    high = highcut / nyq
    b, a = butter(order, [low, high], btype='band')
    return b, a

def apply_bandpass_filter(data, lowcut=80.0, highcut=7500.0, fs=16000, order=5):
    """Simple noise reduction using a bandpass filter."""
    b, a = butter_bandpass(lowcut, highcut, fs, order=order)
    y = lfilter(b, a, data)
    return y

def preprocess_audio(file_bytes: bytes) -> tuple[np.ndarray, int]:
    """
    1. Resample to 16kHz
    2. Mono conversion
    3. Noise reduction (bandpass)
    4. Voice activity detection (trim silence)
    """
    # Load audio from bytes (automatically handles WAV, MP3, FLAC)
    y, sr = librosa.load(io.BytesIO(file_bytes), sr=16000, mono=True)
    
    # Apply Noise Reduction
    y_filtered = apply_bandpass_filter(y, lowcut=80.0, highcut=7500.0, fs=16000)
    
    # Voice Activity Detection (VAD) - Trim leading/trailing silence below 30dB
    y_trimmed, _ = librosa.effects.trim(y_filtered, top_db=30)
    
    return y_trimmed, 16000

# --- Feature Extraction ---
def extract_features(y: np.ndarray, sr: int = 16000) -> dict:
    """
    Extracts MFCC, LFCC, and Log-Mel Spectrogram features.
    Returns PyTorch tensors ready for model inference.
    """
    # 1. MFCC (Mel-frequency cepstral coefficients)
    mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=40, n_fft=512, hop_length=256)
    
    # 2. Log-Mel Spectrogram
    mel_spec = librosa.feature.melspectrogram(y=y, sr=sr, n_mels=80, n_fft=512, hop_length=256)
    log_mel = librosa.power_to_db(mel_spec, ref=np.max)
    
    # 3. LFCC (Linear-frequency cepstral coefficients)
    # Using torchaudio's LFCC implementation for robust production use
    waveform_tensor = torch.from_numpy(y).unsqueeze(0).float()
    lfcc_transform = T.LFCC(
        sample_rate=sr,
        n_filter=20,
        n_lfcc=40,
        speckwargs={"n_fft": 512, "hop_length": 256, "center": False}
    )
    lfcc = lfcc_transform(waveform_tensor).squeeze(0).numpy()

    # Convert to PyTorch tensors with batch dimension
    return {
        "mfcc": torch.tensor(mfcc, dtype=torch.float32).unsqueeze(0),
        "log_mel": torch.tensor(log_mel, dtype=torch.float32).unsqueeze(0),
        "lfcc": torch.tensor(lfcc, dtype=torch.float32).unsqueeze(0)
    }
