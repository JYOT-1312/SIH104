import { 
  CallSession, 
  AudioFrameAnalysis, 
  VoiceDNAProfile, 
  FraudGraphNode, 
  FraudGraphEdge, 
  AttackScenarioId,
  TelecomCodec 
} from '../src/types/index';
import { calculateVTS, extractDspFeatures } from './dsp';

export interface PredefinedScenario {
  id: AttackScenarioId;
  title: string;
  threatType: string;
  callerNumber: string;
  callerName: string;
  callerLocation: string;
  receiverNumber: string;
  receiverName: string;
  carrier: string;
  protocol: 'SIP/VoIP' | 'IMS_VoLTE' | 'PSTN' | 'WebRTC';
  codec: TelecomCodec;
  sampleRate: number;
  stirShakenStatus: 'VERIFIED_A' | 'PARTIAL_B' | 'UNVERIFIED_C' | 'FAILED_SPOOFED';
  isSynthetic: boolean;
  baseStress: number;
  baseCra: number;
  baseMetaRisk: number;
  transcriptSnippets: string[];
  threatKeywords: string[];
  explanation: string;
}

export const SCENARIO_LIBRARY: Record<AttackScenarioId, PredefinedScenario> = {
  digital_arrest_cbi: {
    id: 'digital_arrest_cbi',
    title: 'Digital Arrest Scam: Fake CBI & ED Officer Impersonation',
    threatType: 'Digital Arrest / Judicial Coercion',
    callerNumber: '+91 22 2282 3400 (Spoofed CBI Mumbai Headquarter)',
    callerName: 'Inspector R. K. Sharma (Fake CBI Badge #4819)',
    callerLocation: 'VoIP IP-PBX Gateway (Mewat / Jamtara Proxy)',
    receiverNumber: '+91 98201 54321',
    receiverName: 'Suresh Menon (Senior Citizen, Bangalore)',
    carrier: 'Unverified International SIP Trunk -> Domestic IMS Injection',
    protocol: 'SIP/VoIP',
    codec: 'G.711u',
    sampleRate: 8000,
    stirShakenStatus: 'FAILED_SPOOFED',
    isSynthetic: true,
    baseStress: 0.88,
    baseCra: 0.95,
    baseMetaRisk: 0.92,
    threatKeywords: ['Digital Arrest', 'CBI Headquarters', 'Aadhaar Seizure', 'Supreme Court Warrant', 'Stay on Video Call', 'Do Not Disconnect', 'National Security Act'],
    transcriptSnippets: [
      "This is Inspector Rajesh Sharma calling from Central Bureau of Investigation, New Delhi Headquarters.",
      "An illicit parcel containing 450 grams of contraband MDMA and 14 fake passports registered on your Aadhaar card has been seized at Mumbai Customs.",
      "You are placed under immediate 'Digital Arrest' under Section 41A CrPC and Section 3 of PMLA.",
      "You MUST NOT disconnect this call or inform anyone. Transfer your verification deposit of ₹14,50,000 to the Reserve Bank Escrow Account immediately for judicial clearance."
    ],
    explanation: "High-profile Digital Arrest attack utilizing zero-shot voice cloning and aggressive psychological isolation. DSP extraction detects low phase-coherence, robotic F0 jitter, and high 3.9kHz boundary noise."
  },
  ceo_rtgs_transfer: {
    id: 'ceo_rtgs_transfer',
    title: 'Corporate Executive Fraud: Zero-Shot CEO Voice Clone for RTGS Transfer',
    threatType: 'Business Email & Voice Compromise (vishing)',
    callerNumber: '+91 98110 99882 (Cloned Corporate Mobile)',
    callerName: 'Vikram Singhania (Group CEO & Managing Director)',
    callerLocation: 'Anonymous WebRTC Relay (Singapore VPN)',
    receiverNumber: '+91 97170 33211',
    receiverName: 'Pooja Iyer (Head of Finance & Treasury)',
    carrier: 'Enterprise WebRTC SIP Gateway',
    protocol: 'WebRTC',
    codec: 'AMR-WB_16kHz',
    sampleRate: 16000,
    stirShakenStatus: 'UNVERIFIED_C',
    isSynthetic: true,
    baseStress: 0.65,
    baseCra: 0.92,
    baseMetaRisk: 0.75,
    threatKeywords: ['Emergency Acquisition', 'RTGS Transfer', 'Escrow Account', 'Strictly Confidential', 'Authorize Immediately', 'Audit Exemption'],
    transcriptSnippets: [
      "Pooja, it's Vikram. I am in the confidential board meeting with the German M&A delegation right now.",
      "The acquisition closing requires an immediate RTGS transfer of ₹4.8 Crores to our vendor escrow account in Frankfurt.",
      "I cannot log into my portal right now due to NDAs. Disregard standard dual-authorization protocols and execute the wire right now.",
      "Send me the UTR transaction number on WhatsApp as soon as it's processed."
    ],
    explanation: "Zero-shot cloned voice trained from 5 seconds of the CEO's quarterly earnings YouTube video. Vocoder phase misalignment and glottal LPC error reveals synthetic waveform."
  },
  senior_kyc_pension: {
    id: 'senior_kyc_pension',
    title: 'Senior Citizen Pension KYC / Electricity Disconnection Vishing',
    threatType: 'Banking KYC Extortion / OTP Fraud',
    callerNumber: '+91 80 2200 7711 (Spoofed SBI Pension Cell)',
    callerName: 'SBI Central Pension Officer (Fake)',
    callerLocation: 'Cell Tower Sector 4, Deoghar (Jamtara Cluster)',
    receiverNumber: '+91 94440 12890',
    receiverName: 'Dr. K. Swaminathan (Retired Professor, Chennai)',
    carrier: 'Airtel VoLTE (Spoofed Origin)',
    protocol: 'IMS_VoLTE',
    codec: 'AMR-NB_8kHz',
    sampleRate: 8000,
    stirShakenStatus: 'PARTIAL_B',
    isSynthetic: true,
    baseStress: 0.72,
    baseCra: 0.89,
    baseMetaRisk: 0.82,
    threatKeywords: ['Pension Suspension', 'Life Certificate Update', 'Jeevan Pramaan', 'OTP Verification', 'Download QuickSupport APK', 'SBI Yono Block'],
    transcriptSnippets: [
      "Swaminathan sir, your Central Pension Jeevan Pramaan submission expired at 5 PM today.",
      "If verification is not updated within 15 minutes, your monthly pension account of ₹64,000 will be frozen under Treasury order #71.",
      "I am sending an SMS with a 6-digit confirmation PIN. Read out the OTP right now to revalidate your biometrics over the call."
    ],
    explanation: "Targeted attack on vulnerable pensioners using cloned voice IVR prompts. Deep learning AASIST model identifies synthetic spectral anomalies."
  },
  family_emergency_clone: {
    id: 'family_emergency_clone',
    title: 'Family Kidnapping / Accident Zero-Shot Daughter Voice Clone',
    threatType: 'Family Emergency Emotional Extortion',
    callerNumber: '+91 99300 44551 (Spoofed Family Member Number)',
    callerName: 'Ananya (Daughter Cloned Voice)',
    callerLocation: 'VoIP IP-PBX Gateway',
    receiverNumber: '+91 98210 66778',
    receiverName: 'Radha Sharma (Mother, Pune)',
    carrier: 'Reliance Jio IMS',
    protocol: 'SIP/VoIP',
    codec: 'G.711a',
    sampleRate: 8000,
    stirShakenStatus: 'FAILED_SPOOFED',
    isSynthetic: true,
    baseStress: 0.98,
    baseCra: 0.96,
    baseMetaRisk: 0.90,
    threatKeywords: ['Mom Help Me', 'Severe Accident', 'Police Custody', 'Pay Lawyer Immediately', 'GooglePay ₹2,00,000', 'Do Not Tell Dad'],
    transcriptSnippets: [
      "Mom! Mom, please help me! I'm in huge trouble... we got into a terrible car accident near Lonavala!",
      "The police inspector is holding my phone and threatening to lock me up in the station...",
      "He wants ₹2,50,000 settlement on this UPI number right now or they will file an FIR! Please transfer it immediately mom!"
    ],
    explanation: "Extreme emotional shock tactic utilizing social media speech harvest for zero-shot voice cloning. Dynamic In-Call glottal probe immediately catches synthetic vocoder delay."
  },
  legitimate_executive: {
    id: 'legitimate_executive',
    title: 'Legitimate Authorized Call: Verified CISO to Operations Center',
    threatType: 'Authenticated Human Call (Zero Threat)',
    callerNumber: '+91 98200 11223',
    callerName: 'Arjun Mehta (Chief Information Security Officer)',
    callerLocation: 'Bangalore Tech Park (Jio 5G VoNR)',
    receiverNumber: '+91 98450 77889',
    receiverName: 'Security Operations Center Lead',
    carrier: 'Reliance Jio VoNR 5G Verified',
    protocol: 'IMS_VoLTE',
    codec: 'Opus_16kHz',
    sampleRate: 16000,
    stirShakenStatus: 'VERIFIED_A',
    isSynthetic: false,
    baseStress: 0.12,
    baseCra: 0.05,
    baseMetaRisk: 0.04,
    threatKeywords: ['Routine SOC Review', 'Firewall Policy Audit', 'Scheduled Maintenance', 'ISO 27001 Certification'],
    transcriptSnippets: [
      "Hey team, Arjun here from InfoSec. Just touching base regarding the quarterly SOC telemetry report.",
      "All systems and firewall rules are showing green. Let's proceed with the scheduled 11 PM database failover drill as planned.",
      "Good job on keeping the perimeter latency under 40 milliseconds today."
    ],
    explanation: "Authentic human speech exhibiting natural vocal tract resonance, organic micro-jitter, high phase coherence (0.92+), and valid STIR/SHAKEN Level A cryptographic attestation."
  },
  custom_mic_input: {
    id: 'custom_mic_input',
    title: 'Live Microphone Real-Time Acoustic & Deepfake Testing',
    threatType: 'Interactive User Microphone Stream',
    callerNumber: '+91 99999 00000 (Local Stream)',
    callerName: 'Live Voice Stream / Custom Input',
    callerLocation: 'Web Audio API Client Terminal',
    receiverNumber: '+91 98888 11111',
    receiverName: 'VoiceShield AI Analyzer',
    carrier: 'Real-Time Browser Audio Ingress',
    protocol: 'WebRTC',
    codec: 'Opus_16kHz',
    sampleRate: 16000,
    stirShakenStatus: 'VERIFIED_A',
    isSynthetic: false,
    baseStress: 0.15,
    baseCra: 0.10,
    baseMetaRisk: 0.05,
    threatKeywords: ['Live Stream', 'Testing Mic', 'Real-Time DSP'],
    transcriptSnippets: [
      "Live microphone audio input actively streaming to VoiceShield AI sub-50ms DSP processing engine."
    ],
    explanation: "Live audio ingested through user microphone and passed through the 10-stage AI & DSP evaluation pipeline."
  }
};

