import React, { useState } from 'react';
import { Smartphone, Signal, SignalLow, SignalZero, WifiOff, Cpu, ShieldCheck, Languages, Map, Activity, Zap, Database, ServerCog, CheckCircle2, ArrowRight, Mic } from 'lucide-react';

export const RuralEdgeArchitecture: React.FC = () => {
  const [activePhase, setActivePhase] = useState<'phase1' | 'phase2' | 'phase3' | 'phase4'>('phase1');

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#0C1425] via-[#101b2a] to-[#0A1120] border border-emerald-500/20 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-mono font-bold tracking-wider">
                <WifiOff className="w-3.5 h-3.5 text-emerald-400" />
                OFFLINE-FIRST EDGE AI
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-mono font-bold">
                <SignalLow className="w-3.5 h-3.5 text-blue-400" />
                2G/3G RESILIENT
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[11px] font-mono">
                <Smartphone className="w-3.5 h-3.5" />
                TARGET: &lt;$100 ANDROID
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5 font-sans">
              Low-Bandwidth Rural & Edge Architecture
            </h1>
            <p className="text-slate-300 text-sm max-w-3xl leading-relaxed">
              Extending VoiceShield AI to the most vulnerable populations in rural India. Utilizing quantized ONNX/TFLite models for on-device inference, allowing real-time scam detection without internet, and SMS-based 1930 telemetry fallback.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Device Pipeline & Architecture */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-[#0F172A]/80 border border-white/[0.08] space-y-5">
            <h2 className="text-lg font-bold text-white font-sans flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-400" />
              On-Device Inference Pipeline (MediaTek/Unisoc)
            </h2>
            <p className="text-xs text-slate-400">
              Running sub-15MB quantized models locally on entry-level Android devices to analyze audio chunks in real-time, completely bypassing cloud round-trips.
            </p>
            
            <div className="p-5 rounded-xl bg-slate-900/90 border border-white/[0.06] flex flex-col space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-4 text-xs font-mono">
                <div className="flex flex-col items-center gap-2 w-full sm:w-auto">
                  <div className="w-12 h-12 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold border border-blue-500/40">
                    <Mic className="w-5 h-5" />
                  </div>
                  <span className="text-center text-slate-300">Telecom API<br/>Audio Buffer</span>
                </div>
                
                <ArrowRight className="w-5 h-5 text-slate-600 hidden sm:block" />
                <div className="w-1 sm:w-4 h-4 sm:h-1 border-l sm:border-t sm:border-l-0 border-slate-600 block sm:hidden"></div>

                <div className="flex flex-col items-center gap-2 w-full sm:w-auto">
                  <div className="w-12 h-12 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold border border-cyan-500/40">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <span className="text-center text-slate-300">INT8 TFLite<br/>AASIST-Nano</span>
                </div>
                
                <ArrowRight className="w-5 h-5 text-slate-600 hidden sm:block" />
                <div className="w-1 sm:w-4 h-4 sm:h-1 border-l sm:border-t sm:border-l-0 border-slate-600 block sm:hidden"></div>

                <div className="flex flex-col items-center gap-2 w-full sm:w-auto">
                  <div className="w-12 h-12 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold border border-indigo-500/40">
                    <Languages className="w-5 h-5" />
                  </div>
                  <span className="text-center text-slate-300">Tiny-Whisper<br/>Intent Tagger</span>
                </div>
                
                <ArrowRight className="w-5 h-5 text-slate-600 hidden sm:block" />
                <div className="w-1 sm:w-4 h-4 sm:h-1 border-l sm:border-t sm:border-l-0 border-slate-600 block sm:hidden"></div>

                <div className="flex flex-col items-center gap-2 w-full sm:w-auto">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold border border-emerald-500/40">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="text-center text-slate-300">Local VTS<br/>Engine</span>
                </div>
              </div>
              
              <div className="mt-4 p-4 rounded-xl bg-black/40 border border-white/[0.04] grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <div className="space-y-1">
                   <span className="text-[10px] text-slate-500 uppercase">Memory Footprint</span>
                   <div className="font-mono text-sm text-emerald-400 font-bold">&lt; 28 MB RAM</div>
                 </div>
                 <div className="space-y-1">
                   <span className="text-[10px] text-slate-500 uppercase">Inference Time (Snapdragon 4 Gen 1)</span>
                   <div className="font-mono text-sm text-cyan-400 font-bold">142 ms / frame</div>
                 </div>
              </div>
            </div>
          </div>
          
          <div className="p-6 rounded-2xl bg-[#0F172A]/80 border border-white/[0.08] space-y-5">
            <h2 className="text-lg font-bold text-white font-sans flex items-center gap-2">
              <SignalLow className="w-5 h-5 text-emerald-400" />
              Hybrid 2G/3G Telemetry & SMS Fallback
            </h2>
            <p className="text-xs text-slate-400">
              When internet connectivity is absent or unstable (2G edge areas), local threat detections trigger encrypted SMS payloads to the I4C 1930 portal instead of HTTPS APIs.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-900/60 border border-emerald-500/20 space-y-2">
                 <div className="flex items-center justify-between">
                   <span className="text-xs font-mono font-bold text-emerald-400">ONLINE (4G/5G)</span>
                   <Signal className="w-4 h-4 text-emerald-400" />
                 </div>
                 <ul className="space-y-1.5 mt-2">
                   <li className="text-[11px] text-slate-300 flex items-start gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Full Audio Vector Sync</li>
                   <li className="text-[11px] text-slate-300 flex items-start gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Cloud VTS Verification</li>
                   <li className="text-[11px] text-slate-300 flex items-start gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> OTA Model Updates</li>
                 </ul>
              </div>
              
              <div className="p-4 rounded-xl bg-slate-900/60 border border-amber-500/20 space-y-2">
                 <div className="flex items-center justify-between">
                   <span className="text-xs font-mono font-bold text-amber-400">OFFLINE (Zero / 2G)</span>
                   <SignalZero className="w-4 h-4 text-amber-400" />
                 </div>
                 <ul className="space-y-1.5 mt-2">
                   <li className="text-[11px] text-slate-300 flex items-start gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Local Intent / Clone Detection</li>
                   <li className="text-[11px] text-slate-300 flex items-start gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Color-Coded UX Alerts (Red/Green)</li>
                   <li className="text-[11px] text-slate-300 flex items-start gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Encrypted SMS to 1930 Portal</li>
                 </ul>
              </div>
            </div>
            
            <div className="p-4 rounded-xl bg-black/40 border border-white/[0.06]">
              <span className="text-[10px] text-slate-400 font-mono block mb-1">Example Encrypted SMS Payload (Base64 + AES-128):</span>
              <code className="text-[10px] text-emerald-300 font-mono break-all">
                VS1930|v1|38291|T:DA|C:94|HASH:8f4a9b2c|SIG:xk9Qp...
              </code>
            </div>
          </div>
        </div>

        {/* Right: Implementation Roadmap */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-[#0F172A]/80 border border-white/[0.08] space-y-6">
             <div>
                <h2 className="text-lg font-bold text-white font-sans flex items-center gap-2">
                  <Map className="w-5 h-5 text-cyan-400" />
                  Rural Implementation Roadmap
                </h2>
                <p className="text-xs text-slate-400">
                  Phased deployment strategy for penetrating low-tier devices in rural demographics.
                </p>
             </div>
             
             <div className="space-y-3">
               {[
                 { id: 'phase1', title: 'Phase 1: Model Pruning', desc: 'Quantizing AASIST & Whisper variants to INT8. Target APK size < 15MB for low-end device compatibility.', icon: <Zap className="w-4 h-4" /> },
                 { id: 'phase2', title: 'Phase 2: Hybrid Offline Engine', desc: 'Implementing the TFLite runtime in Android Service layer. Creating the SMS fallback gateway for 1930.', icon: <Database className="w-4 h-4" /> },
                 { id: 'phase3', title: 'Phase 3: Battery & Heat Ops', desc: 'Wake-word style activation (only triggers analysis on suspicious keywords) to save battery on MediaTek chips.', icon: <Activity className="w-4 h-4" /> },
                 { id: 'phase4', title: 'Phase 4: Rural UX/UI', desc: 'Voice-first UX, zero-literacy interfaces. High-contrast color alerts instead of complex text readings.', icon: <Languages className="w-4 h-4" /> }
               ].map((phase) => (
                 <button
                   key={phase.id}
                   onClick={() => setActivePhase(phase.id as any)}
                   className={`w-full text-left p-4 rounded-xl transition-all border flex items-start gap-4 ${
                     activePhase === phase.id
                       ? 'bg-blue-600/20 border-blue-500/50 shadow-md'
                       : 'bg-slate-900/50 border-white/[0.06] hover:bg-slate-800'
                   }`}
                 >
                   <div className={`mt-1 p-2 rounded-lg ${activePhase === phase.id ? 'bg-blue-500 text-white' : 'bg-white/[0.04] text-slate-400'}`}>
                     {phase.icon}
                   </div>
                   <div>
                     <h4 className={`text-sm font-bold ${activePhase === phase.id ? 'text-blue-300' : 'text-slate-200'}`}>
                       {phase.title}
                     </h4>
                     <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                       {phase.desc}
                     </p>
                   </div>
                 </button>
               ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
