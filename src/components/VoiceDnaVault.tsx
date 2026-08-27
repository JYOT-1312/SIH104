import React, { useState, useEffect } from 'react';
import { VoiceDNAProfile } from '../types/index';
import { Database, Plus, ShieldCheck, UserCheck, Key, RefreshCw, Radio, CheckCircle, Fingerprint, Layers } from 'lucide-react';

export const VoiceDnaVault: React.FC = () => {
  const [profiles, setProfiles] = useState<VoiceDNAProfile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<VoiceDNAProfile | null>(null);
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form State
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState('');
  const [formOrg, setFormOrg] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formLanguage, setFormLanguage] = useState('English & Hindi');

  const fetchProfiles = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/voiceprints');
      const ct = res.headers.get('content-type');
      if (res.ok && ct && ct.includes('application/json')) {
        const data = await res.json();
        if (data?.profiles) {
          setProfiles(data.profiles);
          if (!selectedProfile && data.profiles.length > 0) {
            setSelectedProfile(data.profiles[0]);
          }
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formPhone) return;

    try {
      const res = await fetch('/api/voiceprints/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName,
          role: formRole || 'Executive Member',
          organization: formOrg || 'National Security Board',
          phoneNumber: formPhone,
          languageProfiles: formLanguage.split(',').map(s => s.trim()),
        }),
      });

      const ct = res.headers.get('content-type');
      if (res.ok && ct && ct.includes('application/json')) {
        await res.json();
        setIsEnrollModalOpen(false);
        setFormName('');
        setFormRole('');
        setFormOrg('');
        setFormPhone('');
        fetchProfiles();
      }
    } catch (err) {
      console.error('Enrollment error:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-[#111827] border border-white/[0.08] rounded-xl p-5 shadow-xl shadow-black/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm shadow-blue-500/50"></span>
            <h2 className="text-lg font-bold text-slate-100 font-sans tracking-tight">
              Voice DNA Biometrics Vault (ECAPA-TDNN 192-Dim Embeddings)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Cryptographic storage of enrolled speaker acoustic identities. Zero-knowledge vector comparison prevents caller impersonation even if physical SIM card is cloned.
          </p>
        </div>

        <button
          onClick={() => setIsEnrollModalOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-mono font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-blue-600/30 tracking-wider"
        >
          <Plus className="w-4 h-4" />
          <span>ENROLL NEW VOICE DNA</span>
        </button>
      </div>

      {/* Profiles & Vector Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left List of Enrolled Profiles */}
        <div className="lg:col-span-5 space-y-3">
          <div className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>Enrolled Executive &amp; VIP Voiceprints</span>
            <span className="bg-blue-950/60 text-blue-300 border border-blue-800/60 px-2 py-0.5 rounded-md font-mono text-[10px]">{profiles.length} ACTIVE</span>
          </div>

          {profiles.map(p => (
            <div
              key={p.id}
              onClick={() => setSelectedProfile(p)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                selectedProfile?.id === p.id
                  ? 'bg-blue-600/15 border-blue-500/50 shadow-md text-blue-100 ring-1 ring-blue-500/30'
                  : 'bg-[#111827] border-white/[0.08] hover:bg-[#162032] hover:border-white/[0.15]'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-100 font-sans">{p.name}</h3>
                  <div className="text-xs text-slate-400 font-mono mt-0.5">{p.role}</div>
                  <div className="text-xs text-slate-500">{p.organization}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-mono font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  {p.qualityScore}% MATCH
                </span>
              </div>

              <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono text-slate-400">
                <span>{p.phoneNumber}</span>
                <span>{new Date(p.enrolledAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Right Detail Vector Inspector */}
        <div className="lg:col-span-7 space-y-6">
          {selectedProfile ? (
            <div className="bg-[#111827] border border-white/[0.08] rounded-xl p-6 shadow-xl shadow-black/40 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
                <div>
                  <h3 className="text-lg font-bold text-white font-sans">{selectedProfile.name}</h3>
                  <div className="text-xs text-slate-400 font-mono mt-0.5">{selectedProfile.phoneNumber} | {selectedProfile.organization}</div>
                </div>
                <div className="text-right font-mono text-xs text-blue-400 bg-blue-950/40 p-2.5 rounded-xl border border-blue-800/40">
                  <div className="font-bold">EER Calibration: 0.68%</div>
                  <div className="text-[10px] text-slate-400">ECAPA-TDNN Active</div>
                </div>
              </div>

              {/* 192-Dim Embedding Slice Visualizer */}
              <div>
                <h4 className="text-xs font-mono font-semibold text-slate-200 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-blue-400" />
                  192-Dimensional Latent Embedding Representation
                </h4>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 p-3.5 bg-[#0B0F17] rounded-xl border border-white/[0.08] font-mono text-[11px]">
                  {selectedProfile.embeddingVectorPreview.map((val, idx) => (
                    <div key={idx} className="p-2 bg-[#111827] rounded-lg border border-white/[0.06] text-center shadow-xs">
                      <div className="text-[9px] text-slate-500">D-{idx + 1}</div>
                      <div className={val >= 0 ? 'text-blue-400 font-bold' : 'text-cyan-400 font-bold'}>
                        {val > 0 ? `+${val}` : val}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                  Cosine distance evaluates live incoming speech frames against this latent subspace vector in &lt;8 milliseconds.
                </p>
              </div>

              {/* Acoustic Formant & Pitch Boundaries */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-[#0B0F17] rounded-xl border border-white/[0.08] space-y-1 text-xs font-mono">
                  <div className="text-slate-400">Fundamental Pitch Range:</div>
                  <div className="text-base font-bold text-slate-100">
                    {selectedProfile.pitchRangeHz[0]} Hz - {selectedProfile.pitchRangeHz[1]} Hz
                  </div>
                  <div className="text-[10px] text-slate-500">Vocal Cord Natural Bandwidth</div>
                </div>

                <div className="p-4 bg-[#0B0F17] rounded-xl border border-white/[0.08] space-y-1 text-xs font-mono">
                  <div className="text-slate-400">Formant Center Frequencies:</div>
                  <div className="text-base font-bold text-blue-400">
                    {selectedProfile.formantCenterFrequencies.join(', ')} Hz
                  </div>
                  <div className="text-[10px] text-slate-500">F1, F2, F3, F4 Resonances</div>
                </div>
              </div>

              {/* Cryptographic SHA-256 Biometric Ledger Hash */}
              <div className="p-4 bg-[#0B0F17] rounded-xl border border-white/[0.08] space-y-1.5">
                <div className="text-xs font-mono text-slate-400">Cryptographic Biometric Hash (SHA-256):</div>
                <div className="text-[11px] font-mono text-slate-300 break-all bg-[#111827] p-2.5 rounded-lg border border-white/[0.06]">
                  {selectedProfile.biometricHash}
                </div>
              </div>

            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 bg-[#111827] rounded-xl border border-white/[0.08]">
              Select a Voice DNA profile to inspect latent vector coordinates.
            </div>
          )}
        </div>

      </div>

      {/* Enrollment Modal */}
      {isEnrollModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-white/[0.12] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white font-mono flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-400" />
              Enroll New Executive Voice DNA
            </h3>

            <form onSubmit={handleEnroll} className="space-y-3.5">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g. Dr. Rajesh Kothari"
                  className="w-full bg-[#0B0F17] border border-white/[0.1] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Role / Designation</label>
                <input
                  type="text"
                  value={formRole}
                  onChange={e => setFormRole(e.target.value)}
                  placeholder="e.g. Managing Director / CISO"
                  className="w-full bg-[#0B0F17] border border-white/[0.1] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Organization</label>
                <input
                  type="text"
                  value={formOrg}
                  onChange={e => setFormOrg(e.target.value)}
                  placeholder="e.g. Defense Research & Cyber Command"
                  className="w-full bg-[#0B0F17] border border-white/[0.1] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Phone Number (STIR/SHAKEN Bound)</label>
                <input
                  type="text"
                  required
                  value={formPhone}
                  onChange={e => setFormPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full bg-[#0B0F17] border border-white/[0.1] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Language &amp; Dialect Profiles</label>
                <input
                  type="text"
                  value={formLanguage}
                  onChange={e => setFormLanguage(e.target.value)}
                  placeholder="e.g. English, Hindi, Gujarati"
                  className="w-full bg-[#0B0F17] border border-white/[0.1] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEnrollModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#0B0F17] text-slate-300 text-xs font-mono font-semibold hover:bg-[#162032] border border-white/[0.08]"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-semibold tracking-wider shadow-lg shadow-blue-600/30"
                >
                  GENERATE &amp; STORE VOICE DNA
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