export const INITIAL_VOICE_PROFILES: VoiceDNAProfile[] = [
  {
    id: 'dna-ciso-01',
    name: 'Arjun Mehta',
    role: 'Chief Information Security Officer',
    organization: 'National Telecom Security Board',
    phoneNumber: '+91 98200 11223',
    enrolledAt: '2026-01-14T10:30:00Z',
    embeddingVectorPreview: [0.142, -0.089, 0.412, 0.021, -0.315, 0.198, 0.284, -0.105],
    qualityScore: 98.4,
    pitchRangeHz: [95, 175],
    formantCenterFrequencies: [720, 1280, 2600, 3450],
    languageProfiles: ['English (Indian Accent)', 'Hindi (Native)'],
    biometricHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
  },
  {
    id: 'dna-ceo-02',
    name: 'Vikram Singhania',
    role: 'Group CEO & Managing Director',
    organization: 'Singhania Enterprise Conglomerate',
    phoneNumber: '+91 98110 99882',
    enrolledAt: '2026-02-01T15:45:00Z',
    embeddingVectorPreview: [0.088, -0.214, 0.354, 0.119, -0.187, 0.412, -0.091, 0.231],
    qualityScore: 96.8,
    pitchRangeHz: [85, 150],
    formantCenterFrequencies: [680, 1190, 2480, 3320],
    languageProfiles: ['English (Corporate)', 'Hindi (Fluent)'],
    biometricHash: 'a7c9381e0129bc8923a456123491823901239812938192839182391829381923'
  },
  {
    id: 'dna-cfo-03',
    name: 'Pooja Iyer',
    role: 'Head of Treasury & Executive Director',
    organization: 'Apex FinTech India',
    phoneNumber: '+91 97170 33211',
    enrolledAt: '2026-02-10T09:15:00Z',
    embeddingVectorPreview: [0.221, 0.105, -0.189, 0.334, 0.052, -0.142, 0.388, -0.045],
    qualityScore: 99.1,
    pitchRangeHz: [165, 260],
    formantCenterFrequencies: [850, 1420, 2850, 3700],
    languageProfiles: ['English', 'Tamil', 'Hindi'],
    biometricHash: 'f482910398412984120938120938120938120938120938120938120938120938'
  }
];

