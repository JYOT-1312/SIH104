import React, { useState } from 'react';
import { ShieldCheck, Activity, Radio, Cpu, PhoneCall, AlertTriangle, FileText, Network, Mic, Database, UploadCloud, Mail, Settings, Languages, ChevronDown, Check, Globe, WifiOff } from 'lucide-react';
import { ALL_22_INDIAN_LANGUAGES, UI_TRANSLATIONS } from '../utils/multilingualData';

interface HeaderProps {
  activeTab: 'upload_analysis' | 'interceptor' | 'mic_lab' | 'voice_dna' | 'fraud_graph' | 'forensics' | 'blueprint' | 'multilingual_lab' | 'rural_edge';
  setActiveTab: (tab: 'upload_analysis' | 'interceptor' | 'mic_lab' | 'voice_dna' | 'fraud_graph' | 'forensics' | 'blueprint' | 'multilingual_lab' | 'rural_edge') => void;
  systemHealth: {
    status: string;
    averageLatencyMs: number;
    activeCallsCount?: number;
    threatsMitigatedToday?: number;
  };
  currentLanguage?: string;
  onLanguageChange?: (langCode: string) => void;
  onOpenEmailSettings?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  activeTab, 
  setActiveTab, 
  systemHealth, 
  currentLanguage = 'en',
  onLanguageChange,
  onOpenEmailSettings 
}) => {
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);

  const activeLangMeta = ALL_22_INDIAN_LANGUAGES.find(l => l.code === currentLanguage) || ALL_22_INDIAN_LANGUAGES[0];
  const t = UI_TRANSLATIONS[currentLanguage] || UI_TRANSLATIONS['en'];

  return (
    <header className="border-b border-white/[0.08] bg-[#0B0F17]/95 backdrop-blur-xl sticky top-0 z-50 transition-all">
      {/* Top Telemetry Strip: Stitch System Status */}
      <div className="border-b border-white/[0.06] bg-[#080C14] px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-slate-400">
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="font-bold tracking-wider text-[10px]">CORE ENGINE: ONLINE</span>
          </div>
          <span className="text-slate-700 hidden sm:inline">|</span>
          <span className="text-slate-400 uppercase tracking-wider text-[10px] hidden sm:inline">National Voice Defense Protocol // Node 042</span>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 text-[10px]">LATENCY</span>
            <span className="text-cyan-400 font-bold bg-cyan-950/40 px-2 py-0.5 rounded-md border border-cyan-800/40 text-[11px]">
              {systemHealth.averageLatencyMs}ms
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2 border-l border-white/[0.08] pl-4 sm:pl-6">
            <span className="text-slate-500 text-[10px]">PAN-INDIA LID</span>
            <span className="text-emerald-400 font-bold bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-800/40 text-[11px]">
              22 LANGS ACTIVE
            </span>
          </div>

          <div className="hidden md:flex items-center gap-2 border-l border-white/[0.08] pl-4 sm:pl-6">
            <span className="text-slate-500 text-[10px]">AASIST EER</span>
            <span className="text-emerald-400 font-bold bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-800/40 text-[11px]">
              0.83%
            </span>
          </div>

          {/* Language Selector Dropdown */}
          <div className="relative border-l border-white/[0.08] pl-4">
            <button
              onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 border border-white/[0.1] text-[11px] font-mono transition-all cursor-pointer"
              title="Change UI Language / Vernacular Mode"
            >
              <Globe className="w-3 h-3 text-cyan-400" />
              <span className="font-bold">{activeLangMeta.nativeName}</span>
              <span className="text-slate-400 text-[10px]">({activeLangMeta.code.toUpperCase()})</span>
              <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${isLangDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {isLangDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 max-h-80 overflow-y-auto rounded-xl bg-[#0F172A] border border-blue-500/30 shadow-2xl z-50 p-1.5 custom-scrollbar">
                <div className="px-2.5 py-1.5 text-[10px] font-mono text-slate-400 uppercase tracking-wider border-b border-white/[0.06] mb-1">
                  Select Vernacular Language (22+):
                </div>
                {ALL_22_INDIAN_LANGUAGES.map((lang) => {
                  const isSelected = activeLangMeta.code === lang.code;
                  return (
                    <button
                      key={lang.code}
                      onClick={() => {
                        if (onLanguageChange) onLanguageChange(lang.code);
                        setIsLangDropdownOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between text-xs transition-all ${
                        isSelected 
                          ? 'bg-blue-600/30 text-cyan-300 font-bold border border-blue-500/40' 
                          : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span>{lang.nativeName}</span>
                        <span className="text-[10px] text-slate-400">({lang.name})</span>
                      </div>
                      {isSelected && <Check className="w-3 h-3 text-cyan-400" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            onClick={onOpenEmailSettings || (() => window.dispatchEvent(new CustomEvent('voiceshield:open_email_settings')))}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-950/50 hover:bg-blue-900/60 text-blue-300 border border-blue-700/50 text-[11px] font-mono transition-all cursor-pointer"
            title="Configure EmailJS Live Alert Settings"
          >
            <Mail className="w-3 h-3 text-blue-400" />
            <span className="hidden sm:inline">EMAIL ALERTS</span>
          </button>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700 rounded-xl flex items-center justify-center font-bold text-lg text-white shadow-lg shadow-blue-600/30 border border-blue-400/30 ring-1 ring-white/10">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2.5">
              <span className="text-lg font-bold tracking-tight text-white font-sans flex items-center gap-1.5">
                VoiceShield <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300 font-extrabold">AI</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono font-medium">
                v4.2.1 PAN-INDIA
              </span>
            </div>
            <span className="text-[11px] text-slate-400 font-medium">
              Pan-India Real-Time Voice Cloning Defense &amp; 22-Language Protection
            </span>
          </div>
        </div>

        {/* Stitch Tab Navigation Controls */}
        <nav className="flex items-center flex-wrap gap-1 bg-[#111827]/90 p-1.5 rounded-xl border border-white/[0.08] shadow-lg shadow-black/40">
          <button
            id="tab-multilingual-lab"
            onClick={() => setActiveTab('multilingual_lab')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'multilingual_lab'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/30 ring-1 ring-blue-400/40'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <Languages className={`w-3.5 h-3.5 ${activeTab === 'multilingual_lab' ? 'text-white animate-pulse' : 'text-blue-400'}`} />
            <span className="font-bold">{t.tabMultilingual}</span>
          </button>

          <button
            id="tab-rural-edge"
            onClick={() => setActiveTab('rural_edge')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'rural_edge'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold shadow-md shadow-emerald-600/30 ring-1 ring-emerald-400/40'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <WifiOff className={`w-3.5 h-3.5 ${activeTab === 'rural_edge' ? 'text-white' : 'text-emerald-400'}`} />
            <span className="font-bold">{t.tabRuralEdge}</span>
          </button>

          <button
            id="tab-upload-analysis"
            onClick={() => setActiveTab('upload_analysis')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'upload_analysis'
                ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-600/30 ring-1 ring-blue-400/40'
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
            }`}
          >
            <UploadCloud className={`w-3.5 h-3.5 ${activeTab === 'upload_analysis' ? 'text-white' : 'text-blue-400'}`} />
            <span>{t.tabUploadLab}</span>
          </button>

          <button
            id="tab-interceptor"
            onClick={() => setActiveTab('interceptor')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'interceptor'
                ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-600/30 ring-1 ring-blue-400/40'
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
            }`}
          >
            <PhoneCall className={`w-3.5 h-3.5 ${activeTab === 'interceptor' ? 'text-white' : 'text-blue-400'}`} />
            <span>{t.tabInterceptor}</span>
          </button>

          <button
            id="tab-mic-lab"
            onClick={() => setActiveTab('mic_lab')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'mic_lab'
                ? 'bg-cyan-600 text-white font-semibold shadow-md shadow-cyan-600/30 ring-1 ring-cyan-400/40'
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
            }`}
          >
            <Mic className={`w-3.5 h-3.5 ${activeTab === 'mic_lab' ? 'text-white' : 'text-cyan-400'}`} />
            <span>{t.tabMicLab}</span>
          </button>

          <button
            id="tab-voice-dna"
            onClick={() => setActiveTab('voice_dna')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'voice_dna'
                ? 'bg-emerald-600 text-white font-semibold shadow-md shadow-emerald-600/30 ring-1 ring-emerald-400/40'
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
            }`}
          >
            <Database className={`w-3.5 h-3.5 ${activeTab === 'voice_dna' ? 'text-white' : 'text-emerald-400'}`} />
            <span>{t.tabVoiceDna}</span>
          </button>

          <button
            id="tab-fraud-graph"
            onClick={() => setActiveTab('fraud_graph')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'fraud_graph'
                ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-600/30 ring-1 ring-indigo-400/40'
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
            }`}
          >
            <Network className={`w-3.5 h-3.5 ${activeTab === 'fraud_graph' ? 'text-white' : 'text-indigo-400'}`} />
            <span>{t.tabFraudGraph}</span>
          </button>

          <button
            id="tab-forensics"
            onClick={() => setActiveTab('forensics')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'forensics'
                ? 'bg-amber-600 text-white font-semibold shadow-md shadow-amber-600/30 ring-1 ring-amber-400/40'
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
            }`}
          >
            <FileText className={`w-3.5 h-3.5 ${activeTab === 'forensics' ? 'text-white' : 'text-amber-400'}`} />
            <span>{t.tabForensics}</span>
          </button>

          <button
            id="tab-blueprint"
            onClick={() => setActiveTab('blueprint')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'blueprint'
                ? 'bg-slate-700 text-white font-semibold shadow-md shadow-slate-700/30 ring-1 ring-slate-400/40'
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
            }`}
          >
            <Cpu className={`w-3.5 h-3.5 ${activeTab === 'blueprint' ? 'text-white' : 'text-slate-400'}`} />
            <span>{t.tabBlueprint}</span>
          </button>
        </nav>
      </div>
    </header>
  );
};

