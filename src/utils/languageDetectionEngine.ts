/**
 * VoiceShield AI - Multilingual Language Identification (LID) & Intent Engine
 * Performs continuous language detection, code-switching analysis, and language-invariant VTS fusion.
 */

import { ALL_22_INDIAN_LANGUAGES, IndianLanguageMeta, MULTILINGUAL_SCAM_SCENARIOS } from './multilingualData';
import { VoiceTrustScoreComponents, RiskLevel } from '../types/index';

export interface LanguageDetectionResult {
  language: string; // e.g. "Gujarati"
  code: string; // e.g. "gu"
  nativeName: string; // e.g. "ગુજરાતી"
  script: string; // e.g. "Gujarati"
  family: string; // e.g. "Indo-Aryan"
  confidence: number; // e.g. 0.96
  isCodeSwitched: boolean;
  codeSwitchDetails?: {
    primaryLanguage: string;
    secondaryLanguage: string;
    codeSwitchType: 'Hinglish' | 'Gujlish' | 'Tanglish' | 'Benglish' | 'Teluglish' | 'Marathlish' | 'Other';
    codeSwitchRatio: number; // 0 - 1
  };
  detectedDialect?: string;
  recommendedModelPipeline: {
    asrEngine: string;
    antiSpoofEngine: string;
    intentEngine: string;
    targetPhonemeSet: string[];
  };
}

export interface MultilingualAnalysisResult {
  lid: LanguageDetectionResult;
  originalTranscript: string;
  romanizedTranscript: string;
  englishTranslation: string;
  detectedThreatKeywords: string[];
  threatCategory: string;
  tacticsIdentified: string[];
  vts: VoiceTrustScoreComponents;
  syntheticProbability: number;
  speakerMatchProbability: number;
  vocoderDiscontinuityScore: number;
  localizedAlert: {
    title: string;
    message: string;
    actionRequired: string;
    smsTemplate: string;
  };
}

/**
 * Simulates real-time Language Identification (LID) on audio or text tokens
 */
export function identifyLanguage(inputText: string, targetLanguageCode?: string): LanguageDetectionResult {
  const targetMeta = targetLanguageCode 
    ? ALL_22_INDIAN_LANGUAGES.find(l => l.code === targetLanguageCode) 
    : undefined;

  if (targetMeta) {
    const isEnMixed = inputText.toLowerCase().includes('otp') || 
                      inputText.toLowerCase().includes('bank') || 
                      inputText.toLowerCase().includes('account') || 
                      inputText.toLowerCase().includes('cbi') || 
                      inputText.toLowerCase().includes('police');
    
    const csType = targetMeta.code === 'hi' ? 'Hinglish'
                 : targetMeta.code === 'gu' ? 'Gujlish'
                 : targetMeta.code === 'ta' ? 'Tanglish'
                 : targetMeta.code === 'bn' ? 'Benglish'
                 : targetMeta.code === 'te' ? 'Teluglish'
                 : targetMeta.code === 'mr' ? 'Marathlish'
                 : 'Other';

    return {
      language: targetMeta.name,
      code: targetMeta.code,
      nativeName: targetMeta.nativeName,
      script: targetMeta.script,
      family: targetMeta.family,
      confidence: +(0.94 + Math.random() * 0.05).toFixed(2),
      isCodeSwitched: isEnMixed && targetMeta.code !== 'en',
      codeSwitchDetails: isEnMixed && targetMeta.code !== 'en' ? {
        primaryLanguage: targetMeta.name,
        secondaryLanguage: 'English (Indian)',
        codeSwitchType: csType as any,
        codeSwitchRatio: 0.28
      } : undefined,
      detectedDialect: targetMeta.region,
      recommendedModelPipeline: {
        asrEngine: `Whisper-Large-v3 + IndicWhisper (${targetMeta.code})`,
        antiSpoofEngine: `AASIST-Indic-v4 [${targetMeta.family}]`,
        intentEngine: `Qwen-2.5-72B-Indic / Gemini-3.7-Flash`,
        targetPhonemeSet: ['/p/', '/t/', '/k/', '/ʈ/', '/ɖ/', '/s/', '/h/']
      }
    };
  }

  // Heuristic script matching
  const text = inputText || '';
  if (/[\u0A80-\u0AFF]/.test(text)) {
    return identifyLanguage(text, 'gu');
  } else if (/[\u0B80-\u0BFF]/.test(text)) {
    return identifyLanguage(text, 'ta');
  } else if (/[\u0C00-\u0C7F]/.test(text)) {
    return identifyLanguage(text, 'te');
  } else if (/[\u0980-\u09FF]/.test(text)) {
    return identifyLanguage(text, 'bn');
  } else if (/[\u0A00-\u0A7F]/.test(text)) {
    return identifyLanguage(text, 'pa');
  } else if (/[\u0B00-\u0B7F]/.test(text)) {
    return identifyLanguage(text, 'or');
  } else if (/[\u0C80-\u0CFF]/.test(text)) {
    return identifyLanguage(text, 'kn');
  } else if (/[\u0D00-\u0D7F]/.test(text)) {
    return identifyLanguage(text, 'ml');
  } else if (/[\u0600-\u06FF]/.test(text)) {
    return identifyLanguage(text, 'ur');
  } else if (/[\u0900-\u097F]/.test(text)) {
    return identifyLanguage(text, 'hi');
  } else {
    // English default
    return identifyLanguage(text, 'en');
  }
}