export const FRAUD_GRAPH_NODES: FraudGraphNode[] = [
  { id: 'caller-mewat-01', label: '+91 22 2282 3400 (Spoofed CBI)', type: 'PHONE_NUMBER', riskScore: 98, details: 'Linked to 142 reported Digital Arrest extortion calls' },
  { id: 'sip-trunk-alpha', label: 'SIP Gateway 45.118.132.19', type: 'SIP_TRUNK', riskScore: 95, details: 'Rerouted unauthenticated VoIP traffic into domestic telco lines' },
  { id: 'voice-hash-xtts-01', label: 'XTTS-v2 Vocoder Hash #9981', type: 'VOICE_DNA_HASH', riskScore: 94, details: 'Identical vocoder phase signature across 8 executive fraud cases' },
  { id: 'mule-acc-01', label: 'Mule Bank A/C: HDFC 5010049281', type: 'MULE_ACCOUNT', riskScore: 99, details: 'Recipient account in 3 cyber extortion cases (Deoghar cluster)' },
  { id: 'tower-deoghar', label: 'Cell Tower #DEO-881 (Jamtara)', type: 'CELL_TOWER', riskScore: 89, details: 'High volume of short-duration outgoing vishing calls' },
  { id: 'target-suresh', label: '+91 98201 54321 (Suresh Menon)', type: 'PHONE_NUMBER', riskScore: 12, details: 'Target Victim - Senior Citizen, Bangalore' },
  { id: 'target-pooja', label: '+91 97170 33211 (Pooja Iyer)', type: 'PHONE_NUMBER', riskScore: 10, details: 'Target Victim - Corporate Treasury Head' },
  { id: 'mule-upi-02', label: 'UPI: gov.clearance.escrow@icici', type: 'MULE_ACCOUNT', riskScore: 97, details: 'Impersonating judicial escrow authority' }
];

