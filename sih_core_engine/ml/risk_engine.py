import json

class RiskEngine:
    def __init__(self):
        # SIH PS 26104 Risk Weights
        self.WEIGHT_VCD = 0.40
        self.WEIGHT_SV = 0.25
        self.WEIGHT_INTENT = 0.20
        self.WEIGHT_META = 0.15

    def analyze_intent(self, transcript: str) -> float:
        risk_keywords = [
            "digital arrest", "otp", "police", "cbi", "customs", 
            "transfer money", "kidnapped", "urgent", "account blocked"
        ]
        score = 0.0
        transcript_lower = transcript.lower()
        for kw in risk_keywords:
            if kw in transcript_lower:
                score += 40.0
                
        return min(score, 100.0)

    def calculate_risk(self, vcd_result: dict, sv_result: dict, asr_result: dict, meta_risk: float = 10.0) -> dict:
        vcd_score = vcd_result["ai_probability"] * 100
        sv_score = 100 - sv_result["speaker_match"]
        intent_score = self.analyze_intent(asr_result["transcript"])
        
        final_risk = (
            (vcd_score * self.WEIGHT_VCD) +
            (sv_score * self.WEIGHT_SV) +
            (intent_score * self.WEIGHT_INTENT) +
            (meta_risk * self.WEIGHT_META)
        )
        
        final_risk = min(max(final_risk, 0), 100)
        
        if final_risk > 85:
            level = "Critical"
            alert_msg = "Possible Voice Clone + Speaker Mismatch + Fraud Intent"
            action = "Terminate call immediately and report to 1930."
        elif final_risk > 65:
            level = "High"
            alert_msg = "Suspicious Voice Metrics Detected"
            action = "Perform secondary visual/OTP verification."
        elif final_risk > 40:
            level = "Medium"
            alert_msg = "Unusual Audio Characteristics"
            action = "Monitor conversation closely."
        else:
            level = "Safe"
            alert_msg = "Normal Conversation"
            action = "None"
            
        return {
            "risk_score": round(final_risk, 2),
            "risk_level": level,
            "vcd_score_contrib": round(vcd_score, 2),
            "sv_score_contrib": round(sv_score, 2),
            "intent_score_contrib": round(intent_score, 2),
            "alert": alert_msg,
            "recommended_action": action
        }
