"""
VoiceShield AI - Train Sample Scikit-Learn Anti-Spoofing Classifier
Generates a model.pkl file for the FastAPI backend.
"""
import os
import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline

def train_and_save_model():
    print("[VoiceShield ML] Generating baseline anti-spoofing classifier...")
    
    # Feature vector shape: 20 MFCC means + 20 MFCC vars + flatness_mean + flatness_var + rolloff_mean + zcr_mean = 44 features
    n_features = 44
    n_samples = 200

    np.random.seed(42)

    # Simulated Genuine Speech Features: higher dynamic variance in higher MFCC bands, lower spectral flatness
    X_genuine = np.random.normal(loc=0.0, scale=1.0, size=(n_samples // 2, n_features))
    X_genuine[:, 20:40] *= 1.8 # higher MFCC variance
    X_genuine[:, 40] = np.random.uniform(0.0001, 0.004, size=(n_samples // 2)) # low spectral flatness
    y_genuine = np.zeros(n_samples // 2)

    # Simulated Synthetic Clone Features: attenuated high MFCC variance, higher vocoder flatness
    X_synthetic = np.random.normal(loc=0.3, scale=0.8, size=(n_samples // 2, n_features))
    X_synthetic[:, 20:40] *= 0.6 # compressed high-band variance
    X_synthetic[:, 40] = np.random.uniform(0.015, 0.045, size=(n_samples // 2)) # high vocoder flatness floor
    y_synthetic = np.ones(n_samples // 2)

    X = np.vstack([X_genuine, X_synthetic])
    y = np.concatenate([y_genuine, y_synthetic])

    # Shuffle
    indices = np.arange(len(X))
    np.random.shuffle(indices)
    X, y = X[indices], y[indices]

    # Build pipeline: Standard Scaler + Random Forest / Logistic Regression
    pipeline = make_pipeline(
        StandardScaler(),
        RandomForestClassifier(n_estimators=50, max_depth=5, random_state=42)
    )

    pipeline.fit(X, y)
    
    output_path = os.path.join(os.path.dirname(__file__), "model.pkl")
    joblib.dump(pipeline, output_path)
    print(f"[VoiceShield ML] Saved baseline model to {output_path}")

if __name__ == "__main__":
    train_and_save_model()
