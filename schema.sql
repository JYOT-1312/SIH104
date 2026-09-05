-- ============================================================================
-- VoiceShield AI — Production Enterprise PostgreSQL Database Schema
-- National-Scale Real-Time Voice Trust & Anti-Impersonation Defense Platform
-- Target RDBMS: PostgreSQL 15+ / 16 (with pgvector, uuid-ossp, pgcrypto)
-- ============================================================================

-- 1. EXTENSIONS & SETUP
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector"; -- pgvector for 192-dim ECAPA-TDNN latent embeddings

-- ============================================================================
-- 2. ENUM DEFINITIONS
-- ============================================================================

CREATE TYPE user_role AS ENUM (
    'SUPER_ADMIN',
    'NATIONAL_CERT_OFFICER',
    'SOC_LEAD_ANALYST',
    'TIER1_ANALYST',
    'ENTERPRISE_CISO',
    'READ_ONLY_AUDITOR'
);

CREATE TYPE org_type AS ENUM (
    'GOVERNMENT_LEGAL_AGENCY',
    'TELECOM_CARRIER',
    'FINANCIAL_INSTITUTION',
    'CRITICAL_INFRASTRUCTURE',
    'COMMERCIAL_ENTERPRISE'
);

CREATE TYPE stir_shaken_attestation AS ENUM (
    'FULL_ATTESTATION_A',
    'PARTIAL_ATTESTATION_B',
    'GATEWAY_ATTESTATION_C',
    'UNAUTHENTICATED_SPOOF'
);

CREATE TYPE telephony_codec AS ENUM (
    'G711_ULAW',
    'G711_ALAW',
    'AMR_NB',
    'AMR_WB',
    'OPUS_WIDEBAND',
    'EVS_SWB',
    'UNKNOWN_RAW'
);

CREATE TYPE call_status AS ENUM (
    'IN_PROGRESS',
    'AUTHENTIC_COMPLETED',
    'MITIGATED_TERMINATED_SIP_BYE',
    'CHALLENGE_PROBE_FAILED',
    'FORWARDED_TO_HONEYPOT',
    'DROPPED_BY_CARRIER'
);

CREATE TYPE threat_severity AS ENUM (
    'LOW',
    'ELEVATED',
    'CRITICAL_ATTACK',
    'IMMINENT_EXTORTION'
);

CREATE TYPE threat_category AS ENUM (
    'DIGITAL_ARREST_POLICE_IMPERSONATION',
    'CEO_EXECUTIVE_RTGS_FRAUD',
    'KYC_PENSION_BANK_VISHING',
    'FAMILY_EMERGENCY_KIDNAP_EXTORTION',
    'CLONED_POLITICAL_DEEPFAKE',
    'TELECOM_SIM_SWAP_IMPERSONATION',
    'BENIGN_AUTHENTIC_CALL'
);

CREATE TYPE alert_status AS ENUM (
    'NEW',
    'INVESTIGATING',
    'DISPATCHED_I4C_1930',
    'MITIGATED_SIP_BYE',
    'FALSE_POSITIVE',
    'RESOLVED_CLOSED'
);

CREATE TYPE incident_status AS ENUM (
    'OPEN',
    'TRIAGED',
    'INVESTIGATION_IN_PROGRESS',
    'ESCALATED_TO_LAW_ENFORCEMENT',
    'EVIDENCE_SEALED_SEC65B',
    'RESOLVED_MITIGATED',
    'CLOSED_FALSE_ALARM'
);

CREATE TYPE audit_action_type AS ENUM (
    'USER_LOGIN_MFA',
    'USER_LOGOUT',
    'PASSWORD_RESET',
    'SIP_BYE_INLINE_DROP',
    'DYNAMIC_PROBE_INJECTED',
    'SECTION_65B_CERT_GENERATED',
    'I4C_1930_DISPATCH_SENT',
    'VOICEPRINT_ENROLLED',
    'VOICEPRINT_REVOKED',
    'VOICEPRINT_DELETED',
    'VTS_WEIGHTS_MODIFIED',
    'SIP_TRUNK_ADDED',
    'SIP_TRUNK_REMOVED',
    'INCIDENT_CREATED',
    'INCIDENT_STATUS_CHANGED',
    'EVIDENCE_EXPORTED'
);

