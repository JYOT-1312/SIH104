import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  Mail, 
  ShieldAlert, 
  Info,
} from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning' | 'critical' | 'high' | 'medium' | 'safe';
  title: string;
  message: string;
  vts?: number;
  sample?: string;
  isSimulated?: boolean;
}

export const useAudioFeedback = () => {
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Initialize AudioContext lazily on user interaction if needed, or keep it ready
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass && !audioContextRef.current) {
      audioContextRef.current = new AudioContextClass();
    }
    
    return () => {
      if (audioContextRef.current?.state !== 'closed') {
        audioContextRef.current?.close();
      }
    };
  }, []);

  const playAlertSound = useCallback((type: string) => {
    try {
      const ctx = audioContextRef.current;
      if (!ctx) return;

      // Resume context if suspended (browser auto-play policy)
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      if (type === 'critical' || type === 'error') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.setValueAtTime(1200, ctx.currentTime + 0.1);
        osc.frequency.setValueAtTime(800, ctx.currentTime + 0.2);
        gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } else if (type === 'high' || type === 'warning') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        osc.frequency.setValueAtTime(800, ctx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === 'medium') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === 'safe' || type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.setValueAtTime(600, ctx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(500, ctx.currentTime);
        gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      }
    } catch (err) {
      console.error("Audio playback failed", err);
    }
  }, []);

  return { playAlertSound };
};

const getToastStyles = (type: string) => {
  switch(type) {
    case 'critical':
    case 'error':
      return {
        wrapper: 'bg-[#1F0E14]/95 border-rose-500/50 text-rose-100 shadow-rose-950/50 ring-1 ring-rose-500/50 animate-pulse',
        iconBg: 'bg-rose-500/20 text-rose-400',
        Icon: ShieldAlert
      };
    case 'high':
    case 'warning':
      return {
        wrapper: 'bg-[#2A1508]/95 border-orange-500/40 text-orange-100 shadow-orange-950/40 ring-1 ring-orange-500/30',
        iconBg: 'bg-orange-500/20 text-orange-400',
        Icon: AlertTriangle
      };
    case 'medium':
      return {
        wrapper: 'bg-[#2A2408]/95 border-yellow-500/40 text-yellow-100 shadow-yellow-950/40 ring-1 ring-yellow-500/30',
        iconBg: 'bg-yellow-500/20 text-yellow-400',
        Icon: Info
      };
    case 'safe':
    case 'success':
      return {
        wrapper: 'bg-[#0B1528]/95 border-emerald-500/40 text-emerald-100 shadow-emerald-950/40 ring-1 ring-emerald-500/30',
        iconBg: 'bg-emerald-500/20 text-emerald-400',
        Icon: CheckCircle2
      };
    default:
      return {
        wrapper: 'bg-[#0F172A]/95 border-blue-500/40 text-blue-100 shadow-blue-950/40 ring-1 ring-blue-500/30',
        iconBg: 'bg-blue-500/20 text-blue-400',
        Icon: Mail
      };
  }
};

export const ToastNotification: React.FC = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const { playAlertSound } = useAudioFeedback();

  useEffect(() => {
    const handleToastEvent = (e: any) => {
      if (e.detail) {
        const type = e.detail.type || 'info';
        
        // Trigger sound cue based on alert type
        playAlertSound(type);

        const newToast: ToastMessage = {
          id: `toast-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          type,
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
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-md w-full pointer-events-none">
      {toasts.map((t) => {
        const { wrapper, iconBg, Icon } = getToastStyles(t.type);
        
        return (
          <div
            key={t.id}
            className={`pointer-events-auto p-4 rounded-xl border shadow-2xl backdrop-blur-md transition-all animate-slideUp flex items-start justify-between gap-3 ${wrapper}`}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${iconBg}`}>
                <Icon className="w-5 h-5" />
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

                <p className="text-[11px] leading-relaxed font-sans opacity-90">
                  {t.message}
                </p>

                {t.sample && (
                  <div className="text-[10px] font-mono text-slate-400 mt-1">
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
        );
      })}
    </div>
  );
};