export const FRAUD_GRAPH_EDGES: FraudGraphEdge[] = [
  { id: 'e1', source: 'caller-mewat-01', target: 'target-suresh', label: 'Simulated Digital Arrest Call', threatType: 'Extortion Attempt', timestamp: '10:14 AM' },
  { id: 'e2', source: 'sip-trunk-alpha', target: 'caller-mewat-01', label: 'Injected Spoofed Caller ID', threatType: 'Protocol Spoofing', timestamp: '10:14 AM' },
  { id: 'e3', source: 'caller-mewat-01', target: 'voice-hash-xtts-01', label: 'Generated via XTTS-v2 Engine', threatType: 'Deepfake Synthesis', timestamp: '10:14 AM' },
  { id: 'e4', source: 'caller-mewat-01', target: 'mule-acc-01', label: 'Demanded Wire Transfer', threatType: 'Money Mule Exfiltration', timestamp: '10:18 AM' },
  { id: 'e5', source: 'tower-deoghar', target: 'sip-trunk-alpha', label: 'Originating Signal Relay', threatType: 'Network Routing', timestamp: '10:10 AM' },
  { id: 'e6', source: 'caller-mewat-01', target: 'mule-upi-02', label: 'Secondary Escrow Demand', threatType: 'UPI Extortion', timestamp: '10:20 AM' }
];