-- ============================================================================
-- 3. CORE ENTITIES & TABLES
-- ============================================================================

-- 3.1 Organizations Table
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    organization_type org_type NOT NULL DEFAULT 'COMMERCIAL_ENTERPRISE',
    regulatory_license_number VARCHAR(100), -- DoT / TRAI License or RBI Authorization ID
    contact_email VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(50) NOT NULL,
    
    -- Telecom & Gateway Config
    sip_proxy_ips TEXT[] DEFAULT '{}',
    primary_carrier_trunk VARCHAR(100) DEFAULT 'AIRTEL_IMS_01',
    stir_shaken_spc_token VARCHAR(255),
    
    -- Security & VTS Policy Engine
    min_vts_threshold NUMERIC(5, 2) NOT NULL DEFAULT 40.00 CHECK (min_vts_threshold BETWEEN 0.00 AND 100.00),
    auto_sip_bye_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    auto_i4c_1930_dispatch_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    
    -- Metadata & Auditing
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.2 Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    designation VARCHAR(150) NOT NULL, -- e.g. "CERT-In Cyber Forensics Inspector"
    role user_role NOT NULL DEFAULT 'TIER1_ANALYST',
    badge_officer_id VARCHAR(50), -- Official Govt / Law Enforcement Badge ID
    phone_number VARCHAR(50),
    
    -- Authentication & Security
    mfa_secret VARCHAR(255),
    mfa_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_ip INET,
    last_login_at TIMESTAMPTZ,
    failed_login_attempts INT NOT NULL DEFAULT 0 CHECK (failed_login_attempts >= 0),
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    -- Metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.3 Voiceprints Vault (ECAPA-TDNN 192-dim Vector Embeddings)
CREATE TABLE voiceprints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    enrolled_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Speaker Profile Details
    speaker_name VARCHAR(150) NOT NULL,
    speaker_role VARCHAR(150) NOT NULL, -- e.g. "Managing Director", "Chief Financial Officer"
    bound_phone_number VARCHAR(50) NOT NULL,
    language_profiles TEXT[] DEFAULT '{"English", "Hindi"}',
    
    -- Acoustic Biomarkers & 192-Dimensional Latent Subspace Vector
    embedding_vector vector(192) NOT NULL, -- pgvector cosine similarity target
    fundamental_pitch_hz_min NUMERIC(6, 2) NOT NULL CHECK (fundamental_pitch_hz_min >= 0.00),
    fundamental_pitch_hz_max NUMERIC(6, 2) NOT NULL CHECK (fundamental_pitch_hz_max >= fundamental_pitch_hz_min),
    formant_f1_hz NUMERIC(6, 2) NOT NULL CHECK (formant_f1_hz >= 0.00),
    formant_f2_hz NUMERIC(6, 2) NOT NULL CHECK (formant_f2_hz >= 0.00),
    formant_f3_hz NUMERIC(6, 2) NOT NULL CHECK (formant_f3_hz >= 0.00),
    formant_f4_hz NUMERIC(6, 2) NOT NULL CHECK (formant_f4_hz >= 0.00),
    glottal_closure_residual_signature TEXT,
    
    -- Cryptographic Zero-Knowledge Biometric Proof
    biometric_sha256_hash VARCHAR(64) NOT NULL UNIQUE,
    enrollment_audio_quality_score NUMERIC(5, 2) NOT NULL DEFAULT 98.50 CHECK (enrollment_audio_quality_score BETWEEN 0.00 AND 100.00),
    enrollment_sample_duration_sec NUMERIC(6, 2) NOT NULL CHECK (enrollment_sample_duration_sec > 0.00),
    is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
    revoked_reason TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.4 Calls (Active & Historical Intercepted Sessions)