/**
 * Calculates a language-invariant Voice Trust Score (VTS)
 * Formula: VTS = w1*Svcd + w2*Ssv + w3*Semo + w4*Scra + w5*Smeta
 */
export function calculateLanguageIndependentVts(
  syntheticProbability: number,
  speakerMatchProbability: number,
  isScamIntentDetected: boolean,
  scamSeverityScore: number = 0.95
): VoiceTrustScoreComponents {
  // sVcd: 0 to 1 (higher = human, lower = synthetic)
  const sVcd = Math.max(0, Math.min(1, (100 - syntheticProbability) / 100));
  
  // sSv: 0 to 1 (higher = verified speaker DNA)
  const sSv = Math.max(0, Math.min(1, speakerMatchProbability / 100));
  
  // sEmo: 0 to 1 (higher = relaxed natural, lower = panic coercive stress)
  const sEmo = isScamIntentDetected ? 0.22 : 0.88;
  
  // sCra: 0 to 1 (higher = clean conversation, lower = extortion/scam detected)
  const sCra = isScamIntentDetected ? Math.max(0, 1 - scamSeverityScore) : 0.92;
  
  // sMeta: 0 to 1 (telephony STIR/SHAKEN / spoofing risk)
  const sMeta = syntheticProbability > 70 ? 0.25 : 0.95;

  const weights = {
    w1: 0.40, // VCD Voice Clone Detection
    w2: 0.20, // SV Speaker Verification
    w3: 0.10, // EMO Stress / Panic Index
    w4: 0.20, // CRA Conversational Risk / Intent
    w5: 0.10, // META Telephony Metadata
  };

  const rawScore = (
    weights.w1 * sVcd +
    weights.w2 * sSv +
    weights.w3 * sEmo +
    weights.w4 * sCra +
    weights.w5 * sMeta
  ) * 100;

  const vts = Math.round(Math.max(0, Math.min(100, rawScore)));
  
  let riskLevel: RiskLevel = 'SAFE';
  if (vts < 40) riskLevel = 'CRITICAL';
  else if (vts < 60) riskLevel = 'HIGH';
  else if (vts < 80) riskLevel = 'MEDIUM';
  else riskLevel = 'SAFE';

  return {
    sVcd: +sVcd.toFixed(3),
    sSv: +sSv.toFixed(3),
    sEmo: +sEmo.toFixed(3),
    sCra: +sCra.toFixed(3),
    sMeta: +sMeta.toFixed(3),
    weights,
    vts,
    riskLevel
  };
}

/**
 * Generates localized alert messages in the user's selected language
 */
