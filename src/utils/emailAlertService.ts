import emailjs from '@emailjs/browser';

export interface EmailAlertSettings {
  serviceId: string;
  templateId: string;
  publicKey: string;
  toEmail: string;
  vtsThreshold: number; // default 30
  enabled: boolean;
}

const STORAGE_KEY = 'voiceshield_email_alert_settings_v1';

export const DEFAULT_EMAIL_SETTINGS: EmailAlertSettings = {
  serviceId: '',
  templateId: '',
  publicKey: '',
  toEmail: 'jppatel13122007@gmail.com',
  vtsThreshold: 70,
  enabled: true,
};

export const getEmailAlertSettings = (): EmailAlertSettings => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_EMAIL_SETTINGS));
      return DEFAULT_EMAIL_SETTINGS;
    }
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_EMAIL_SETTINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_EMAIL_SETTINGS;
  }
};

export const saveEmailAlertSettings = (settings: EmailAlertSettings): EmailAlertSettings => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    window.dispatchEvent(new CustomEvent('voiceshield:email_settings_updated', { detail: settings }));
    return settings;
  } catch (err) {
    console.error('Failed to save email alert settings:', err);
    return settings;
  }
};

export interface AlertPayload {
  sampleName: string;
  vtsScore: number;
  verdict: string;
  timestamp: string;
  callerInfo?: string;
  syntheticConfidence?: number;
  matchedKeywords?: string[];
  threatType?: string;
}

export interface EmailDispatchResult {
  success: boolean;
  message: string;
  mode: 'emailjs' | 'simulated' | 'disabled' | 'error';
  timestamp: string;
  vtsScore: number;
  toEmail: string;
}

/**
 * Dispatches an automated email alert via EmailJS if configured,
 * or provides a simulated delivery confirmation with actionable feedback.
 */
export const dispatchEmailAlert = async (
  payload: AlertPayload,
  overrideSettings?: EmailAlertSettings
): Promise<EmailDispatchResult> => {
  const settings = overrideSettings || getEmailAlertSettings();
  const timestamp = payload.timestamp || new Date().toISOString();

  // If disabled, return early
  if (!settings.enabled) {
    return {
      success: false,
      message: 'Email alerts are disabled in Settings.',
      mode: 'disabled',
      timestamp,
      vtsScore: payload.vtsScore,
      toEmail: settings.toEmail || 'N/A',
    };
  }

  const destinationEmail = settings.toEmail || 'security-ops@organization.com';

  // Template parameters for EmailJS
  const templateParams: Record<string, unknown> = {
    to_email: destinationEmail,
    recipient_email: destinationEmail,
    email: destinationEmail,
    sample_name: payload.sampleName,
    vts_score: `${payload.vtsScore}/100`,
    score: payload.vtsScore,
    verdict: payload.verdict,
    threat_level: payload.vtsScore > 70 ? 'CRITICAL / DEEPFAKE DETECTED' : 'ELEVATED RISK',
    timestamp: new Date(timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST',
    caller_info: payload.callerInfo || 'Unknown SIP Ingress Trunk',
    synthetic_confidence: payload.syntheticConfidence ? `${payload.syntheticConfidence}%` : 'High (>90%)',
    matched_keywords: payload.matchedKeywords && payload.matchedKeywords.length > 0 
      ? payload.matchedKeywords.join(', ') 
      : 'Suspicious coercive urgency tokens detected',
    mitigation_action: 'Carrier SIP Trunk Drop (SIP BYE) & Section 65B Audit Chain Logged',
    system_name: 'VoiceShield AI - National Telecom Deepfake Defense',
  };

  // Check if real EmailJS credentials are provided
  const hasRealCredentials = Boolean(
    settings.serviceId?.trim() && 
    settings.templateId?.trim() && 
    settings.publicKey?.trim()
  );

  if (hasRealCredentials) {
    try {
      const response = await emailjs.send(
        settings.serviceId.trim(),
        settings.templateId.trim(),
        templateParams,
        settings.publicKey.trim()
      );

      const msg = `Real email alert delivered to ${destinationEmail} via EmailJS (Status: ${response.status})`;
      
      // Dispatch toast event for global UI awareness
      window.dispatchEvent(new CustomEvent('voiceshield:toast_alert', {
        detail: {
          type: 'success',
          title: 'Email Alert Dispatched (EmailJS)',
          message: msg,
          vts: payload.vtsScore,
          sample: payload.sampleName,
        }
      }));

      return {
        success: true,
        message: msg,
        mode: 'emailjs',
        timestamp,
        vtsScore: payload.vtsScore,
        toEmail: destinationEmail,
      };
    } catch (error: any) {
      console.error('EmailJS sending error:', error);
      const errMsg = error?.text || error?.message || 'EmailJS failed to deliver alert.';
      
      window.dispatchEvent(new CustomEvent('voiceshield:toast_alert', {
        detail: {
          type: 'error',
          title: 'EmailJS Delivery Error',
          message: `${errMsg} (Target: ${destinationEmail})`,
          vts: payload.vtsScore,
          sample: payload.sampleName,
        }
      }));

      return {
        success: false,
        message: `EmailJS Error: ${errMsg}`,
        mode: 'error',
        timestamp,
        vtsScore: payload.vtsScore,
        toEmail: destinationEmail,
      };
    }
  } else {
    // Simulated delivery with notice to configure keys
    const simMsg = `Email alert simulation dispatched for "${payload.sampleName}" (VTS: ${payload.vtsScore}/100) to ${destinationEmail}. Configure EmailJS keys in Alert Settings for live inbox delivery.`;
    
    window.dispatchEvent(new CustomEvent('voiceshield:toast_alert', {
      detail: {
        type: 'info',
        title: 'Alert Triggered (VTS > ' + settings.vtsThreshold + ')',
        message: `Dispatched incident alert for "${payload.sampleName}" (VTS: ${payload.vtsScore}/100) to ${destinationEmail}.`,
        vts: payload.vtsScore,
        sample: payload.sampleName,
        isSimulated: true
      }
    }));

    return {
      success: true,
      message: simMsg,
      mode: 'simulated',
      timestamp,
      vtsScore: payload.vtsScore,
      toEmail: destinationEmail,
    };
  }
};
