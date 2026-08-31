class LiveRiskEngine:
    def __init__(self):
        # Specific keywords often used in Digital Arrest & Financial Extortion
        self.threat_keywords = [
            "rtgs", "transfer", "cbi", "arrest", "warrant", "otp", 
            "urgent", "police", "fir", "customs", "package", "crypto",
            "account", "freeze", "immediately"
        ]

    def evaluate(self, ml_results: dict) -> dict:
        """
        Calculates the real-time Voice Threat Score (VTS) out of 100.
        """
        vcd_score = ml_results["vcd_score"]
        sv_distance = ml_results["sv_distance"]
        transcript = ml_results["transcript"].lower()
        
        # Calculate Contextual Risk (CRA)
        # Check how many threat keywords appear in the recent transcript window
        detected_threats = [word for word in self.threat_keywords if word in transcript]
        cra_score = min(1.0, len(detected_threats) * 0.33)  # Max out at 3 keywords
        
        # Calculate Emotion/Panic Risk (EMO)
        # In a full deployment this would use a dedicated wav2vec2 emotion model.
        # For this pipeline, we simulate it based on transcript urgency.
        emo_score = 0.8 if "urgent" in transcript or "immediately" in transcript else 0.2

        # Voice Threat Score (VTS) Formula
        # (w1 * VCD) + (w2 * SV) + (w3 * EMO) + (w4 * CRA)
        w1, w2, w3, w4 = 0.40, 0.20, 0.10, 0.30
        
        raw_vts = (w1 * vcd_score) + (w2 * sv_distance) + (w3 * emo_score) + (w4 * cra_score)
        vts_100 = round(raw_vts * 100)
        
        # Risk Classification
        if vts_100 < 40:
            risk_level = "SAFE"
            action = "None"
        elif vts_100 < 70:
            risk_level = "ELEVATED"
            action = "Monitor"
        else:
            risk_level = "CRITICAL"
            action = "Block Transaction & Alert"

        return {
            "vts": vts_100,
            "risk_level": risk_level,
            "action": action,
            "breakdown": {
                "vcd_component": round(vcd_score * 100),
                "sv_component": round(sv_distance * 100),
                "cra_component": round(cra_score * 100),
                "emo_component": round(emo_score * 100),
                "detected_keywords": detected_threats
            }
        }