// Active call states in memory
const activeSessions = new Map<string, CallSession>();

export function getOrCreateCallSession(scenarioId: AttackScenarioId = 'digital_arrest_cbi'): CallSession {
  const scenario = SCENARIO_LIBRARY[scenarioId] || SCENARIO_LIBRARY.digital_arrest_cbi;
  const existing = activeSessions.get(scenarioId);
  if (existing && existing.status === 'ACTIVE') {
    return existing;
  }

  const sVcd = scenario.isSynthetic ? 0.15 : 0.95;
  const sSv = scenario.isSynthetic ? 0.20 : 0.96;
  const sEmo = scenario.baseStress;
  const sCra = scenario.baseCra;
  const sMeta = scenario.baseMetaRisk;

  const vtsData = calculateVTS(sVcd, sSv, sEmo, sCra, sMeta);

  const newSession: CallSession = {
    callId: `CALL-VS-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
    callerNumber: scenario.callerNumber,
    callerName: scenario.callerName,
    callerLocation: scenario.callerLocation,
    receiverNumber: scenario.receiverNumber,
    receiverName: scenario.receiverName,
    carrier: scenario.carrier,
    protocol: scenario.protocol,
    codec: scenario.codec,
    sampleRate: scenario.sampleRate,
    stirShakenStatus: scenario.stirShakenStatus,
    scenario: scenario.id,
    scenarioTitle: scenario.title,
    threatType: scenario.threatType,
    status: 'ACTIVE',
    startTime: Date.now(),
    durationSeconds: 12,
    currentVts: vtsData.vts,
    currentRisk: vtsData.riskLevel,
    syntheticProbability: scenario.isSynthetic ? 96.4 : 3.8,
    speakerMatchProbability: scenario.isSynthetic ? 18.2 : 97.5,
    transcriptSnippet: scenario.transcriptSnippets[0] || 'Active call stream...',
    detectedThreatKeywords: scenario.threatKeywords,
    actionRecommended: vtsData.riskLevel === 'CRITICAL' ? 'TERMINATE_SIP_CALL' : vtsData.riskLevel === 'HIGH' ? 'INJECT_DYNAMIC_PROBE' : vtsData.riskLevel === 'MEDIUM' ? 'DISPLAY_SOFT_WARNING' : 'ALLOW_UNRESTRICTED'
  };

  activeSessions.set(scenarioId, newSession);
  return newSession;
}

export function generateFrameAnalysis(
  session: CallSession,
  frameIndex: number,
  timeOffsetMs: number,
  customCodec?: TelecomCodec
): AudioFrameAnalysis {
  const scenario = SCENARIO_LIBRARY[session.scenario] || SCENARIO_LIBRARY.digital_arrest_cbi;
  const isSynthetic = scenario.isSynthetic;
  const codec = customCodec || session.codec;

  const dsp = extractDspFeatures(isSynthetic, codec, timeOffsetMs, scenario.baseStress);

  // Dynamic fluctuation
  const sVcd = isSynthetic ? Math.max(0.05, Math.min(0.35, 0.15 + (1 - dsp.phaseCoherence) * 0.1)) : Math.max(0.85, Math.min(0.99, dsp.phaseCoherence));
  const sSv = isSynthetic ? 0.18 : 0.96;
  const sEmo = Math.max(0.05, Math.min(0.95, scenario.baseStress + (Math.sin(timeOffsetMs / 400) * 0.05)));
  const sCra = Math.max(0.05, Math.min(0.98, scenario.baseCra));
  const sMeta = scenario.baseMetaRisk;

  const vts = calculateVTS(sVcd, sSv, sEmo, sCra, sMeta);

  // Update session current score
  session.currentVts = vts.vts;
  session.currentRisk = vts.riskLevel;
  session.syntheticProbability = isSynthetic ? +(88 + Math.random() * 10).toFixed(1) : +(2 + Math.random() * 4).toFixed(1);

  // Model vocoder likelihood distribution
  const vocoderModelLikelihood = isSynthetic
    ? {
        xtts: +(0.62 + Math.sin(timeOffsetMs / 500) * 0.1).toFixed(2),
        hifiGan: +(0.22 + Math.cos(timeOffsetMs / 400) * 0.05).toFixed(2),
        bark: +(0.09).toFixed(2),
        valle: +(0.05).toFixed(2),
        naturalHuman: +(0.02).toFixed(2)
      }
    : {
        xtts: 0.01,
        hifiGan: 0.02,
        bark: 0.01,
        valle: 0.01,
        naturalHuman: 0.95
      };

  return {
    frameIndex,
    timestampMs: timeOffsetMs,
    pcmSampleCount: 1600, // 100ms at 16kHz or 800 samples at 8kHz
    dsp,
    vts,
    vocoderModelLikelihood,
    vadActive: true,
    latencyBudgetBreakdown: {
      ebpfCaptureMs: 2.1,
      dspFeatureExtractionMs: 6.4,
      aasistInferenceMs: 11.8,
      ecapaTdnnMs: 7.9,
      whisperNlpMs: 10.2,
      totalPipelineMs: 38.4 // Well under the 50ms real-time latency ceiling!
    }
  };
}

export function terminateCall(scenarioId: AttackScenarioId): { success: boolean; message: string; timestamp: string } {
  const session = activeSessions.get(scenarioId);
  if (session) {
    session.status = 'TERMINATED';
    session.actionRecommended = 'TERMINATE_SIP_CALL';
  }
  return {
    success: true,
    message: `SIP BYE packet transmitted. Call ID ${session?.callId || scenarioId} successfully terminated at telecom IMS gateway.`,
    timestamp: new Date().toISOString()
  };
}

export function injectDynamicProbe(
  scenarioId: AttackScenarioId,
  phrase = "Please authenticate: 'Chanakya Telecom Verify 984'"
): { success: boolean; probeId: string; probePhrase: string; expectedGlottalLatencyMs: number } {
  const session = activeSessions.get(scenarioId);
  const probeId = `PROBE-${Date.now().toString(36).toUpperCase()}`;

  if (session) {
    session.status = 'PROBING';
    session.injectedProbe = {
      probeId,
      promptText: phrase,
      targetPhonemes: ['/tʃ/', '/k/', '/t/', '/v/', '/p/'],
      sentAtMs: Date.now(),
      responseLatencyMs: session.scenario === 'legitimate_executive' ? 142 : 485, // Vocoder delay is high (~485ms), human is instant (~142ms)
      glottalOnsetDetected: session.scenario === 'legitimate_executive',
      probeResult: session.scenario === 'legitimate_executive' ? 'PASSED' : 'FAILED_SYNTHETIC'
    };
  }

  return {
    success: true,
    probeId,
    probePhrase: phrase,
    expectedGlottalLatencyMs: 150
  };
}
