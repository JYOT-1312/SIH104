import httpx
from fastapi import APIRouter, HTTPException, BackgroundTasks, Header
from pydantic import BaseModel, Field
from typing import Optional, Dict
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/banking", tags=["Banking Integration"])

# --- Models ---
class BankingAlertPayload(BaseModel):
    incident_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    caller_number: str = Field(..., description="Target/Victim Phone Number")
    threat_category: str = Field(..., description="E.g., OTP_FRAUD, VOICE_CLONE_OFFICER, FAKE_UPI_CALL")
    vts_score: int = Field(..., ge=0, le=100)
    confidence: float = Field(..., ge=0.0, le=1.0)
    recommended_action: str = Field(...)
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat() + "Z")
    bank_routing_id: Optional[str] = None

class TransactionVerifyRequest(BaseModel):
    transaction_ref: str
    customer_phone: str
    amount: float
    bank_id: str

class TransactionVerifyResponse(BaseModel):
    transaction_ref: str
    allow_transaction: bool
    active_call_risk: int
    threat_detected: bool
    reason: str

# --- Webhook Dispatcher ---
async def dispatch_banking_webhook(alert: BankingAlertPayload):
    """
    Background task to broadcast the fraud alert to the victim's registered bank via CBS API.
    """
    payload = alert.dict()
    
    # Example simulated Core Banking System (CBS) / Fraud Engine Webhook
    # In production, this targets the specific bank associated with the phone number
    cbs_endpoint = "https://mock-cbs.local/api/v1/fraud/voice-shield-alert"
    
    async with httpx.AsyncClient() as client:
        try:
            # Send alert to Bank's fraud prevention system
            response = await client.post(
                cbs_endpoint, 
                json=payload, 
                headers={"X-VoiceShield-API-Key": "b4nk_s3cur1ty_k3y"}
            )
            print(f"[Banking Layer] Alert dispatched. CBS Response: {response.status_code}")
        except Exception as e:
            print(f"[Banking Layer] CBS Webhook dispatch failed: {str(e)}")


# --- Endpoints ---
@router.post("/alert/dispatch")
async def trigger_banking_alert(alert: BankingAlertPayload, background_tasks: BackgroundTasks):
    """
    Internal ML Engine Endpoint: 
    Fires when VoiceShield detects a banking-specific scam (OTP, UPI, KYC) in a live call.
    """
    # Queue asynchronous webhook to the bank
    background_tasks.add_task(dispatch_banking_webhook, alert)
    
    return {
        "status": "success", 
        "message": "Banking fraud case generated and dispatched.", 
        "case_id": alert.incident_id,
        "action": alert.recommended_action
    }

@router.post("/transaction/verify", response_model=TransactionVerifyResponse)
async def verify_high_value_transaction(req: TransactionVerifyRequest):
    """
    External Bank Endpoint: 
    Banks call this API *before* clearing a high-value transaction (RTGS/NEFT/UPI).
    VoiceShield checks if the customer is currently on a live call with a high Voice Threat Score (VTS).
    """
    # -------------------------------------------------------------
    # SIMULATION LOGIC: Check active call registry (Redis/Postgres)
    # -------------------------------------------------------------
    # If the user is on an active call and the VTS > 80, they are 
    # likely being socially engineered to make this transaction.
    
    is_on_high_risk_call = False # Default
    vts_score = 0
    
    # Mocking detection of a scam call during the transaction
    if req.amount > 50000.00: 
        # For demonstration: Assume a risk is detected for large amounts
        is_on_high_risk_call = True
        vts_score = 92
        
    if is_on_high_risk_call and vts_score >= 85:
        return TransactionVerifyResponse(
            transaction_ref=req.transaction_ref,
            allow_transaction=False,
            active_call_risk=vts_score,
            threat_detected=True,
            reason="Customer is currently on a live call flagged as a Digital Arrest / OTP Fraud scam. Transaction blocked."
        )
    
    return TransactionVerifyResponse(
        transaction_ref=req.transaction_ref,
        allow_transaction=True,
        active_call_risk=vts_score,
        threat_detected=False,
        reason="Clear"
    )

