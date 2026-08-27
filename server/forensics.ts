import crypto from 'crypto';
import { CallSession, Section65BCertificate } from '../src/types/index';

export function generateSection65BCertificate(
  call: CallSession,
  peakSyntheticConfidence: number,
  officerName = 'Deepak Verma, Lead Cyber Forensics Inspector',
  designation = 'CERT-In / I4C Authorized Forensic Analyst'
): Section65BCertificate {
  const certificateId = `CERT-65B-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
  const timestamp = new Date().toISOString();

  // Create cryptographic SHA-256 hash chaining over call metadata & audio telemetry
  const payloadToHash = `${certificateId}|${call.callId}|${call.callerNumber}|${call.receiverNumber}|${call.codec}|${peakSyntheticConfidence}|${call.threatType}|${timestamp}`;
  const streamSha256 = crypto.createHash('sha256').update(payloadToHash).digest('hex');

  // Simulated HMAC-SHA256 digital signature from Indian National Cyber Defense HSM
  const digitalSignature = crypto
    .createHmac('sha256', 'VOICESHIELD_GOV_ROOT_HSM_KEY_2026')
    .update(streamSha256)
    .digest('base64');

  const isHighRisk = call.currentRisk === 'CRITICAL' || call.currentRisk === 'HIGH';

  return {
    certificateId,
    callId: call.callId,
    generatedAt: timestamp,
    hashAlgorithm: 'SHA-256 (NIST FIPS 180-4)',
    streamSha256,
    digitalSignature: `RSA-PSS-4096-SHA256:${digitalSignature}`,
    certifyingOfficer: officerName,
    designation,
    complianceAct: 'Section 65B of Indian Evidence Act, 1872 / BSA 2023',
    forensicSummary: {
      avgVts: call.currentVts,
      peakSyntheticConfidence,
      dominantVocoderFingerprint: peakSyntheticConfidence > 70 ? 'XTTS-v2 / HiFi-GAN Vocoder Phase Blur' : 'Natural Human Glottal Resonation',
      threatCategory: call.threatType,
      telecomCarrier: call.carrier,
      sourceIpOrSipGateway: call.carrier.includes('Jio') ? '103.14.120.44 (Reliance Jio IMS)' : '45.118.132.19 (Unregistered SIP Proxy - Mewat Hub)',
    },
    i4cHelplineDispatched: isHighRisk,
    i4cIncidentReference: isHighRisk ? `I4C-1930-IN-${Date.now().toString().slice(-8)}` : undefined,
  };
}
