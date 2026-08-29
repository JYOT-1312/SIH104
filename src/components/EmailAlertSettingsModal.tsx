import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Settings, 
  Send, 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  Key, 
  Sliders, 
  ShieldAlert, 
  ExternalLink,
  HelpCircle,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { 
  EmailAlertSettings, 
  getEmailAlertSettings, 
  saveEmailAlertSettings, 
  dispatchEmailAlert, 
  DEFAULT_EMAIL_SETTINGS 
} from '../utils/emailAlertService';

interface EmailAlertSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAlertSent?: (msg: string) => void;
}

export const EmailAlertSettingsModal: React.FC<EmailAlertSettingsModalProps> = ({
  isOpen,
  onClose,
  onAlertSent,
}) => {
  const [settings, setSettings] = useState<EmailAlertSettings>(DEFAULT_EMAIL_SETTINGS);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; mode: string } | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSettings(getEmailAlertSettings());
      setTestResult(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    saveEmailAlertSettings(settings);
    setTimeout(() => {
      setIsSaving(false);
      onClose();
    }, 400);
  };

  const handleTestSend = async () => {
    setIsTesting(true);
    setTestResult(null);

    const testPayload = {
      sampleName: 'RTGS Immediate Transfer (Deepfake Audio Clone)',
      vtsScore: 18,
      verdict: 'CRITICAL_CLONE - Glottal Phase Discontinuity & Vocoder Resynthesis',
      timestamp: new Date().toISOString(),
      callerInfo: '+91 98201 44521 (Impersonating Managing Director)',
      syntheticConfidence: 96.2,
      matchedKeywords: ['RTGS transfer', 'immediate fund release', 'confidential server'],
      threatType: 'VIP Financial Impersonation'
    };

    const result = await dispatchEmailAlert(testPayload, settings);
    setTestResult(result);
    setIsTesting(false);
    if (onAlertSent) {
      onAlertSent(result.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#111827] border border-white/[0.12] w-full max-w-xl rounded-2xl p-6 shadow-2xl shadow-black/80 space-y-5 max-h-[90vh] overflow-y-auto">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-sans flex items-center gap-2">
                Automated Email Alert Dispatch Settings
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  EmailJS Client API
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Dispatches instantaneous incident alerts when VTS drops below your threshold.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Test Result Feedback Banner */}
        {testResult && (
          <div className={`p-4 rounded-xl border font-mono text-xs space-y-1 ${
            testResult.success 
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200' 
              : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
          }`}>
            <div className="flex items-center gap-2 font-bold">
              {testResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{testResult.success ? 'Email Alert Trigger Executed' : 'Email Dispatch Failed'}</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed pl-6">
              {testResult.message}
            </p>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          
          {/* Main Controls: Enable & Threshold */}
          <div className="p-4 bg-[#0B0F17] rounded-xl border border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-mono font-bold text-white flex items-center gap-2">
                  <Sliders className="w-3.5 h-3.5 text-blue-400" />
                  Enable Automated Incident Emailing
                </label>
                <div className="text-[11px] text-slate-400">
                  Auto-dispatches alerts during audio playback/analysis when VTS is critical.
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enabled}
                  onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="pt-2 border-t border-white/[0.06]">
              <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                <span className="text-slate-300">VTS Alert Trigger Threshold:</span>
                <span className="font-bold text-rose-400 bg-rose-950/40 px-2 py-0.5 rounded border border-rose-800/40">
                  &lt; {settings.vtsThreshold} / 100 VTS
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="75"
                step="5"
                value={settings.vtsThreshold}
                onChange={(e) => setSettings({ ...settings, vtsThreshold: Number(e.target.value) })}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
                <span>Aggressive (&lt; 10)</span>
                <span className="text-blue-400 font-bold">Standard SIH Benchmark (&lt; 30)</span>
                <span>Sensitive (&lt; 75)</span>
              </div>
            </div>
          </div>

          {/* Recipient Destination Email */}
          <div>
            <label className="block text-xs font-mono font-semibold text-slate-300 mb-1.5">
              Destination Alert Email Address *
            </label>
            <input
              type="email"
              required
              value={settings.toEmail}
              onChange={(e) => setSettings({ ...settings, toEmail: e.target.value })}
              placeholder="e.g. your-email@domain.com"
              className="w-full bg-[#0B0F17] border border-white/[0.1] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Incidents with VTS &lt; {settings.vtsThreshold} will dispatch real-time verdicts &amp; metadata to this inbox.
            </p>
          </div>

          {/* EmailJS Credentials Accordion / Section */}
          <div className="p-4 bg-[#0B0F17] rounded-xl border border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-blue-300">
                <Key className="w-4 h-4 text-blue-400" />
                EmailJS Credentials (Service, Template &amp; Key)
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(!showGuide)}
                className="text-[11px] font-mono text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <HelpCircle className="w-3 h-3" />
                {showGuide ? 'Hide Setup Guide' : 'How to get EmailJS keys?'}
              </button>
            </div>

            {showGuide && (
              <div className="p-3 bg-[#111827] rounded-lg border border-cyan-500/20 text-[11px] text-slate-300 space-y-2 font-mono leading-relaxed">
                <div className="font-bold text-cyan-300">Quick 2-Minute EmailJS Setup:</div>
                <ol className="list-decimal list-inside space-y-1 text-slate-400">
                  <li>Create a free account at <a href="https://www.emailjs.com" target="_blank" rel="noreferrer" className="text-blue-400 underline inline-flex items-center gap-0.5">emailjs.com <ExternalLink className="w-2.5 h-2.5" /></a></li>
                  <li>In <strong>Email Services</strong>, add a service (e.g. Gmail) and copy your <code className="text-white bg-slate-800 px-1 py-0.5 rounded">Service ID</code>.</li>
                  <li>In <strong>Email Templates</strong>, create a template with variables: <code className="text-white bg-slate-800 px-1 py-0.5 rounded">{'{{to_email}}'}</code>, <code className="text-white bg-slate-800 px-1 py-0.5 rounded">{'{{sample_name}}'}</code>, <code className="text-white bg-slate-800 px-1 py-0.5 rounded">{'{{vts_score}}'}</code>, <code className="text-white bg-slate-800 px-1 py-0.5 rounded">{'{{verdict}}'}</code>, <code className="text-white bg-slate-800 px-1 py-0.5 rounded">{'{{timestamp}}'}</code> and copy the <code className="text-white bg-slate-800 px-1 py-0.5 rounded">Template ID</code>.</li>
                  <li>In <strong>Account &gt; API Keys</strong>, copy your <code className="text-white bg-slate-800 px-1 py-0.5 rounded">Public Key</code>.</li>
                </ol>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  EmailJS Service ID
                </label>
                <input
                  type="text"
                  value={settings.serviceId}
                  onChange={(e) => setSettings({ ...settings, serviceId: e.target.value })}
                  placeholder="e.g. service_xxxxxxx"
                  className="w-full bg-[#111827] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  EmailJS Template ID
                </label>
                <input
                  type="text"
                  value={settings.templateId}
                  onChange={(e) => setSettings({ ...settings, templateId: e.target.value })}
                  placeholder="e.g. template_xxxxxxx"
                  className="w-full bg-[#111827] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                EmailJS Public Key (User ID)
              </label>
              <input
                type="text"
                value={settings.publicKey}
                onChange={(e) => setSettings({ ...settings, publicKey: e.target.value })}
                placeholder="e.g. pk_live_... or user_xxxxxxx"
                className="w-full bg-[#111827] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>

            <div className="text-[10px] font-mono text-slate-500">
              * Note: If EmailJS fields are left blank, the app will execute simulated alert notifications and display detailed delivery telemetry in the UI.
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleTestSend}
              disabled={isTesting}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#162032] hover:bg-[#1f2d45] border border-white/[0.1] text-xs font-mono font-bold text-blue-300 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isTesting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-400" />
                  <span>DISPATCHING TEST...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5 text-blue-400" />
                  <span>TEST SEND EMAIL ALERT</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-transparent hover:bg-white/[0.06] text-slate-400 text-xs font-mono font-semibold"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-bold tracking-wider shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
              >
                {isSaving ? 'SAVING...' : 'SAVE SETTINGS'}
              </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};
