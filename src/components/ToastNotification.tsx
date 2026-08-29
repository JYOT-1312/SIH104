import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  Mail, 
  ShieldAlert, 
  Send, 
  Info,
  ExternalLink
} from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
  vts?: number;
  sample?: string;
  isSimulated?: boolean;
}

export const ToastNotification: React.FC = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const handleToastEvent = (e: any) => {
      if (e.detail) {
        const newToast: ToastMessage = {
          id: `toast-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          type: e.detail.type || 'info',
          title: e.detail.title || 'System Notification',
          message: e.detail.message || '',
          vts: e.detail.vts,
          sample: e.detail.sample,
          isSimulated: e.detail.isSimulated,
        };

        setToasts((prev) => [newToast, ...prev.slice(0, 3)]);

        // Auto dismiss after 6 seconds
        setTimeout(() => {
          removeToast(newToast.id);
        }, 6500);
      }
    };

    window.addEventListener('voiceshield:toast_alert', handleToastEvent);
    return () => {
      window.removeEventListener('voiceshield:toast_alert', handleToastEvent);
    };
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-md w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto p-4 rounded-xl border shadow-2xl backdrop-blur-md transition-all animate-slideUp flex items-start justify-between gap-3 ${
            t.type === 'success'
              ? 'bg-[#0B1528]/95 border-emerald-500/40 text-emerald-100 shadow-emerald-950/40 ring-1 ring-emerald-500/30'
              : t.type === 'error'
              ? 'bg-[#1F0E14]/95 border-rose-500/40 text-rose-100 shadow-rose-950/40 ring-1 ring-rose-500/30'
              : 'bg-[#0F172A]/95 border-blue-500/40 text-blue-100 shadow-blue-950/40 ring-1 ring-blue-500/30'
          }`}
        >
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${
              t.type === 'success'
                ? 'bg-emerald-500/20 text-emerald-400'
                : t.type === 'error'
                ? 'bg-rose-500/20 text-rose-400'
                : 'bg-blue-500/20 text-blue-400'
            }`}>
              {t.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : t.type === 'error' ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <Mail className="w-5 h-5" />
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-bold font-mono tracking-tight text-white">
                  {t.title}
                </h4>
                {t.vts !== undefined && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                    t.vts < 30 ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  }`}>
                    VTS: {t.vts}/100
                  </span>
                )}
              </div>

              <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                {t.message}
              </p>

              {t.sample && (
                <div className="text-[10px] font-mono text-slate-400">
                  Target Scenario: <span className="text-slate-200">{t.sample}</span>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => removeToast(t.id)}
            className="text-slate-400 hover:text-white p-1 rounded transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
