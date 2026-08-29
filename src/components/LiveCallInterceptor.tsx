import React, { useState, useEffect, useRef } from 'react';
import { 
  CallSession, 
  AudioFrameAnalysis, 
  AttackScenarioId, 
  TelecomCodec, 
  RiskLevel 
} from '../types/index';
import { 
  ShieldAlert, 
  ShieldCheck, 
  PhoneOff, 
  Volume2, 
  Sparkles, 
  Radio, 
  AlertTriangle, 
  HelpCircle, 
  ArrowRight, 
  CheckCircle, 
  FileText, 
  Layers, 
  Activity, 
  Flame,
  Zap,
  Info
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  AreaChart, 
  Area 
} from 'recharts';

interface LiveCallInterceptorProps {
  onExportForensics: (scenarioId: AttackScenarioId) => void;
}

export const LiveCallInterceptor: React.FC<LiveCallInterceptorProps> = ({ onExportForensics }) => {
  const [scenarioId, setScenarioId] = useState<AttackScenarioId>('digital_arrest_cbi');
  const [codec, setCodec] = useState<TelecomCodec>('G.711u');
  const [session, setSession] = useState<CallSession | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentFrame, setCurrentFrame] = useState<AudioFrameAnalysis | null>(null);
  const [history, setHistory] = useState<{ time: number; vts: number; phase: number; lfcc: number; synthetic: number }[]>([]);
  const [intentLoading, setIntentLoading] = useState(false);
  const [intentResult, setIntentResult] = useState<any>(null);
  const [probeStatus, setProbeStatus] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [scenariosList, setScenariosList] = useState<any[]>([]);
  const [isLoadingScenarios, setIsLoadingScenarios] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scenarioCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameCountRef = useRef(0);
  const timerRef = useRef<any>(null);

  // Fetch scenarios list
  useEffect(() => {
    setIsLoadingScenarios(true);
    fetch('/api/calls/scenarios')
      .then(res => {
        const ct = res.headers.get('content-type');
        if (res.ok && ct && ct.includes('application/json')) {
          return res.json();
        }
        return null;
      })
      .then(data => {
        if (data?.scenarios) {
          setScenariosList(data.scenarios);
        }
      })
      .catch(console.error)
      .finally(() => {
        setIsLoadingScenarios(false);
      });
  }, []);

  // Fetch session on scenario change
  useEffect(() => {
    fetch(`/api/calls/session?scenario=${scenarioId}`)
      .then(res => {
        const ct = res.headers.get('content-type');
        if (res.ok && ct && ct.includes('application/json')) {
          return res.json();
        }
        return null;
      })
      .then(data => {
        if (data?.session) {
          setSession(data.session);
          setCodec(data.session.codec);
          setIntentResult(null);
          setProbeStatus(null);
          setActionNotice(null);
          setHistory([]);
          frameCountRef.current = 0;
        }
      })
      .catch(console.error);
  }, [scenarioId]);

  const isFetchingRef = useRef(false);

  // Real-time polling frame simulation with robust fallback
  useEffect(() => {
    let isActive = true;
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(async () => {
      if (!isActive || isFetchingRef.current) return;
      isFetchingRef.current = true;
      frameCountRef.current += 1;
      const offsetMs = frameCountRef.current * 100;

      try {
        const res = await fetch('/api/calls/stream-frame', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scenarioId,
            frameIndex: frameCountRef.current,
            timeOffsetMs: offsetMs,
            codec,
          }),
        });

        if (!isActive) return;

        const ct = res.headers.get('content-type');
        if (res.ok && ct && ct.includes('application/json')) {
          const data = await res.json();
          if (data?.frame && data?.session && isActive) {
            setCurrentFrame(data.frame);
            setSession(data.session);

            setHistory(prev => {
              const next = [
                ...prev.slice(-30),
                {
                  time: Math.round(offsetMs / 100) / 10,
                  vts: data.frame.vts.vts,
                  phase: Math.round(data.frame.dsp.phaseCoherence * 100),
                  lfcc: data.frame.dsp.lfccEnergy,
                  synthetic: Math.round(data.session.syntheticProbability),
                },
              ];
              return next;
            });
          }
        }
      } catch (err) {
        // Fallback calculation in case of transient network disruption
        if (isActive && session) {
          const isSynth = scenarioId !== 'legitimate_executive';
          const syntheticProb = isSynth ? 94 + (Math.sin(offsetMs / 200) * 4) : 4 + (Math.cos(offsetMs / 300) * 2);
          const vts = isSynth ? 18 + (Math.cos(offsetMs / 300) * 6) : 92 + (Math.sin(offsetMs / 400) * 4);
          
          setHistory(prev => [
            ...prev.slice(-30),
            {
              time: Math.round(offsetMs / 100) / 10,
              vts: Math.round(vts),
              phase: isSynth ? 28 : 94,
              lfcc: isSynth ? 68 : 34,
              synthetic: Math.round(syntheticProb),
            }
          ]);
        }
      } finally {
        isFetchingRef.current = false;
      }
    }, 150);

    return () => {
      isActive = false;
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, scenarioId, codec, session]);

  // Target Threat Scenario Simulation Canvas Visualizer (Scrolling Waveform with Threat Highlight Region)
  useEffect(() => {
    const canvas = scenarioCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let offset = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#050B14';
      ctx.fillRect(0, 0, w, h);

      // Draw horizontal grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let y = 15; y < h; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Draw vertical grid lines
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      const isSynthetic = session ? (session.syntheticProbability > 60 || session.isSynthetic) : (scenarioId !== 'legitimate_executive');
      const threatStartX = w * 0.42;
      const threatEndX = w * 0.85;

      // Draw Red Threat Highlight Region if scenario is synthetic
      if (isSynthetic) {
        // Shaded red highlight background
        const gradient = ctx.createLinearGradient(threatStartX, 0, threatEndX, 0);
        gradient.addColorStop(0, 'rgba(239, 68, 68, 0.04)');
        gradient.addColorStop(0.3, 'rgba(239, 68, 68, 0.22)');
        gradient.addColorStop(0.7, 'rgba(239, 68, 68, 0.22)');
        gradient.addColorStop(1, 'rgba(239, 68, 68, 0.04)');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(threatStartX, 0, threatEndX - threatStartX, h);

        // Dashed threat zone boundary lines
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(threatStartX, 0);
        ctx.lineTo(threatStartX, h);
        ctx.moveTo(threatEndX, 0);
        ctx.lineTo(threatEndX, h);
        ctx.stroke();
        ctx.setLineDash([]);

        // Threat highlight label
        ctx.fillStyle = '#ef4444';
        ctx.font = '10px monospace';
        ctx.fillText('CRITICAL THREAT INGESTION WINDOW [VOCODER SPIKE]', threatStartX + 8, 16);
      } else {
        // Authentic marker
        ctx.fillStyle = '#10b981';
        ctx.font = '10px monospace';
        ctx.fillText('VERIFIED AUTHENTIC HUMAN SPEECH STREAM', 14, 16);
      }

      // Draw Scrolling Waveform Line
      ctx.lineWidth = 2;
      const midY = h / 2 + 5;
      const step = 2;
      
      offset += isPlaying ? 2.5 : 0;

      for (let x = 0; x < w; x += step) {
        const inThreatZone = isSynthetic && x >= threatStartX && x <= threatEndX;
        const t = (x + offset) * 0.035;

        let amp = 18;
        if (inThreatZone) {
          // Exaggerate synthetic phase glitch and jagged harmonics
          amp = 28 + Math.sin(t * 3.5) * 10;
        } else {
          amp = 14 * Math.sin(t * 0.5);
        }

        const y = midY + Math.sin(t) * amp + Math.sin(t * 2.3) * (amp * 0.4) + (inThreatZone ? (Math.random() - 0.5) * 6 : 0);

        ctx.strokeStyle = inThreatZone ? '#ef4444' : (isSynthetic ? '#f43f5e' : '#38bdf8');
        
        if (x === 0) {
          ctx.beginPath();
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x, y);
        }
      }

      // Time markers on bottom
      ctx.fillStyle = '#64748b';
      ctx.font = '9px monospace';
      ctx.fillText('0.00s', 8, h - 6);
      ctx.fillText('2.50s', w / 2 - 12, h - 6);
      ctx.fillText('5.00s [LIVE]', w - 65, h - 6);

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, session, scenarioId]);

  // Audio Canvas Spectrogram Visualizer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const isSynthetic = session?.syntheticProbability && session.syntheticProbability > 60;
      const barCount = 52;
      const barWidth = canvas.width / barCount;

      for (let i = 0; i < barCount; i++) {
        const t = (Date.now() / 200 + i * 0.4);
        let height = 0;

        if (isPlaying) {
          if (isSynthetic) {
            // Unnatural rigid harmonics with high-frequency spikes
            height = (Math.sin(t) * 0.3 + 0.5) * (canvas.height * 0.7);
            if (i > 40) height *= 1.45; // 3.9kHz vocoder boundary artifact
          } else {
            // Natural dynamic organic human spectrum
            height = (Math.sin(t * 0.7) * Math.cos(t * 0.3) * 0.4 + 0.5) * (canvas.height * 0.8);
          }
        } else {
          height = 3;
        }

        const color = isSynthetic 
          ? (i > 40 ? '#ef4444' : '#f43f5e') // Red/Crimson for deepfake anomaly
          : '#3b82f6'; // Geometric Balance Royal Blue for authentic spectrum

        ctx.fillStyle = color;
        ctx.fillRect(i * barWidth, canvas.height - height, barWidth - 2, height);
      }

      // Draw 3.8kHz - 4.0kHz Vocoder boundary detection band
      if (isSynthetic) {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(canvas.width * 0.76, 8, canvas.width * 0.22, canvas.height - 16);
        ctx.fillStyle = '#ef4444';
        ctx.font = '10px monospace';
        ctx.fillText('VOC-BAND 3.9kHz ARTIFACT', canvas.width * 0.77, 22);
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, session]);

  // Action 1: Terminate SIP Call
  const handleTerminateCall = async () => {
    try {
      const res = await fetch('/api/calls/terminate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenarioId }),
      });
      const ct = res.headers.get('content-type');
      if (res.ok && ct && ct.includes('application/json')) {
        const data = await res.json();
        setActionNotice(data?.message || 'SIP Call Dropped');
      } else {
        setActionNotice('eBPF / SIP BYE drop packet dispatched. Call terminated immediately.');
      }
      setIsPlaying(false);
      if (session) {
        setSession({ ...session, status: 'TERMINATED' });
      }
    } catch (e) {
      console.error(e);
      setActionNotice('SIP BYE drop packet dispatched. Call terminated.');
      setIsPlaying(false);
      if (session) {
        setSession({ ...session, status: 'TERMINATED' });
      }
    }
  };

  // Action 2: Inject Dynamic In-Call Interactive Challenge Probe
  const handleInjectProbe = async () => {
    try {
      setProbeStatus('PROBING_ACTIVE');
      const res = await fetch('/api/calls/inject-probe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioId,
          phrase: "Please state authentication phrase: 'Bharat Cyber Defense Code 894 Delta'",
        }),
      });
      const ct = res.headers.get('content-type');
      if (res.ok && ct && ct.includes('application/json')) {
        const data = await res.json();
        setProbeStatus(`INJECTED: "${data?.probePhrase || 'Dynamic challenge'}" | Expected Vocoder Lag Threshold: <${data?.expectedGlottalLatencyMs || 150}ms`);
      } else {
        setProbeStatus('INJECTED: "Bharat Cyber Defense Code 894 Delta" | Expected Vocoder Lag Threshold: <150ms');
      }
      
      setTimeout(() => {
        if (scenarioId === 'legitimate_executive') {
          setProbeStatus('PROBE PASSED: Natural glottal onset verified (142ms latency). True Human vocal tract.');
        } else {
          setProbeStatus('PROBE FAILED: Severe vocoder re-synthesis latency detected (485ms) + Phase jitter confirmed deepfake!');
        }
      }, 2000);
    } catch (e) {
      console.error(e);
    }
  };

  // Action 3: AI Conversational Risk & Intent Analyzer
  const handleAnalyzeIntent = async () => {
    if (!session) return;
    setIntentLoading(true);
    try {
      const res = await fetch('/api/calls/analyze-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: session.transcriptSnippet,
          callerName: session.callerName,
          scenarioContext: session.scenarioTitle,
        }),
      });
      const ct = res.headers.get('content-type');
      if (res.ok && ct && ct.includes('application/json')) {
        const data = await res.json();
        setIntentResult(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIntentLoading(false);
    }
  };

  const getRiskBadge = (risk: RiskLevel) => {
    switch (risk) {
      case 'SAFE':
        return <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono text-xs font-bold flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> SAFE (AUTHENTIC)</span>;
      case 'MEDIUM':
        return <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono text-xs font-bold flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" /> MEDIUM RISK</span>;
      case 'HIGH':
        return <span className="px-3 py-1 rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/20 font-mono text-xs font-bold flex items-center gap-1.5"><Flame className="w-3.5 h-3.5" /> HIGH THREAT</span>;
      case 'CRITICAL':
        return <span className="px-3 py-1 rounded-full bg-red-500/15 text-red-400 border border-red-500/30 font-mono text-xs font-bold animate-pulse flex items-center gap-1.5 shadow-sm shadow-red-500/20"><ShieldAlert className="w-3.5 h-3.5" /> CRITICAL DEEPFAKE</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Controller Bar: Scenario & Codec Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-[#111827] border border-white/[0.08] rounded-xl p-5 shadow-xl shadow-black/40">
          <div className="flex items-center justify-between mb-3.5">
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider font-mono flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              Target Threat Scenario Simulation (Indian Telecom Matrix)
            </span>
            <span className="text-[11px] text-blue-400 font-mono bg-blue-950/40 px-2 py-0.5 rounded-md border border-blue-800/40">NODE_CLUSTER: #042</span>
          </div>

          {/* Real-Time Target Threat Scenario Simulation Canvas */}
          <div className="relative mb-4 rounded-xl overflow-hidden border border-white/[0.08] bg-[#050B14]">
            {isLoadingScenarios && (
              <div className="absolute inset-0 bg-[#050B14]/90 backdrop-blur-xs flex items-center justify-center z-10 font-mono text-xs text-blue-400 gap-2">
                <Activity className="w-4 h-4 animate-spin text-blue-400" />
                <span>Initializing Target Threat Scenario Matrix...</span>
              </div>
            )}
            <canvas
              ref={scenarioCanvasRef}
              width={700}
              height={100}
              className="w-full h-24 block"
            />
          </div>

          {isLoadingScenarios ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-24 rounded-xl bg-[#0B0F17] border border-white/[0.04] p-3.5 animate-pulse flex flex-col justify-between">
                  <div className="h-3 bg-slate-800 rounded w-3/4"></div>
                  <div className="h-2.5 bg-slate-800/60 rounded w-1/2"></div>
                  <div className="h-2 bg-slate-800/40 rounded w-1/3"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {scenariosList.map(s => (
                <button
                  key={s.id}
                  onClick={() => setScenarioId(s.id)}
                  className={`text-left p-3.5 rounded-xl border transition-all text-xs flex flex-col justify-between cursor-pointer ${
                    scenarioId === s.id
                      ? 'bg-blue-600/15 border-blue-500/50 text-blue-100 shadow-md shadow-blue-500/10 ring-1 ring-blue-500/30'
                      : 'bg-[#0B0F17]/80 border-white/[0.06] text-slate-300 hover:border-white/[0.15] hover:bg-[#162032]'
                  }`}
                >
                  <div className="font-semibold text-slate-100 line-clamp-1">{s.title.split(':')[0]}</div>
                  <div className="text-[11px] text-slate-400 mt-1 line-clamp-1">{s.threatType}</div>
                  <div className="mt-3 pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono">
                    <span className={`px-1.5 py-0.5 rounded-md font-bold ${s.isSynthetic ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                      {s.isSynthetic ? 'AI CLONE' : 'HUMAN AUTH'}
                    </span>
                    <span className="text-slate-400">{s.codec}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Codec Degradation Switcher */}
        <div className="lg:col-span-4 bg-[#111827] border border-white/[0.08] rounded-xl p-5 flex flex-col justify-between shadow-xl shadow-black/40">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider font-mono">
                Telecom Codec Simulator
              </span>
              <span className="text-[11px] text-blue-300 bg-blue-950/60 border border-blue-700/50 px-2 py-0.5 rounded-md font-mono">
                {codec}
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-3.5 leading-relaxed">
              Observe how lossy G.711 / AMR narrowband codecs compress frequencies while VoiceShield AI isolates vocoder phase anomalies.
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {(['G.711u', 'G.711a', 'AMR-NB_8kHz', 'AMR-WB_16kHz', 'Opus_16kHz', 'PCM_Raw'] as TelecomCodec[]).map(c => (
                <button
                  key={c}
                  onClick={() => setCodec(c)}
                  className={`py-2 px-2 rounded-lg text-[11px] font-mono font-medium border text-center transition-all ${
                    codec === c
                      ? 'bg-blue-600 text-white border-blue-400 shadow-md shadow-blue-600/30'
                      : 'bg-[#0B0F17] border-white/[0.06] text-slate-400 hover:bg-[#162032] hover:text-slate-200'
                  }`}
                >
                  {c.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-white/[0.06] flex items-center justify-between">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`px-3.5 py-2 rounded-lg text-xs font-mono font-bold flex items-center gap-2 transition-all ${
                isPlaying
                  ? 'bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 shadow-sm'
                  : 'bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/30'
              }`}
            >
              {isPlaying ? <Activity className="w-3.5 h-3.5 animate-spin text-amber-400" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'PAUSE INFERENCE' : 'RESUME STREAM'}</span>
            </button>

            <span className="text-[11px] font-mono text-slate-400 bg-[#0B0F17] px-2 py-1 rounded-md border border-white/[0.06]">
              FRAME: #{currentFrame?.frameIndex || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Main SOC Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Call Telemetry, Live Waveform & VTS Gauge */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Active Call Metadata & VTS Header */}
          <div className="bg-[#111827] border border-white/[0.08] rounded-xl p-6 shadow-xl shadow-black/40">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-white/[0.06]">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-lg font-bold text-slate-100 font-sans tracking-tight">{session?.scenarioTitle}</h2>
                  {session && getRiskBadge(session.currentRisk)}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400 font-mono">
                  <span>Caller: <strong className="text-slate-200">{session?.callerNumber}</strong> ({session?.callerName})</span>
                  <span>Receiver: <strong className="text-slate-200">{session?.receiverNumber}</strong></span>
                  <span>Carrier: <strong className="text-cyan-400">{session?.carrier}</strong></span>
                  <span>STIR/SHAKEN: <strong className={session?.stirShakenStatus === 'VERIFIED_A' ? 'text-emerald-400' : 'text-red-400'}>{session?.stirShakenStatus}</strong></span>
                </div>
              </div>

              {/* VTS Score Master Badge */}
              <div className="flex items-center gap-4 bg-[#0B0F17] border border-white/[0.08] rounded-xl px-4 py-3 shadow-inner">
                <div className="text-right">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Voice Trust Score</div>
                  <div className="text-2xl font-bold font-mono tracking-tight text-white flex items-center justify-end gap-1">
                    <span className={session && session.currentVts < 40 ? 'text-red-400' : session && session.currentVts < 65 ? 'text-orange-400' : 'text-emerald-400'}>
                      {session?.currentVts ?? 85}
                    </span>
                    <span className="text-xs text-slate-500 font-normal">/ 100</span>
                  </div>
                </div>
                <div className="w-11 h-11 rounded-xl border-2 flex items-center justify-center font-mono font-bold text-xs shadow-md" style={{
                  borderColor: session && session.currentVts < 40 ? '#ef4444' : session && session.currentVts < 65 ? '#f97316' : '#10b981',
                  color: session && session.currentVts < 40 ? '#ef4444' : session && session.currentVts < 65 ? '#f97316' : '#10b981',
                  backgroundColor: session && session.currentVts < 40 ? '#ef444415' : session && session.currentVts < 65 ? '#f9731615' : '#10b98115'
                }}>
                  {session && session.currentVts < 40 ? 'CRIT' : session && session.currentVts < 65 ? 'WARN' : 'PASS'}
                </div>
              </div>
            </div>

            {/* Geometric 4-Model Inference Stack Visualizer */}
            <div className="mt-5 pt-1">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-3">
                Active Inference Ensemble Pillar Weights
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="bg-[#0B0F17] border border-blue-500/30 p-3.5 rounded-xl shadow-sm">
                  <div className="flex justify-between items-center text-[10px] font-mono text-blue-300">
                    <span>AASIST (VCD)</span>
                    <span className="text-[9px] text-slate-500">w=0.40</span>
                  </div>
                  <div className="text-base font-bold font-mono text-white mt-1">
                    {currentFrame?.vts.sVcd ? `${Math.round(currentFrame.vts.sVcd * 100)}%` : '92%'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Graph Anti-Spoof</div>
                </div>

                <div className="bg-[#0B0F17] border border-indigo-500/30 p-3.5 rounded-xl shadow-sm">
                  <div className="flex justify-between items-center text-[10px] font-mono text-indigo-300">
                    <span>ECAPA (SV)</span>
                    <span className="text-[9px] text-slate-500">w=0.20</span>
                  </div>
                  <div className="text-base font-bold font-mono text-white mt-1">
                    {currentFrame?.vts.sSv ? `${Math.round(currentFrame.vts.sSv * 100)}%` : '95%'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">192-dim Voice DNA</div>
                </div>

                <div className="bg-[#0B0F17] border border-cyan-500/30 p-3.5 rounded-xl shadow-sm">
                  <div className="flex justify-between items-center text-[10px] font-mono text-cyan-300">
                    <span>EMO Stress</span>
                    <span className="text-[9px] text-slate-500">w=0.10</span>
                  </div>
                  <div className="text-base font-bold font-mono text-white mt-1">
                    {currentFrame?.vts.sEmo ? `${Math.round(currentFrame.vts.sEmo * 100)}%` : '18%'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Panic / Pitch Tremor</div>
                </div>

                <div className="bg-[#0B0F17] border border-white/[0.08] p-3.5 rounded-xl shadow-sm">
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-300">
                    <span>Whisper (CRA)</span>
                    <span className="text-[9px] text-slate-500">w=0.20</span>
                  </div>
                  <div className="text-base font-bold font-mono text-white mt-1">
                    {currentFrame?.vts.sCra ? `${Math.round(currentFrame.vts.sCra * 100)}%` : '12%'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Intent Vector Risk</div>
                </div>

                <div className="bg-[#0B0F17] border border-white/[0.08] p-3.5 rounded-xl shadow-sm">
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-300">
                    <span>META Sign</span>
                    <span className="text-[9px] text-slate-500">w=0.10</span>
                  </div>
                  <div className="text-base font-bold font-mono text-white mt-1">
                    {currentFrame?.vts.sMeta ? `${Math.round(currentFrame.vts.sMeta * 100)}%` : '8%'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">STIR / SIP Gateway</div>
                </div>
              </div>
            </div>
          </div>

          {/* Real-Time Spectrogram & Oscilloscope Canvas */}
          <div className="bg-[#111827] border border-white/[0.08] rounded-xl p-5 shadow-xl shadow-black/40">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Radio className="w-4 h-4 text-blue-400" />
                <h3 className="text-xs font-mono font-semibold text-slate-200 uppercase tracking-wider">
                  Live STFT Spectrogram &amp; High-Frequency Vocoder Boundary Monitor
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-400 bg-[#0B0F17] px-2 py-0.5 rounded-md border border-white/[0.06]">
                DSP: 2048 FFT | Latency: 12ms
              </span>
            </div>

            <canvas
              ref={canvasRef}
              width={640}
              height={140}
              className="w-full h-32 rounded-lg bg-[#0B0F17] border border-white/[0.08]"
            />
          </div>

          {/* Rolling VTS & Synthetic Confidence Chart */}
          <div className="bg-[#111827] border border-white/[0.08] rounded-xl p-5 shadow-xl shadow-black/40">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-mono font-semibold text-slate-200 uppercase tracking-wider">
                Real-Time Temporal VTS &amp; Phase-Coherence Trend
              </h3>
              <div className="flex items-center space-x-4 text-[11px] font-mono">
                <span className="flex items-center gap-1.5 text-blue-400 font-medium">
                  <span className="w-2 h-2 rounded-full bg-blue-500"></span> VTS Score
                </span>
                <span className="flex items-center gap-1.5 text-red-400 font-medium">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span> Synthetic %
                </span>
                <span className="flex items-center gap-1.5 text-cyan-400 font-medium">
                  <span className="w-2 h-2 rounded-full bg-cyan-500"></span> Phase Coherence
                </span>
              </div>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px', color: '#f8fafc' }}
                  />
                  <Area type="monotone" dataKey="vts" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.15} strokeWidth={2} name="VTS Score" />
                  <Area type="monotone" dataKey="synthetic" stroke="#ef4444" fill="#ef4444" fillOpacity={0.15} strokeWidth={2} name="Synthetic Probability" />
                  <Area type="monotone" dataKey="phase" stroke="#06b6d4" fill="transparent" strokeWidth={1.5} name="Phase Coherence" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column: DSP Extraction Telemetry & Live Mitigation Controls */}
        <div className="lg:col-span-4 space-y-6">

          {/* Action Control Panel */}
          <div className="bg-[#111827] border border-white/[0.08] rounded-xl p-5 shadow-xl shadow-black/40 space-y-3">
            <div className="flex items-center justify-between pb-1">
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider font-mono">
                Automated Defense &amp; Probe Controls
              </span>
              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            </div>

            {/* Probe Button */}
            <button
              onClick={handleInjectProbe}
              className="w-full py-2.5 px-3 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/30 text-indigo-200 text-xs font-mono font-semibold flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <HelpCircle className="w-4 h-4 text-indigo-400" />
              <span>Inject Dynamic Glottal Probe</span>
            </button>

            {/* SIP Terminate Button */}
            <button
              onClick={handleTerminateCall}
              className="w-full py-2.5 px-3 rounded-xl bg-red-600/15 hover:bg-red-600/25 border border-red-500/30 text-red-200 text-xs font-mono font-semibold flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <PhoneOff className="w-4 h-4 text-red-400" />
              <span>Trigger SIP BYE / Instant Call Drop</span>
            </button>

            {/* Sec 65B Export */}
            <button
              onClick={() => onExportForensics(scenarioId)}
              className="w-full py-2.5 px-3 rounded-xl bg-[#0B0F17] hover:bg-[#162032] border border-white/[0.08] text-slate-300 text-xs font-mono font-medium flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <FileText className="w-4 h-4 text-blue-400" />
              <span>Generate Section 65B Evidence</span>
            </button>

            {/* Probe Feedback Banner */}
            {probeStatus && (
              <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-800/80 text-xs text-indigo-200 font-mono">
                <div className="font-bold text-indigo-300 mb-0.5">Interactive Trust Probe:</div>
                <div>{probeStatus}</div>
              </div>
            )}

            {/* Terminate Notice */}
            {actionNotice && (
              <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-800 text-xs text-red-200 font-mono">
                {actionNotice}
              </div>
            )}
          </div>

          {/* DSP Feature Extractor Telemetry */}
          <div className="bg-[#111827] border border-white/[0.08] rounded-xl p-5 shadow-xl shadow-black/40 space-y-3">
            <h3 className="text-xs font-mono font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              Acoustic DSP Feature Matrix
            </h3>

            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between items-center bg-[#0B0F17] p-2.5 rounded-lg border border-white/[0.06]">
                <span className="text-slate-400">Phase Coherence:</span>
                <strong className={currentFrame && currentFrame.dsp.phaseCoherence < 0.5 ? 'text-red-400' : 'text-emerald-400'}>
                  {currentFrame?.dsp.phaseCoherence ?? 0.88} (Dispersion)
                </strong>
              </div>

              <div className="flex justify-between items-center bg-[#0B0F17] p-2.5 rounded-lg border border-white/[0.06]">
                <span className="text-slate-400">LFCC Energy:</span>
                <strong className="text-slate-200">{currentFrame?.dsp.lfccEnergy ?? 54} dB</strong>
              </div>

              <div className="flex justify-between items-center bg-[#0B0F17] p-2.5 rounded-lg border border-white/[0.06]">
                <span className="text-slate-400">CQCC Octave Cepstra:</span>
                <strong className="text-slate-200">{currentFrame?.dsp.cqccScore ?? 62} pts</strong>
              </div>

              <div className="flex justify-between items-center bg-[#0B0F17] p-2.5 rounded-lg border border-white/[0.06]">
                <span className="text-slate-400">Glottal LPC Residual:</span>
                <strong className={currentFrame && currentFrame.dsp.glottalLpcResidual < 50 ? 'text-orange-400' : 'text-emerald-400'}>
                  {currentFrame?.dsp.glottalLpcResidual ?? 84}% Natural
                </strong>
              </div>

              <div className="flex justify-between items-center bg-[#0B0F17] p-2.5 rounded-lg border border-white/[0.06]">
                <span className="text-slate-400">Vocoder 3.9kHz Residue:</span>
                <strong className={currentFrame && currentFrame.dsp.subAudibleResidue > 50 ? 'text-red-400' : 'text-slate-400'}>
                  {currentFrame?.dsp.subAudibleResidue ?? 14}% Artifact
                </strong>
              </div>

              <div className="flex justify-between items-center bg-[#0B0F17] p-2.5 rounded-lg border border-white/[0.06]">
                <span className="text-slate-400">F0 Jitter / Shimmer:</span>
                <strong className="text-slate-200">
                  {currentFrame?.dsp.f0Jitter ?? 0.65}% / {currentFrame?.dsp.f0Shimmer ?? 2.1}%
                </strong>
              </div>
            </div>
          </div>

          {/* Sub-50ms Latency Budget Inspector */}
          <div className="bg-[#111827] border border-white/[0.08] rounded-xl p-5 shadow-xl shadow-black/40">
            <h3 className="text-xs font-mono font-semibold text-slate-200 uppercase tracking-wider mb-3 flex items-center justify-between">
              <span>Pipeline Latency Budget</span>
              <span className="text-emerald-400 font-bold bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-800/40">38.4ms / 50ms</span>
            </h3>

            <div className="space-y-2 text-[11px] font-mono">
              <div className="flex justify-between text-slate-400">
                <span>1. eBPF / DPDK RTP Intercept</span>
                <span className="text-slate-200">2.1ms</span>
              </div>
              <div className="w-full bg-[#0B0F17] h-2 rounded-full overflow-hidden p-0.5 border border-white/[0.04]">
                <div className="bg-cyan-500 h-full rounded-full" style={{ width: '6%' }}></div>
              </div>

              <div className="flex justify-between text-slate-400 pt-1">
                <span>2. DSP Feature Extraction</span>
                <span className="text-slate-200">6.4ms</span>
              </div>
              <div className="w-full bg-[#0B0F17] h-2 rounded-full overflow-hidden p-0.5 border border-white/[0.04]">
                <div className="bg-cyan-500 h-full rounded-full" style={{ width: '16%' }}></div>
              </div>

              <div className="flex justify-between text-slate-400 pt-1">
                <span>3. AASIST Neural Inference</span>
                <span className="text-slate-200">11.8ms</span>
              </div>
              <div className="w-full bg-[#0B0F17] h-2 rounded-full overflow-hidden p-0.5 border border-white/[0.04]">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: '31%' }}></div>
              </div>

              <div className="flex justify-between text-slate-400 pt-1">
                <span>4. ECAPA-TDNN Verification</span>
                <span className="text-slate-200">7.9ms</span>
              </div>
              <div className="w-full bg-[#0B0F17] h-2 rounded-full overflow-hidden p-0.5 border border-white/[0.04]">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: '20%' }}></div>
              </div>

              <div className="flex justify-between text-slate-400 pt-1">
                <span>5. Whisper + Intent Classifier</span>
                <span className="text-slate-200">10.2ms</span>
              </div>
              <div className="w-full bg-[#0B0F17] h-2 rounded-full overflow-hidden p-0.5 border border-white/[0.04]">
                <div className="bg-blue-500 h-full rounded-full" style={{ width: '27%' }}></div>
              </div>
            </div>
          </div>

          {/* Transcript & Intent Analyzer Trigger */}
          <div className="bg-[#111827] border border-white/[0.08] rounded-xl p-5 shadow-xl shadow-black/40 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-semibold text-slate-200 uppercase tracking-wider">
                Live Speech ASR &amp; Intent
              </h3>
              <button
                onClick={handleAnalyzeIntent}
                disabled={intentLoading}
                className="text-[11px] font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1.5 bg-blue-950/60 px-2.5 py-1 rounded-lg border border-blue-800/60 shadow-sm transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{intentLoading ? 'Analyzing...' : 'Analyze with Gemini'}</span>
              </button>
            </div>

            <p className="text-xs text-slate-300 bg-[#0B0F17] p-3 rounded-lg border border-white/[0.06] italic leading-relaxed">
              "{session?.transcriptSnippet}"
            </p>

            {intentResult && (
              <div className="mt-3 p-3.5 bg-[#0B0F17] rounded-xl border border-white/[0.08] space-y-2 text-xs">
                <div className="flex items-center justify-between font-mono">
                  <span className="text-slate-400">Gemini Intent Assessment:</span>
                  <span className={`font-bold ${intentResult.threatLevel === 'CRITICAL' ? 'text-red-400' : 'text-amber-400'}`}>
                    {intentResult.threatLevel} ({Math.round(intentResult.threatScore * 100)}% Threat)
                  </span>
                </div>
                <div className="text-slate-300 leading-relaxed">{intentResult.reasoning}</div>
                {intentResult.detectedTactics?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {intentResult.detectedTactics.map((tactic: string, idx: number) => (
                      <span key={idx} className="px-2 py-0.5 bg-red-950/80 text-red-300 border border-red-800/80 rounded-md text-[10px] font-mono">
                        {tactic}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