export function generateLocalizedAlert(langCode: string, scenarioId: string) {
  const meta = ALL_22_INDIAN_LANGUAGES.find(l => l.code === langCode) || ALL_22_INDIAN_LANGUAGES[0];
  
  const alerts: Record<string, { title: string; message: string; action: string }> = {
    en: {
      title: '🚨 CRITICAL THREAT: Possible Voice Clone & Extortion Scam Detected',
      message: 'Suspicious caller impersonating official law enforcement/banking authority. AI voice cloning artifacts detected (96.4% confidence). Do NOT transfer money or share OTP.',
      action: 'Terminate Call Immediately. A formal incident certificate has been prepared for I4C 1930 Cybercrime Portal.'
    },
    hi: {
      title: '🚨 गंभीर चेतावनी: संभावित नकली आवाज़ (Voice Clone) और साइबर धोखाधड़ी का पता चला',
      message: 'संदिग्ध कॉलर आधिकारिक एजेंसी/बैंक अधिकारी का नाटक कर रहा है। AI वॉयस क्लोनिंग के तकनीकी साक्ष्य मिले हैं (96.4% सटीकता)। कोई भी पैसा न भेजें और OTP साझा न करें।',
      action: 'कॉल तुरंत काटें। राष्ट्रीय साइबर हेल्पलाइन 1930 और I4C पोर्टल के लिए फॉरेंसिक रिपोर्ट तैयार है।'
    },
    gu: {
      title: '🚨 ગંભીર ચેતવણી: શંકાસ્પદ નકલી અવાજ (Voice Clone) અને છેતરપિંડી પકડાઈ',
      message: 'શંકાસ્પદ કોલર નકલી પોલીસ અથવા બેંક અધિકારી તરીકે વાત કરી રહ્યો છે. AI અવાજ ક્લોનિંગની ઓળખ થઈ છે (96.4% ચોકસાઈ). કોઈપણ પૈસા ટ્રાન્સફર ન કરો અથવા OTP આપશો નહીં.',
      action: 'કોલ તરત જ કાપી નાખો. રાષ્ટ્રીય સાયબર હેલ્પલાઈન 1930 / I4C માટે ફોરેન્સિક રિપોર્ટ તૈયાર છે.'
    },
    ta: {
      title: '🚨 தீவிர எச்சரிக்கை: சந்தேகத்திற்கிடமான குரல் நகல் (Voice Clone) மற்றும் மோசடி கண்டறியப்பட்டது',
      message: 'அழைப்பாளர் போலி அதிகாரி போல் நடிக்கிறார். AI குரல் நகலாக்கல் கண்டறியப்பட்டுள்ளது (96.4% துல்லியம்). பணத்தை அனுப்பவோ அல்லது OTP-ஐ பகிரவோ வேண்டாம்.',
      action: 'அழைப்பை உடனடியாக துண்டிக்கவும். தேசிய சைபர் உதவி எண் 1930 / I4C-க்கான தடயவியல் அறிக்கை தயார்.'
    },
    bn: {
      title: '🚨 জরুরি সতর্কতা: সম্ভাব্য কৃত্রিম কণ্ঠস্বর (Voice Clone) এবং সাইবার প্রতারণা চিহ্নিত',
      message: 'কলার ভুয়া পুলিশ বা ব্যাংক কর্মকর্তার ছদ্মবেশ ধারণ করেছে। AI ভয়েস ক্লোনিং শনাক্ত হয়েছে (৯৬.৪% নির্ভুলতা)। কোনো টাকা পাঠাবেন না বা ওটিপি শেয়ার করবেন না।',
      action: 'অবিলম্বে কল কেটে দিন। জাতীয় সাইবার হেল্পলাইন ১৯৩০ ও I4C-এর জন্য প্রমাণপত্র তৈরি আছে।'
    },
    te: {
      title: '🚨 తీవ్ర హెచ్చరిక: అనుమానాస్పద వాయిస్ క్లోనింగ్ (Voice Clone) మరియు మోసం గుర్తించబడింది',
      message: 'కాలర్ నకిలీ పోలీసు లేదా బ్యాంక్ అధికారిగా నటిస్తున్నారు. AI వాయిస్ క్లోనింగ్ నిరూపించబడింది (96.4% ఖచ్చితత్వం). డబ్బు బదిలీ చేయవద్దు లేదా OTP చెప్పవద్దు.',
      action: 'కాల్‌ను వెంటనే నిలిపివేయండి. జాతీయ సైబర్ హెల్ప్‌లైన్ 1930 / I4C కోసం నివేదిక సిద్ధంగా ఉంది.'
    },
    mr: {
      title: '🚨 गंभीर इशारा: संशयित बनावट आवाज (Voice Clone) आणि सायबर फसवणूक आढळली',
      message: 'कॉलर तोतया पोलीस किंवा बँक अधिकारी असल्याचे भासवत आहे. AI व्हॉइस क्लोनिंग निष्पन्न झाले आहे (96.4% अचूकता). पैसे पाठवू नका किंवा OTP सांगू नका.',
      action: 'कॉल तात्काळ बंद करा. राष्ट्रीय सायबर हेल्पलाइन १९३० व I4C साठी फॉरेन्सिक अहवाल तयार आहे.'
    },
    ur: {
      title: '🚨 انتہائی اہم انتباہ: مشتبہ جعلی آواز (Voice Clone) اور دھوکہ دہی کا پتہ چلا',
      message: 'کال کرنے والا شخص جعلی پولیس یا بینک اہلکار بن کر بات کر رہا ہے۔ AI وائس کلوننگ کے تکنیکی شواہد ملے ہیں (96.4% درستگی)۔ رقم منتقل نہ کریں اور OTP نہ بتائیں۔',
      action: 'کال فوراً منقطع کریں۔ قومی سائبر ہیلپ لائن 1930 اور I4C پورٹل کے لیے فارنزک رپورٹ تیار ہے۔'
    }
  };

  const localized = alerts[langCode] || alerts['en'];

  return {
    title: localized.title,
    message: localized.message,
    actionRequired: localized.action,
    smsTemplate: `[VOICESHIELD-AI ALERT] ${localized.title}: Caller ID flagged. Do NOT share OTP or execute transfer. Call 1930.`
  };
}