CREATE TABLE calls (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    matched_voiceprint_id UUID REFERENCES voiceprints(id) ON DELETE SET NULL,
    
    -- Telephony & Signaling Parameters
    sip_call_id VARCHAR(255) UNIQUE NOT NULL, -- SIP Call-ID header (RFC 3261)
    originating_caller_number VARCHAR(50) NOT NULL,
    destination_callee_number VARCHAR(50) NOT NULL,
    telecom_carrier VARCHAR(100) NOT NULL, -- "Reliance Jio IMS", "Bharti Airtel", "Vodafone-Idea"
    source_ip INET NOT NULL,
    sip_gateway_hostname VARCHAR(255),
    originating_cell_tower_loc VARCHAR(150), -- e.g. "Mewat-Sector-4", "Deoghar-Hub-02"
    audio_codec telephony_codec NOT NULL DEFAULT 'G711_ULAW',
    sample_rate_hz INT NOT NULL DEFAULT 8000 CHECK (sample_rate_hz IN (8000, 16000, 24000, 44100, 48000)),
    stir_shaken_attestation stir_shaken_attestation NOT NULL DEFAULT 'UNAUTHENTICATED_SPOOF',
    
    -- Execution Timeline & Status
    call_start_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    call_end_time TIMESTAMPTZ,
    duration_seconds INT NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
    status call_status NOT NULL DEFAULT 'IN_PROGRESS',
    
    -- Aggregated Session Metrics
    avg_voice_trust_score NUMERIC(5, 2) CHECK (avg_voice_trust_score BETWEEN 0.00 AND 100.00),
    min_voice_trust_score NUMERIC(5, 2) CHECK (min_voice_trust_score BETWEEN 0.00 AND 100.00),
    peak_synthetic_probability NUMERIC(5, 2) CHECK (peak_synthetic_probability BETWEEN 0.00 AND 100.00),
    detected_vocoder_type VARCHAR(100), -- "HiFi-GAN (3.9kHz Cutoff)", "Bark/XTTS v2", "WaveGlow"
    threat_category threat_category NOT NULL DEFAULT 'BENIGN_AUTHENTIC_CALL',
    coercive_stress_index NUMERIC(5, 2) NOT NULL DEFAULT 0.00 CHECK (coercive_stress_index BETWEEN 0.00 AND 100.00),
    conversational_threat_intent_score NUMERIC(5, 2) NOT NULL DEFAULT 0.00 CHECK (conversational_threat_intent_score BETWEEN 0.00 AND 100.00),
    
    -- Legal Evidence & SHA-256 Stream Chaining
    raw_audio_s3_uri VARCHAR(512),
    stream_sha256_hash VARCHAR(64) NOT NULL,
    section_65b_certified BOOLEAN NOT NULL DEFAULT FALSE,
    section_65b_certificate_id VARCHAR(100),
    
    -- Metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.5 RiskScores (Frame-by-Frame High-Resolution Telemetry Time-Series)
CREATE TABLE risk_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    call_id UUID NOT NULL REFERENCES calls(id) ON DELETE CASCADE,
    frame_sequence_index BIGINT NOT NULL CHECK (frame_sequence_index >= 0),
    timestamp_offset_ms BIGINT NOT NULL CHECK (timestamp_offset_ms >= 0), -- e.g. 100ms, 200ms...
    
    -- 5 VTS Formula Pillars (0.0000 - 1.0000 Normalized)
    s_vcd_synthetic_prob NUMERIC(5, 4) NOT NULL CHECK (s_vcd_synthetic_prob BETWEEN 0.0000 AND 1.0000), -- AASIST / RawNet2 Voice Clone Score (w1 = 0.40)
    s_sv_speaker_distance NUMERIC(5, 4) NOT NULL CHECK (s_sv_speaker_distance BETWEEN 0.0000 AND 1.0000), -- ECAPA-TDNN Cosine Distance (w2 = 0.20)
    s_emo_panic_stress NUMERIC(5, 4) NOT NULL CHECK (s_emo_panic_stress BETWEEN 0.0000 AND 1.0000),    -- SpeechBrain Tremor & Stress Index (w3 = 0.10)
    s_cra_threat_intent NUMERIC(5, 4) NOT NULL CHECK (s_cra_threat_intent BETWEEN 0.0000 AND 1.0000),   -- Whisper + Gemini Scam Coercion Score (w4 = 0.20)
    s_meta_carrier_risk NUMERIC(5, 4) NOT NULL CHECK (s_meta_carrier_risk BETWEEN 0.0000 AND 1.0000),   -- STIR/SHAKEN + SIP Gateway Spoofer (w5 = 0.10)
    
    -- Calculated Unified Voice Trust Score
    voice_trust_score NUMERIC(5, 2) NOT NULL CHECK (voice_trust_score BETWEEN 0.00 AND 100.00), -- 0.00 to 100.00
    
    -- Real-Time DSP Telemetry Snapshot
    dominant_pitch_f0_hz NUMERIC(6, 2),
    phase_jitter_perturbation NUMERIC(6, 4),
    hf_boundary_energy_db NUMERIC(6, 2), -- High-frequency roll-off (3.8 - 4.0 kHz)
    packet_processing_latency_ms NUMERIC(5, 2) NOT NULL CHECK (packet_processing_latency_ms >= 0.00), -- Pipeline latency (<38.4ms)
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.6 Alerts (High-Priority Threat Incidents & Mitigation Dispatch)
CREATE TABLE alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    call_id UUID NOT NULL REFERENCES calls(id) ON DELETE CASCADE,
    assigned_analyst_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    alert_code VARCHAR(50) NOT NULL UNIQUE, -- e.g. "ALT-2026-M402-998"
    severity threat_severity NOT NULL DEFAULT 'CRITICAL_ATTACK',
    threat_type threat_category NOT NULL,
    status alert_status NOT NULL DEFAULT 'NEW',
    
    -- Threat Summary & Intelligence Findings
    threat_headline VARCHAR(255) NOT NULL,
    gemini_forensic_explanation TEXT NOT NULL,
    extracted_coercion_tactics TEXT[] DEFAULT '{}', -- {"Digital Arrest Threat", "Fake CBI Warrant #41A"}
    intercepted_demands TEXT,
    
    -- Inline SIP Mitigation Executed
    mitigation_action_taken VARCHAR(100) DEFAULT 'INSTANT_SIP_BYE_DROPPED',
    mitigation_timestamp TIMESTAMPTZ,
    
    -- National Cybercrime Portal 1930 / I4C Dispatch Details
    i4c_1930_dispatched BOOLEAN NOT NULL DEFAULT FALSE,
    i4c_incident_token VARCHAR(100),
    i4c_dispatch_payload JSONB,
    i4c_dispatched_at TIMESTAMPTZ,
    
    -- Resolution Metadata
    resolved_at TIMESTAMPTZ,
    resolution_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.7 Incidents (SOC Case Management & Deep Legal Dossier)
CREATE TABLE incidents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    lead_investigator_id UUID REFERENCES users(id) ON DELETE SET NULL,
    primary_alert_id UUID REFERENCES alerts(id) ON DELETE SET NULL,
    
    incident_number VARCHAR(50) NOT NULL UNIQUE, -- e.g. "INC-2026-CYBER-8841"
    title VARCHAR(255) NOT NULL,
    summary TEXT NOT NULL,
    status incident_status NOT NULL DEFAULT 'OPEN',
    severity threat_severity NOT NULL DEFAULT 'CRITICAL_ATTACK',
    threat_category threat_category NOT NULL,
    
    -- Attributed Cybercrime Syndicate & Geographic Origin
    syndicate_cluster_name VARCHAR(150), -- "Mewat-Jamtara Gang #402"
    originating_hotspot VARCHAR(150), -- "Nuh / Bharatpur Border"
    targeted_victim_name VARCHAR(150),
    financial_loss_prevented_inr NUMERIC(15, 2) DEFAULT 0.00 CHECK (financial_loss_prevented_inr >= 0.00),
    
    -- Legal Evidence Vault & Section 65B Artifacts
    section_65b_certificate_hash VARCHAR(64),
    section_65b_issued_at TIMESTAMPTZ,
    certifying_officer_name VARCHAR(150),
    certifying_officer_badge VARCHAR(50),
    court_evidence_package_uri VARCHAR(512),
    
    -- Law Enforcement Dispatch & FIR Coordination
    fir_number VARCHAR(100),
    police_station_jurisdiction VARCHAR(150),
    i4c_acknowledgement_id VARCHAR(100),
    escalated_to_le_at TIMESTAMPTZ,
    
    -- Timestamps
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.8 AuditLogs (Cryptographically Chained Immutable System Activity Ledger)
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
    actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    actor_email VARCHAR(255) NOT NULL,
    actor_ip INET NOT NULL,
    
    action audit_action_type NOT NULL,
    target_entity_type VARCHAR(50) NOT NULL, -- "CALL", "VOICEPRINT", "ALERT", "INCIDENT", "SIP_TRUNK"
    target_entity_id VARCHAR(255) NOT NULL,
    
    -- Audit Details & Tamper-Evident Hashing
    action_description TEXT NOT NULL,
    metadata_json JSONB DEFAULT '{}'::jsonb,
    
    -- Blockchain / Hash Chain Integrity
    previous_log_sha256 VARCHAR(64),
    current_entry_sha256 VARCHAR(64) NOT NULL UNIQUE,
    hsm_digital_signature TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 4. PERFORMANCE INDEXES & PGVECTOR ACCELERATION
-- ============================================================================

-- 4.1 HNSW Vector Index for <5ms Latency Cosine Distance Search on 192-dim Voiceprints
CREATE INDEX idx_voiceprints_embedding_hnsw 
ON voiceprints 
USING hnsw (embedding_vector vector_cosine_ops)
WITH (m = 16, ef_construction = 64);

-- 4.2 Voiceprints Indexes
CREATE INDEX idx_voiceprints_org_phone ON voiceprints (organization_id, bound_phone_number);
CREATE INDEX idx_voiceprints_sha256 ON voiceprints (biometric_sha256_hash);
CREATE INDEX idx_voiceprints_is_revoked ON voiceprints (is_revoked);

-- 4.3 Users Indexes
CREATE INDEX idx_users_org_role ON users (organization_id, role);
CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_users_badge ON users (badge_officer_id);

-- 4.4 Calls Indexes
CREATE INDEX idx_calls_org_created_at ON calls (organization_id, created_at DESC);
CREATE INDEX idx_calls_sip_call_id ON calls (sip_call_id);
CREATE INDEX idx_calls_caller_number ON calls (originating_caller_number);
CREATE INDEX idx_calls_callee_number ON calls (destination_callee_number);
CREATE INDEX idx_calls_threat_category ON calls (threat_category);
CREATE INDEX idx_calls_status ON calls (status);
CREATE INDEX idx_calls_stream_hash ON calls (stream_sha256_hash);

-- 4.5 RiskScores Indexes (High Frequency Time-Series lookups)
CREATE INDEX idx_risk_scores_call_id_offset ON risk_scores (call_id, timestamp_offset_ms ASC);
CREATE INDEX idx_risk_scores_vts_low ON risk_scores (voice_trust_score) WHERE voice_trust_score < 40.00;

-- 4.6 Alerts Indexes
CREATE INDEX idx_alerts_org_status_severity ON alerts (organization_id, status, severity);
CREATE INDEX idx_alerts_call_id ON alerts (call_id);
CREATE INDEX idx_alerts_created_at ON alerts (created_at DESC);
CREATE INDEX idx_alerts_code ON alerts (alert_code);

-- 4.7 Incidents Indexes
CREATE INDEX idx_incidents_org_status ON incidents (organization_id, status, severity);
CREATE INDEX idx_incidents_number ON incidents (incident_number);
CREATE INDEX idx_incidents_alert_id ON incidents (primary_alert_id);
CREATE INDEX idx_incidents_created_at ON incidents (created_at DESC);
CREATE INDEX idx_incidents_syndicate ON incidents (syndicate_cluster_name);

-- 4.8 AuditLogs Indexes
CREATE INDEX idx_audit_logs_org_created ON audit_logs (organization_id, created_at DESC);
CREATE INDEX idx_audit_logs_actor ON audit_logs (actor_user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs (action);
CREATE INDEX idx_audit_logs_target ON audit_logs (target_entity_type, target_entity_id);
CREATE INDEX idx_audit_logs_current_hash ON audit_logs (current_entry_sha256);

-- ============================================================================
-- 5. AUTOMATIC TIMESTAMP TRIGGERS
-- ============================================================================

CREATE OR REPLACE FUNCTION update_timestamp_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE 'plpgsql';

CREATE TRIGGER trg_organizations_updated_at BEFORE UPDATE ON organizations FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
CREATE TRIGGER trg_voiceprints_updated_at BEFORE UPDATE ON voiceprints FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
CREATE TRIGGER trg_alerts_updated_at BEFORE UPDATE ON alerts FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
CREATE TRIGGER trg_incidents_updated_at BEFORE UPDATE ON incidents FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();

-- ============================================================================
-- 3. TELECOM INTEGRATION & WEBHOOKS
-- ============================================================================
CREATE TYPE telecom_provider AS ENUM ('ASTERISK', 'FREEPBX', 'TWILIO', 'EXOTEL', 'KNOWLARITY', 'GENERIC_SIP');

CREATE TABLE webhook_endpoints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider telecom_provider NOT NULL,
    target_url TEXT NOT NULL,
    auth_token VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE telecom_events (
    event_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    call_id VARCHAR(255) NOT NULL, -- SIP Call-ID or Twilio CallSid
    caller_number VARCHAR(50) NOT NULL,
    event_type VARCHAR(100) NOT NULL, -- e.g., 'VOICE_CLONE_DETECTED'
    risk_score INTEGER NOT NULL,
    threat_level VARCHAR(50) NOT NULL, -- 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'
    action_taken VARCHAR(100), -- e.g., 'CALL_DROPPED', 'ALERT_SOC'
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 4. BANKING SECURITY & FRAUD PREVENTION
-- ============================================================================
CREATE TYPE banking_action AS ENUM (
    'BLOCK_UPI', 
    'FREEZE_ACCOUNT', 
    'REQUIRE_PHYSICAL_KYC', 
    'FLAG_FOR_REVIEW',
    'BLOCK_OTP'
);

CREATE TYPE banking_threat_category AS ENUM (
    'FAKE_UPI_CALL',
    'OTP_FRAUD',
    'KYC_SCAM',
    'VOICE_CLONE_OFFICER',
    'HIGH_VALUE_TX_RISK'
);

CREATE TABLE banking_fraud_cases (
    case_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id UUID NOT NULL,
    caller_number VARCHAR(50) NOT NULL,
    threat_category banking_threat_category NOT NULL,
    vts_score INTEGER NOT NULL,
    recommended_action banking_action,
    bank_name VARCHAR(100),
    status VARCHAR(50) DEFAULT 'OPEN', -- 'OPEN', 'MITIGATED', 'FALSE_POSITIVE'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE high_value_tx_verifications (
    verification_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_ref VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(50) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    active_call_risk INTEGER DEFAULT 0,
    is_approved BOOLEAN NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 5. NATIONAL CYBERCRIME REPORTING & I4C INTEGRATION
-- ============================================================================
CREATE TYPE agency_type AS ENUM ('I4C', 'CERT_IN', 'STATE_CYBER_CELL', 'LOCAL_LE');
CREATE TYPE incident_status AS ENUM ('REPORTED', 'UNDER_INVESTIGATION', 'RESOLVED', 'FALSE_POSITIVE');

CREATE TABLE cyber_incidents (
    incident_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    case_number VARCHAR(100) UNIQUE NOT NULL, -- E.g., I4C-2026-XXXXX
    threat_category VARCHAR(100) NOT NULL, -- Digital Arrest, Voice Clone, etc.
    vts_score INTEGER NOT NULL,
    caller_number VARCHAR(50) NOT NULL,
    victim_number VARCHAR(50) NOT NULL,
    status incident_status DEFAULT 'REPORTED',
    agency_notified agency_type NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE cyber_evidence (
    evidence_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id UUID REFERENCES cyber_incidents(incident_id) ON DELETE CASCADE,
    transcript_snippet TEXT,
    audio_sha256_hash VARCHAR(64) NOT NULL, -- Crucial for Section 65B Indian Evidence Act
    audio_s3_uri TEXT,
    digital_signature TEXT, -- Signed by VoiceShield secure enclave
    collected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE cyber_audit_logs (
    audit_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id UUID REFERENCES cyber_incidents(incident_id) ON DELETE CASCADE,
    action_taken VARCHAR(255) NOT NULL,
    actor VARCHAR(100) NOT NULL, -- e.g., 'SYSTEM_AUTO', 'SOC_ANALYST'
    ip_address VARCHAR(45),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
