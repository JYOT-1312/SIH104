export type RiskLevel = 'SAFE' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type TelecomCodec = 'G.711u' | 'G.711a' | 'AMR-NB_8kHz' | 'AMR-WB_16kHz' | 'Opus_16kHz' | 'PCM_Raw';

export type AttackScenarioId = 
  | 'digital_arrest_cbi'
  | 'ceo_rtgs_transfer'
  | 'senior_kyc_pension'
  | 'family_emergency_clone'
  | 'legitimate_executive'
  | 'custom_mic_input';

export interface DSPTelemetry {
  timestampMs: number;
  lfccEnergy: number; // 0-100
  cqccScore: number; // 0-100
  phaseCoherence: number; // 0-1 (higher = natural human, lower = synthetic vocoder blur)
  glottalLpcResidual: number; // 0-100 (vocal tract naturalness)
  f0Jitter: number; // percentage (0.2% - 1.5% natural)
  f0Shimmer: number; // percentage (1% - 4% natural)
  subAudibleResidue: number; // high freq vocoder noise in 3.8-4.0kHz band (0-100)
  spectralRolloff: number; // Hz
  snrDb: number;
}

export interface VoiceTrustScoreComponents {
  sVcd: number; // Voice Clone Detection Score (0-1, higher = human)
  sSv: number; // Speaker Verification Score (0-1, higher = matches enrolled DNA)
  sEmo: number; // Emotional Stress / Panic Index (0-1, higher = intense coercive stress)
  sCra: number; // Conversational Risk & Threat Intent (0-1, higher = scam script detected)
  sMeta: number; // Telephony & STIR/SHAKEN Compatibility Metadata Risk (0-1, higher = spoofed gateway)
  weights: {
    w1: number; // 0.40 VCD
    w2: number; // 0.20 SV
    w3: number; // 0.10 EMO
    w4: number; // 0.20 CRA
    w5: number; // 0.10 META
  };
  vts: number; // Calculated 0 - 100
  riskLevel: RiskLevel;
}

export interface CallSession {
  callId: string;
  callerNumber: string;
  callerName?: string;
  callerLocation: string;
  receiverNumber: string;
  receiverName: string;
  carrier: string;
  protocol: 'SIP/VoIP' | 'IMS_VoLTE' | 'PSTN' | 'WebRTC';
  codec: TelecomCodec;
  sampleRate: number;
  stirShakenStatus: 'VERIFIED_A' | 'PARTIAL_B' | 'UNVERIFIED_C' | 'FAILED_SPOOFED';
  scenario: AttackScenarioId;
  scenarioTitle: string;
  threatType: string;
  status: 'ACTIVE' | 'FLAGGED' | 'PROBING' | 'TERMINATED' | 'COMPLETED';
  startTime: number;
  durationSeconds: number;
  currentVts: number;
  currentRisk: RiskLevel;
  syntheticProbability: number; // 0 - 100%
  speakerMatchProbability: number; // 0 - 100%
  transcriptSnippet: string;
  detectedThreatKeywords: string[];
  injectedProbe?: {
    probeId: string;
    promptText: string;
    targetPhonemes: string[];
    sentAtMs: number;
    responseLatencyMs?: number;
    glottalOnsetDetected?: boolean;
    probeResult?: 'PASSED' | 'FAILED_SYNTHETIC' | 'PENDING';
  };
  actionRecommended: 'ALLOW_UNRESTRICTED' | 'DISPLAY_SOFT_WARNING' | 'INJECT_DYNAMIC_PROBE' | 'TERMINATE_SIP_CALL';
}

export interface AudioFrameAnalysis {
  frameIndex: number;
  timestampMs: number;
  pcmSampleCount: number;
  dsp: DSPTelemetry;
  vts: VoiceTrustScoreComponents;
  vocoderModelLikelihood: {
    xtts: number;
    hifiGan: number;
    bark: number;
    valle: number;
    naturalHuman: number;
  };
  vadActive: boolean;
  latencyBudgetBreakdown: {
    ebpfCaptureMs: number;
    dspFeatureExtractionMs: number;
    aasistInferenceMs: number;
    ecapaTdnnMs: number;
    whisperNlpMs: number;
    totalPipelineMs: number;
  };
}

export interface VoiceDNAProfile {
  id: string;
  name: string;
  role: string;
  organization: string;
  phoneNumber: string;
  enrolledAt: string;
  embeddingVectorPreview: number[]; // 192-dim slice
  qualityScore: number;
  pitchRangeHz: [number, number];
  formantCenterFrequencies: number[];
  languageProfiles: string[];
  biometricHash: string;
}

export interface FraudGraphNode {
  id: string;
  label: string;
  type: 'PHONE_NUMBER' | 'SIP_TRUNK' | 'VOICE_DNA_HASH' | 'MULE_ACCOUNT' | 'CELL_TOWER' | 'SUSPECT_LOCATION';
  riskScore: number;
  details: string;
}

export interface FraudGraphEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  threatType: string;
  timestamp: string;
}

export interface Section65BCertificate {
  certificateId: string;
  callId: string;
  generatedAt: string;
  hashAlgorithm: string;
  streamSha256: string;
  digitalSignature: string;
  certifyingOfficer: string;
  designation: string;
  complianceAct: 'Section 65B of Indian Evidence Act, 1872 / BSA 2023';
  forensicSummary: {
    avgVts: number;
    peakSyntheticConfidence: number;
    dominantVocoderFingerprint: string;
    threatCategory: string;
    telecomCarrier: string;
    sourceIpOrSipGateway: string;
  };
  i4cHelplineDispatched: boolean;
  i4cIncidentReference?: string;
}
