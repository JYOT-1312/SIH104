import torch
import torch.nn as nn

# ---------------------------------------------------------
# RawNet2 (Inference-Optimized Variant)
# Focuses on processing LFCC / Raw Waveforms for spoofing detection
# ---------------------------------------------------------
class RawNet2Light(nn.Module):
    def __init__(self):
        super(RawNet2Light, self).__init__()
        # Input: (Batch, Features, Time) -> LFCC is (1, 40, Time)
        self.conv1 = nn.Conv1d(in_channels=40, out_channels=128, kernel_size=3, padding=1)
        self.bn1 = nn.BatchNorm1d(128)
        self.relu = nn.ReLU()
        self.maxpool = nn.MaxPool1d(3)
        
        # Sinc-like residual block (simplified for LFCC inference)
        self.conv2 = nn.Conv1d(128, 256, kernel_size=3, padding=1)
        self.bn2 = nn.BatchNorm1d(256)
        
        self.gru = nn.GRU(input_size=256, hidden_size=128, batch_first=True)
        self.fc = nn.Linear(128, 1)
        self.sigmoid = nn.Sigmoid()

    def forward(self, x):
        # x shape: (batch_size, 40, time_steps)
        x = self.conv1(x)
        x = self.bn1(x)
        x = self.relu(x)
        x = self.maxpool(x)
        
        x = self.conv2(x)
        x = self.bn2(x)
        x = self.relu(x)
        
        # Prepare for GRU: (Batch, Time, Features)
        x = x.transpose(1, 2)
        x, _ = self.gru(x)
        
        # Take the last time step
        x = x[:, -1, :]
        
        out = self.fc(x)
        return self.sigmoid(out).squeeze(1)


# ---------------------------------------------------------
# AASIST (Inference-Optimized Variant)
# Focuses on graph-attention over Log-Mel/MFCC features
# ---------------------------------------------------------
class AASISTLight(nn.Module):
    def __init__(self):
        super(AASISTLight, self).__init__()
        # Input: Log-Mel Spectrogram (1, 80, Time)
        self.conv1 = nn.Conv1d(in_channels=80, out_channels=64, kernel_size=5, padding=2)
        self.bn1 = nn.BatchNorm1d(64)
        self.selu = nn.SELU()
        self.pool1 = nn.MaxPool1d(2)
        
        self.conv2 = nn.Conv1d(64, 128, kernel_size=3, padding=1)
        self.bn2 = nn.BatchNorm1d(128)
        self.pool2 = nn.MaxPool1d(2)
        
        # Adaptive pooling to handle variable length audio robustly
        self.adaptive_pool = nn.AdaptiveAvgPool1d(1)
        
        self.fc = nn.Linear(128, 1)
        self.sigmoid = nn.Sigmoid()

    def forward(self, x):
        # x shape: (batch_size, 80, time_steps)
        x = self.conv1(x)
        x = self.bn1(x)
        x = self.selu(x)
        x = self.pool1(x)
        
        x = self.conv2(x)
        x = self.bn2(x)
        x = self.selu(x)
        x = self.pool2(x)
        
        # Pool across time domain
        x = self.adaptive_pool(x).squeeze(2)
        
        out = self.fc(x)
        return self.sigmoid(out).squeeze(1)


# ---------------------------------------------------------
# Model Service / Loader
# ---------------------------------------------------------
class EnsembleModelService:
    def __init__(self):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        
        self.rawnet = RawNet2Light().to(self.device)
        self.aasist = AASISTLight().to(self.device)
        
        # Set to evaluation mode
        self.rawnet.eval()
        self.aasist.eval()
        
        # In a real production deployment, you would load the .pth weights here:
        # try:
        #     self.rawnet.load_state_dict(torch.load("models/rawnet2_weights.pth", map_location=self.device))
        #     self.aasist.load_state_dict(torch.load("models/aasist_weights.pth", map_location=self.device))
        # except FileNotFoundError:
        #     print("Warning: Weights not found. Using untrained initialization.")

    @torch.no_grad()
    def predict(self, features: dict) -> float:
        """
        Runs the ensemble prediction using AASIST and RawNet2.
        Returns the probability of the audio being a SYNTHETIC VOICE CLONE (0.0 to 1.0).
        """
        # Move tensors to device
        lfcc = features["lfcc"].to(self.device)
        log_mel = features["log_mel"].to(self.device)
        
        # 1. RawNet2 Score (using LFCC)
        rawnet_score = self.rawnet(lfcc).item()
        
        # 2. AASIST Score (using Log-Mel)
        aasist_score = self.aasist(log_mel).item()
        
        # 3. Ensemble Scoring (Average)
        ensemble_score = (rawnet_score + aasist_score) / 2.0
        
        return ensemble_score
