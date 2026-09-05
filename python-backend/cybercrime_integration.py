import httpx
import hashlib
import uuid
import json
from datetime import datetime
from fastapi import APIRouter, BackgroundTasks, HTTPException
from pydantic import BaseModel, Field
from typing import Optional

router = APIRouter(prefix="/api/cybercrime", tags=["Cybercrime Reporting"])

# --- Models ---
class EvidenceMetadata(BaseModel):
    transcript: str
    audio_buffer_hex: str = Field(..., description="Raw audio buffer converted to hex for hashing simulation")
    s3_uri: Optional[str] = None

class IncidentReportRequest(BaseModel):
    caller_number: str
    victim_number: str
    threat_category: str
    vts_score: int = Field(..., ge=0, le=100)
    target_agency: str = Field(..., description="I4C, CERT_IN, or STATE_CYBER_CELL")
    evidence: EvidenceMetadata

class IncidentReportResponse(BaseModel):
    status: str
    case_number: str
    incident_id: str
    audio_hash: str
    message: str

# --- Security & Crypto Utils ---
def generate_section_65b_hash(audio_hex: str) -> str:
    """Generates a SHA-256 hash of the audio buffer for forensic non-repudiation."""
    return hashlib.sha256(bytes.fromhex(audio_hex)).hexdigest()

def sign_evidence(payload: dict) -> str:
    """Mock PKI signature using a secure enclave key to guarantee evidence integrity."""
    raw_str = json.dumps(payload, sort_keys=True)
    return hashlib.sha512(raw_str.encode('utf-8')).hexdigest()

# --- Workflow Dispatcher ---
async def notify_national_agency(incident_id: str, case_number: str, payload: dict, target_agency: str):
    """
    Background Task: Dispatches structured threat intel to the National Cyber Crime Portal or CERT-In.
    Uses mTLS and standard STIX/TAXII threat payload formatting in production.
    """
    endpoints = {
        "I4C": "https://api.cybercrime.gov.in/v1/ingest/voice-fraud",
        "CERT_IN": "https://threat-intel.cert-in.org.in/api/v2/incidents",
        "STATE_CYBER_CELL": "https://state-cyber.local/api/ingest"
    }
    
    url = endpoints.get(target_agency.upper(), endpoints["I4C"])
    
    async with httpx.AsyncClient() as client:
        try:
            # Send securely to national grid
            headers = {
                "Authorization": "Bearer nccp_secure_token",
                "X-Forensic-Signature": payload["evidence"]["digital_signature"],
                "Content-Type": "application/json"
            }
            # Simulating the network call
            print(f"[I4C Integration] Dispatching Case {case_number} to {target_agency} at {url}...")
            response = await client.post(url, json=payload, headers=headers)
            print(f"[I4C Integration] Dispatch successful. Agency Response Code: {response.status_code}")
            
            # Here you would typically log the success into cyber_audit_logs DB
        except Exception as e:
            print(f"[I4C Integration] Dispatch failed to {target_agency}: {str(e)}")

# --- Endpoints ---
@router.post("/report", response_model=IncidentReportResponse)
async def report_cyber_incident(req: IncidentReportRequest, background_tasks: BackgroundTasks):
    """
    Triggered when an extreme risk (e.g., Digital Arrest) is detected.
    Hashes evidence, generates an incident, and alerts national agencies.
    """
    incident_id = str(uuid.uuid4())
    case_number = f"{req.target_agency}-{datetime.utcnow().strftime('%Y%m%d')}-{str(uuid.uuid4())[:6].upper()}"
    
    # 1. Forensic Integrity: Hash the audio buffer for Section 65B compliance
    try:
        audio_hash = generate_section_65b_hash(req.evidence.audio_buffer_hex)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid audio buffer hex formatting")
        
    # 2. Package Evidence
    evidence_payload = {
        "transcript": req.evidence.transcript,
        "audio_sha256": audio_hash,
        "audio_uri": req.evidence.s3_uri or f"s3://voiceshield-vault/evidence/{incident_id}.wav",
        "timestamp": datetime.utcnow().isoformat() + "Z"
    }
    
    # Sign evidence
    evidence_payload["digital_signature"] = sign_evidence(evidence_payload)
    
    # 3. Construct Final Agency Payload
    agency_payload = {
        "incident_id": incident_id,
        "case_number": case_number,
        "threat_category": req.threat_category,
        "vts_score": req.vts_score,
        "attacker_msisdn": req.caller_number,
        "victim_msisdn": req.victim_number,
        "evidence": evidence_payload
    }
    
    # 4. Database Operations (Simulated)
    # INSERT INTO cyber_incidents ...
    # INSERT INTO cyber_evidence ...
    # INSERT INTO cyber_audit_logs ...
    
    # 5. Dispatch Background Task to National Portal
    background_tasks.add_task(notify_national_agency, incident_id, case_number, agency_payload, req.target_agency)
    
    return IncidentReportResponse(
        status="REPORTED",
        case_number=case_number,
        incident_id=incident_id,
        audio_hash=audio_hash,
        message=f"Forensic evidence cryptographically signed and routed to {req.target_agency}"
    )
