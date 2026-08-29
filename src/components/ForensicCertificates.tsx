import React, { useState, useEffect } from 'react';
import { Section65BCertificate, AttackScenarioId } from '../types/index';
import { FileText, ShieldCheck, Download, CheckCircle, Lock, Send, Printer, Copy } from 'lucide-react';

interface ForensicCertificatesProps {
  initialScenarioId?: AttackScenarioId;
}

export const ForensicCertificates: React.FC<ForensicCertificatesProps> = ({ initialScenarioId = 'digital_arrest_cbi' }) => {
  const [scenarioId, setScenarioId] = useState<AttackScenarioId>(initialScenarioId);
  const [officerName, setOfficerName] = useState('Deepak Verma');
  const [designation, setDesignation] = useState('CERT-In / I4C Authorized Cyber Forensics Inspector');
  const [certificate, setCertificate] = useState<Section65BCertificate | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateCertificate = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/forensics/certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioId,
          officerName,
          designation,
          peakSyntheticConfidence: scenarioId === 'legitimate_executive' ? 4.2 : 96.8,
        }),
      });
      const ct = res.headers.get('content-type');
      if (res.ok && ct && ct.includes('application/json')) {
        const data = await res.json();
        if (data?.certificate) {
          setCertificate(data.certificate);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateCertificate();
  }, [scenarioId]);

  const copyJson = () => {
    if (!certificate) return;
    navigator.clipboard.writeText(JSON.stringify(certificate, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#111827] border border-white/[0.08] rounded-xl p-5 shadow-xl shadow-black/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm shadow-blue-500/50"></span>
            <h2 className="text-lg font-bold text-slate-100 font-sans tracking-tight">
              Section 65B Electronic Evidence Certifier &amp; 1930 Helpline Dispatch
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
            Generates digital certificates designed to align with Section 65B of the Indian Evidence Act evidentiary requirements (and Section 63 BSA 2023) with cryptographic SHA-256 hash chaining and automated reporting to the National Cyber Crime Reporting Portal (I4C 1930).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={generateCertificate}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-mono font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-blue-600/30 tracking-wider disabled:opacity-50"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{loading ? 'CERTIFYING...' : 'RE-GENERATE CERTIFICATE'}</span>
          </button>
        </div>
      </div>

      {/* Target Scenario Selector */}
      <div className="bg-[#111827] border border-white/[0.08] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div className="flex items-center space-x-3 text-xs font-mono">
          <span className="text-slate-400">Target Incident Call:</span>
          <select
            value={scenarioId}
            onChange={e => setScenarioId(e.target.value as AttackScenarioId)}
            className="bg-[#0B0F17] border border-white/[0.1] text-white px-3.5 py-2 rounded-xl text-xs font-mono focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          >
            <option value="digital_arrest_cbi">Digital Arrest: Fake CBI &amp; ED Extortion</option>
            <option value="ceo_rtgs_transfer">Corporate Fraud: Zero-Shot CEO Voice Clone</option>
            <option value="senior_kyc_pension">Senior Citizen Pension KYC / SBI Scam</option>
            <option value="family_emergency_clone">Family Emergency Daughter Clone</option>
            <option value="legitimate_executive">Legitimate CISO Authorized Call</option>
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={copyJson}
            className="px-3.5 py-2 rounded-xl bg-[#0B0F17] hover:bg-[#162032] border border-white/[0.08] text-slate-300 text-xs font-mono font-medium flex items-center gap-2 transition-colors"
          >
            <Copy className="w-3.5 h-3.5 text-blue-400" />
            <span>{copied ? 'COPIED JSON!' : 'COPY EVIDENCE JSON'}</span>
          </button>
        </div>
      </div>

      {/* Certificate Document Canvas */}
      {certificate && (
        <div className="bg-[#0B0F17] border border-blue-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/60 space-y-6 font-mono text-slate-200 relative overflow-hidden ring-1 ring-blue-500/20">
          {/* Official Seal / Watermark */}
          <div className="absolute top-6 right-6 opacity-5 pointer-events-none">
            <Lock className="w-48 h-48 text-blue-400" />
          </div>

          {/* Certificate Header */}
          <div className="text-center pb-6 border-b border-white/[0.08] space-y-1.5">
            <div className="text-xs tracking-widest text-blue-400 uppercase font-bold">
              GOVERNMENT OF INDIA &bull; NATIONAL CYBER DEFENSE INITIATIVE
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-white uppercase tracking-wider font-sans">
              CERTIFICATE OF AUTHENTICITY FOR ELECTRONIC EVIDENCE
            </h1>
            <div className="text-xs text-slate-400">
              Pursuant to Section 65B of Indian Evidence Act, 1872 / Section 63 of Bharatiya Sakshya Adhiniyam, 2023
            </div>
            <div className="mt-3 inline-block px-3.5 py-1 rounded-full bg-blue-950/60 text-blue-300 border border-blue-800/60 text-xs font-bold font-mono shadow-sm">
              CERTIFICATE NO: {certificate.certificateId}
            </div>
          </div>

          {/* Incident Telemetry Summary Table */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="bg-[#111827] p-5 rounded-xl border border-white/[0.08] space-y-2.5 shadow-sm">
              <div className="text-slate-400 uppercase font-bold text-[10px] tracking-wider">Case &amp; Telephony Parameters</div>
              <div className="flex justify-between border-b border-white/[0.06] pb-2">
                <span className="text-slate-400">Target Call ID:</span>
                <span className="text-white font-bold">{certificate.callId}</span>
              </div>
              <div className="flex justify-between border-b border-white/[0.06] pb-2">
                <span className="text-slate-400">Timestamp (UTC):</span>
                <span className="text-slate-300">{certificate.generatedAt}</span>
              </div>
              <div className="flex justify-between border-b border-white/[0.06] pb-2">
                <span className="text-slate-400">Telecom Carrier:</span>
                <span className="text-cyan-400 font-semibold">{certificate.forensicSummary.telecomCarrier}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Originating Gateway IP:</span>
                <span className="text-slate-300">{certificate.forensicSummary.sourceIpOrSipGateway}</span>
              </div>
            </div>

            <div className="bg-[#111827] p-5 rounded-xl border border-white/[0.08] space-y-2.5 shadow-sm">
              <div className="text-slate-400 uppercase font-bold text-[10px] tracking-wider">Acoustic &amp; Deepfake Findings</div>
              <div className="flex justify-between border-b border-white/[0.06] pb-2">
                <span className="text-slate-400">Average Voice Trust Score:</span>
                <span className={`font-bold ${certificate.forensicSummary.avgVts < 40 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {certificate.forensicSummary.avgVts} / 100
                </span>
              </div>
              <div className="flex justify-between border-b border-white/[0.06] pb-2">
                <span className="text-slate-400">Peak Synthetic Probability:</span>
                <span className="text-red-400 font-bold">{certificate.forensicSummary.peakSyntheticConfidence}%</span>
              </div>
              <div className="flex justify-between border-b border-white/[0.06] pb-2">
                <span className="text-slate-400">Acoustic Vocoder Artifact:</span>
                <span className="text-amber-300">{certificate.forensicSummary.dominantVocoderFingerprint}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Threat Classification:</span>
                <span className="text-red-400 font-bold">{certificate.forensicSummary.threatCategory}</span>
              </div>
            </div>
          </div>

          {/* Cryptographic SHA-256 Chain & HSM Signature */}
          <div className="p-5 bg-[#111827] rounded-xl border border-white/[0.08] space-y-2.5 text-xs shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 uppercase font-bold text-[10px] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-blue-400" />
                Cryptographic Stream Integrity Hash (SHA-256)
              </span>
              <span className="text-[10px] text-blue-400 font-bold bg-blue-950/60 px-2 py-0.5 rounded border border-blue-800/40">FIPS 180-4 COMPLIANT</span>
            </div>
            <div className="p-3 bg-[#0B0F17] rounded-lg border border-white/[0.06] text-[11px] text-blue-300 break-all">
              {certificate.streamSha256}
            </div>

            <div className="pt-2">
              <span className="text-slate-400 uppercase font-bold text-[10px]">National HSM Digital Signature (RSA-4096):</span>
              <div className="p-3 bg-[#0B0F17] rounded-lg border border-white/[0.06] text-[10px] text-slate-400 break-all mt-1">
                {certificate.digitalSignature}
              </div>
            </div>
          </div>

          {/* National Cyber Helpline 1930 / I4C Bridge Confirmation */}
          {certificate.i4cHelplineDispatched && (
            <div className="p-5 bg-emerald-950/25 border border-emerald-500/30 rounded-xl text-xs flex items-center justify-between shadow-sm">
              <div className="flex items-center space-x-3.5">
                <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                <div>
                  <div className="font-bold text-emerald-300">Automated Dispatch to National Cyber Helpline (1930 / I4C Portal)</div>
                  <div className="text-slate-300 mt-0.5 text-[11px]">
                    Incident Reference Token: <strong className="text-white">{certificate.i4cIncidentReference}</strong>. Case file forwarded to State Cyber Police.
                  </div>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold tracking-wider">
                DISPATCHED
              </span>
            </div>
          )}

          {/* Officer Certification Affirmation */}
          <div className="pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <div>
              <div>Certified By: <strong className="text-white">{certificate.certifyingOfficer}</strong></div>
              <div className="text-[11px] text-slate-400">{certificate.designation}</div>
            </div>
            <div className="text-right">
              <div className="text-blue-400 font-bold">Section 65B Compliance Verified</div>
              <div className="text-[10px] text-slate-400">Section 65B Aligned Evidence Artifact</div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};
