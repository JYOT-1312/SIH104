import { DSPTelemetry, VoiceTrustScoreComponents, RiskLevel, TelecomCodec } from '../src/types/index';

/**
 * Calculates Voice Trust Score (VTS) based on the official formula:
 * VTS(t) = 100 * [1.0 - (w1*(1 - S_VCD) + w2*(1 - S_SV) + w3*S_EMO + w4*S_CRA + w5*S_META)]
 * Weights: w1=0.40 (VCD), w2=0.20 (SV), w3=0.10 (EMO), w4=0.20 (CRA), w5=0.10 (META)
 */
export function calculateVTS(
  sVcd: number,
  sSv: number,
  sEmo: number,
  sCra: number,
  sMeta: number
): VoiceTrustScoreComponents {
  const w1 = 0.40;
  const w2 = 0.20;
  const w3 = 0.10;
  const w4 = 0.20;
  const w5 = 0.10;

  // Penalty calculation
  const compositePenalty = 
    (w1 * (1.0 - sVcd)) + 
    (w2 * (1.0 - sSv)) + 
    (w3 * sEmo) + 
    (w4 * sCra) + 
    (w5 * sMeta);

  const rawScore = 100.0 * (1.0 - compositePenalty);
  const vts = Math.max(0, Math.min(100, Math.round(rawScore * 10) / 10));

  let riskLevel: RiskLevel = 'SAFE';
  if (vts < 40) {
    riskLevel = 'CRITICAL';
  } else if (vts < 65) {
    riskLevel = 'HIGH';
  } else if (vts < 85) {
    riskLevel = 'MEDIUM';
  } else {
    riskLevel = 'SAFE';
  }

  return {
    sVcd: Math.round(sVcd * 100) / 100,
    sSv: Math.round(sSv * 100) / 100,
    sEmo: Math.round(sEmo * 100) / 100,
    sCra: Math.round(sCra * 100) / 100,
    sMeta: Math.round(sMeta * 100) / 100,
    weights: { w1, w2, w3, w4, w5 },
    vts,
    riskLevel,
  };
}

/**
 * Simulates real DSP feature extraction from raw/compressed audio frame.
 * In a native C++/PyTorch production runtime, this calls AASIST/RawNet2 and Librosa LFCC/CQCC.
 */
export function extractDspFeatures(
  isSynthetic: boolean,
  codec: TelecomCodec,
  timeOffsetMs: number,
  stressLevel = 0.2
): DSPTelemetry {
  const baseNoise = Math.sin(timeOffsetMs / 400) * 0.05;
  const codecDegradation = codec === 'AMR-NB_8kHz' ? 0.85 : codec === 'G.711u' || codec === 'G.711a' ? 0.92 : 1.0;

  if (isSynthetic) {
    // Synthetic vocoder artifacts (HiFi-GAN / XTTS / Bark):
    // 1. Degraded phase coherence (phase jitter across STFT bins)
    // 2. High sub-audible energy spikes at 3.8kHz - 4.0kHz boundary
    // 3. Unnatural glottal LPC residual (lacks true human vocal tract elasticity)
    // 4. Excessively flat or artificially modulated F0 jitter
    const lfccEnergy = Math.max(10, Math.min(95, Math.round((78 + Math.sin(timeOffsetMs / 300) * 12) * codecDegradation)));
    const cqccScore = Math.max(10, Math.min(95, Math.round((82 + Math.cos(timeOffsetMs / 250) * 8) * codecDegradation)));
    const phaseCoherence = Math.max(0.12, Math.min(0.48, +(0.28 + baseNoise).toFixed(3)));
    const glottalLpcResidual = Math.max(15, Math.min(48, Math.round(32 + Math.sin(timeOffsetMs / 500) * 10)));
    const f0Jitter = +(0.08 + Math.abs(Math.sin(timeOffsetMs / 600)) * 0.15).toFixed(3); // robotic lack of micro-fluctuation
    const f0Shimmer = +(0.45 + Math.abs(Math.cos(timeOffsetMs / 450)) * 0.35).toFixed(3);
    const subAudibleResidue = Math.max(40, Math.min(98, Math.round(76 + Math.sin(timeOffsetMs / 200) * 15)));
    const spectralRolloff = codec === 'AMR-NB_8kHz' ? 3400 : codec === 'G.711u' ? 3800 : 7600;
    const snrDb = +(18.5 + baseNoise * 20).toFixed(1);

    return {
      timestampMs: timeOffsetMs,
      lfccEnergy,
      cqccScore,
      phaseCoherence,
      glottalLpcResidual,
      f0Jitter,
      f0Shimmer,
      subAudibleResidue,
      spectralRolloff,
      snrDb,
    };
  } else {
    // Natural human voice:
    // High phase coherence, organic glottal vocal tract LPC residuals, normal human jitter (0.4-1.2%), low vocoder boundary residue
    const lfccEnergy = Math.max(20, Math.min(85, Math.round((45 + Math.sin(timeOffsetMs / 400) * 10) * codecDegradation)));
    const cqccScore = Math.max(20, Math.min(85, Math.round((42 + Math.cos(timeOffsetMs / 350) * 8) * codecDegradation)));
    const phaseCoherence = Math.max(0.72, Math.min(0.98, +(0.88 + baseNoise).toFixed(3)));
    const glottalLpcResidual = Math.max(70, Math.min(98, Math.round(86 + Math.sin(timeOffsetMs / 600) * 8)));
    const f0Jitter = +(0.65 + stressLevel * 0.4 + Math.abs(Math.sin(timeOffsetMs / 500)) * 0.25).toFixed(3); // natural vocal jitter
    const f0Shimmer = +(2.10 + stressLevel * 0.8 + Math.abs(Math.cos(timeOffsetMs / 400)) * 0.45).toFixed(3);
    const subAudibleResidue = Math.max(5, Math.min(22, Math.round(12 + Math.sin(timeOffsetMs / 800) * 6)));
    const spectralRolloff = codec === 'AMR-NB_8kHz' ? 3400 : codec === 'G.711u' ? 3900 : 7900;
    const snrDb = +(24.2 + baseNoise * 20).toFixed(1);

    return {
      timestampMs: timeOffsetMs,
      lfccEnergy,
      cqccScore,
      phaseCoherence,
      glottalLpcResidual,
      f0Jitter,
      f0Shimmer,
      subAudibleResidue,
      spectralRolloff,
      snrDb,
    };
  }
}
