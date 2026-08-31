/**
 * VoiceShield AI - PAN-INDIA Multilingual Intelligence & Localization Engine
 * Supporting all 22 Official Eighth Schedule Languages of the Republic of India + English
 */

export interface IndianLanguageMeta {
  code: string; // ISO 639-1 or 639-3
  name: string; // English name
  nativeName: string; // Native script
  script: string; // Script name
  family: 'Indo-Aryan' | 'Indo-Aryan (Dardic)' | 'Dravidian' | 'Tibeto-Burman' | 'Austroasiatic' | 'Language Isolate / Other' | 'Germanic (Indo-European)';
  speakersMillions: number;
  isRTL?: boolean;
  region: string;
  sampleScamPhrase: {
    phrase: string;
    romanized: string;
    english: string;
    intent: 'OTP_THEFT' | 'DIGITAL_ARREST' | 'BANK_BLOCK' | 'FAMILY_EXTORTION';
  };
}

export const ALL_22_INDIAN_LANGUAGES: IndianLanguageMeta[] = [
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    script: 'Devanagari',
    family: 'Indo-Aryan',
    speakersMillions: 528.3,
    region: 'North & Central India (Delhi, UP, MP, Bihar, Rajasthan, Haryana)',
    sampleScamPhrase: {
      phrase: 'तुरंत अपना बैंक OTP बताइए अन्यथा आपका खाता 10 मिनट में फ्रीज हो जाएगा।',
      romanized: 'Turant apna bank OTP bataiye anyatha aapka khata 10 minute mein freeze ho jayega.',
      english: 'Tell your bank OTP immediately or your account will be frozen in 10 minutes.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'en',
    name: 'English (Indian)',
    nativeName: 'English (India)',
    script: 'Latin',
    family: 'Indo-Aryan', // Used widely across corporate & govt
    speakersMillions: 128.5,
    region: 'Pan-India Corporate, Telecom & Banking Hubs',
    sampleScamPhrase: {
      phrase: 'This is CBI Cyber Crime Cell. You are placed under Digital Arrest for money laundering.',
      romanized: 'This is CBI Cyber Crime Cell. You are placed under Digital Arrest for money laundering.',
      english: 'This is CBI Cyber Crime Cell. You are placed under Digital Arrest for money laundering.',
      intent: 'DIGITAL_ARREST'
    }
  },
  {
    code: 'gu',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    script: 'Gujarati',
    family: 'Indo-Aryan',
    speakersMillions: 55.5,
    region: 'Gujarat, Dadra & Nagar Haveli, Daman & Diu, Mumbai',
    sampleScamPhrase: {
      phrase: 'હેલો સાહેબ, તમારું બેંક એકાઉન્ટ બ્લોક થઈ જશે, તાત્કાલિક OTP મોકલો.',
      romanized: 'Halo saheb, tamaru bank account block thai jashe, tatkalik OTP moklo.',
      english: 'Hello sir, your bank account will be blocked, send the OTP immediately.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    script: 'Devanagari',
    family: 'Indo-Aryan',
    speakersMillions: 83.0,
    region: 'Maharashtra, Goa',
    sampleScamPhrase: {
      phrase: 'तुमच्या बँक खात्याचे केवायसी अपडेट करा, नाहीतर वीज बिल थकीत असल्याने कनेक्शन कापले जाईल.',
      romanized: 'Tumchya bank khatyache KYC update kara, nahitar veej bill thakit aslyane connection kaple jail.',
      english: 'Update your bank KYC, otherwise electricity connection will be cut due to overdue bill.',
      intent: 'BANK_BLOCK'
    }
  },
  {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    script: 'Bengali',
    family: 'Indo-Aryan',
    speakersMillions: 97.2,
    region: 'West Bengal, Tripura, Assam (Barak Valley)',
    sampleScamPhrase: {
      phrase: 'আপনার সিম কার্ড এবং ব্যাঙ্ক অ্যাকাউন্ট বন্ধ হয়ে যাবে, এখুনি OTP টা বলুন।',
      romanized: 'Apanar SIM card ebong bank account bondho hoye jabe, ekhuni OTP ta bolun.',
      english: 'Your SIM card and bank account will be suspended, tell the OTP right now.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    script: 'Tamil',
    family: 'Dravidian',
    speakersMillions: 69.0,
    region: 'Tamil Nadu, Puducherry',
    sampleScamPhrase: {
      phrase: 'வணக்கம், உங்கள் வங்கி கணக்கு முடக்கப்பட்டுள்ளது, உடனடியாக OTP பகிருங்கள்.',
      romanized: 'Vanakkam, ungal vangi kanakku mudakkappattulladhu, udanadiyaga OTP share pannunga.',
      english: 'Greetings, your bank account is suspended, share the OTP immediately.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    script: 'Telugu',
    family: 'Dravidian',
    speakersMillions: 81.1,
    region: 'Andhra Pradesh, Telangana, Yanam',
    sampleScamPhrase: {
      phrase: 'నమస్కారం, మీ క్రెడిట్ కార్డు బ్లాక్ చేయబడింది, వెంటనే OTP చెప్పండి.',
      romanized: 'Namaskaram, mee credit card block cheyabadindi, ventane OTP cheppandi.',
      english: 'Hello, your credit card has been blocked, tell the OTP right away.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    script: 'Kannada',
    family: 'Dravidian',
    speakersMillions: 43.7,
    region: 'Karnataka',
    sampleScamPhrase: {
      phrase: 'ನಮಸ್ಕಾರ, ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆ ಅಮಾನತುಗೊಂಡಿದೆ, ದಯವಿಟ್ಟು OTP ಹೇಳಿ.',
      romanized: 'Namaskara, nimma bank khaate amanathugondide, dayavittu OTP heli.',
      english: 'Greetings, your bank account is suspended, please state the OTP.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'ml',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    script: 'Malayalam',
    family: 'Dravidian',
    speakersMillions: 34.8,
    region: 'Kerala, Lakshadweep, Mahe',
    sampleScamPhrase: {
      phrase: 'നമസ്കാരം, നിങ്ങളുടെ ബാങ്ക് അക്കൗണ്ട് താൽക്കാലികമായി ബ്ലോക്ക് ചെയ്തിരിക്കുന്നു, വേഗം OTP പറയൂ.',
      romanized: 'Namaskaram, ningalude bank account thalkalamayi block cheythirikkunnu, vegam OTP parayoo.',
      english: 'Hello, your bank account has been temporarily blocked, quickly tell the OTP.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'pa',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    script: 'Gurmukhi',
    family: 'Indo-Aryan',
    speakersMillions: 33.1,
    region: 'Punjab, Haryana, Delhi',
    sampleScamPhrase: {
      phrase: 'ਸਤਿ ਸ਼੍ਰੀ ਅਕਾਲ, ਤੁਹਾਡਾ ਪੈਨਸ਼ਨ ਖਾਤਾ ਬੰਦ ਹੋ ਰਿਹਾ ਹੈ, ਤੁਰੰਤ OTP ਦੱਸੋ।',
      romanized: 'Sat Sri Akal, tuhada pension khata band ho reha hai, turant OTP dasso.',
      english: 'Greetings, your pension account is closing, immediately tell the OTP.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'or',
    name: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    script: 'Odia',
    family: 'Indo-Aryan',
    speakersMillions: 37.5,
    region: 'Odisha',
    sampleScamPhrase: {
      phrase: 'ନମସ୍କାର, ଆପଣଙ୍କ ବ୍ୟାଙ୍କ ଆକାଉଣ୍ଟ ବନ୍ଦ ହୋଇଯିବ, ଶୀଘ୍ର OTP କୁହନ୍ତୁ।',
      romanized: 'Namaskar, apananka bank account band hoijiba, shighra OTP kuhantu.',
      english: 'Hello, your bank account will be closed, tell the OTP quickly.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'as',
    name: 'Assamese',
    nativeName: 'অসমীয়া',
    script: 'Bengali-Assamese',
    family: 'Indo-Aryan',
    speakersMillions: 15.3,
    region: 'Assam, Northeast States',
    sampleScamPhrase: {
      phrase: 'নমস্কাৰ, আপোনাৰ বেংক একাউণ্ট বন্ধ কৰা হ’ব, অতি সোনকালে OTP কওক।',
      romanized: 'Nomoskar, aponar bank account bondho kora hobo, oti xonkale OTP kouk.',
      english: 'Greetings, your bank account will be deactivated, speak the OTP immediately.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'ur',
    name: 'Urdu',
    nativeName: 'اردو',
    script: 'Nastaliq / Perso-Arabic',
    family: 'Indo-Aryan',
    speakersMillions: 50.7,
    isRTL: true,
    region: 'Telangana, UP, Bihar, J&K, Delhi, Maharashtra',
    sampleScamPhrase: {
      phrase: 'آپ کے بینک اکاؤنٹ کی تصدیق درکار ہے، فوراً او ٹی پی بتائیں ورنہ رقم ضبط ہو جائے گی۔',
      romanized: 'Aap ke bank account ki tasdeeq darkar hai, foran OTP batayein warna raqam zabt ho jayegi.',
      english: 'Your bank account verification is pending, give OTP immediately or funds will be confiscated.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'sa',
    name: 'Sanskrit',
    nativeName: 'संस्कृतम्',
    script: 'Devanagari',
    family: 'Indo-Aryan',
    speakersMillions: 0.025,
    region: 'Pan-India Classical & Academic Centers (Uttarakhand, Karnataka)',
    sampleScamPhrase: {
      phrase: 'भोः महोदय, भवतः वित्तकोशलेखः अवरुद्धः भविष्यति, सत्वरम् प्रमाणसङ्ख्यां वदतु।',
      romanized: 'Bhoh mahodaya, bhavatah vittakosalekhah avaruddhah bhavisyati, satvaram pramanasankhyam vadatu.',
      english: 'Respected sir, your bank record will be blocked, state the verification number immediately.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'kok',
    name: 'Konkani',
    nativeName: 'कोंकणी',
    script: 'Devanagari / Roman / Kannada',
    family: 'Indo-Aryan',
    speakersMillions: 2.3,
    region: 'Goa, Coastal Karnataka, Maharashtra',
    sampleScamPhrase: {
      phrase: 'नमस्कार, तुमचें बँक खातें बंद जातलें, बेगीन OTP सांगात.',
      romanized: 'Namaskar, tumche bank khate bond zathle, begin OTP sangat.',
      english: 'Hello, your bank account will be closed, tell the OTP quickly.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'mni',
    name: 'Manipuri (Meitei)',
    nativeName: 'মৈতৈলোন্ / ꯃꯩꯇꯩꯂꯣꯟ',
    script: 'Meetei Mayek / Bengali',
    family: 'Tibeto-Burman',
    speakersMillions: 1.8,
    region: 'Manipur, Assam, Tripura',
    sampleScamPhrase: {
      phrase: 'নখোইগী বেঙ্ক একাউন্ট থিংজিনখিগনি, অথুবা মতমদা OTP হাইবীয়ু।',
      romanized: 'Nakhoigi bank account thingjinkhigani, athuba matamda OTP haibiyu.',
      english: 'Your bank account will be locked, tell the OTP right now.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'brx',
    name: 'Bodo',
    nativeName: 'बड़ो',
    script: 'Devanagari',
    family: 'Tibeto-Burman',
    speakersMillions: 1.5,
    region: 'Bodoland (Assam), Meghalaya',
    sampleScamPhrase: {
      phrase: 'नोंथांनि बेंक एकाउन्टआ बन्द जागोन, हरखाबैनो OTP खौ खिन्था।',
      romanized: 'Nongthangni bank account-a bondo zagon, horkhabaino OTP-khou khintha.',
      english: 'Your bank account will be closed, immediately disclose the OTP.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'doi',
    name: 'Dogri',
    nativeName: 'डोगरी',
    script: 'Devanagari',
    family: 'Indo-Aryan',
    speakersMillions: 2.6,
    region: 'Jammu & Kashmir, Himachal Pradesh, Punjab',
    sampleScamPhrase: {
      phrase: 'नमस्ते, तुंदा बैंक खाता बंद होई जाग, जल्दी कने OTP दस्सो।',
      romanized: 'Namaste, tunda bank khata band hoi jaag, jaldi kane OTP dasso.',
      english: 'Namaste, your bank account will be closed, quickly tell the OTP.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'mai',
    name: 'Maithili',
    nativeName: 'मैथिली',
    script: 'Devanagari / Tirhuta',
    family: 'Indo-Aryan',
    speakersMillions: 13.6,
    region: 'Bihar (Mithila), Jharkhand',
    sampleScamPhrase: {
      phrase: 'प्रणाम, अहाँक बैंक खाता बंद भऽ जाएत, तुरंते OTP बताउ।',
      romanized: 'Pranam, ahank bank khata band bha jaet, turante OTP batau.',
      english: 'Greetings, your bank account will be closed, tell the OTP right away.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'ks',
    name: 'Kashmiri',
    nativeName: 'कॉशुर / كٲشُر',
    script: 'Perso-Arabic / Devanagari',
    family: 'Indo-Aryan (Dardic)',
    speakersMillions: 6.8,
    isRTL: true,
    region: 'Jammu & Kashmir',
    sampleScamPhrase: {
      phrase: 'تُہند بینک اکاؤنٹ گژھِ بند، جلدی ونِو او ٹی پی۔',
      romanized: 'Tuhund bank account gatshi band, jaldi vaniv OTP.',
      english: 'Your bank account will be shut down, quickly tell the OTP.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'sat',
    name: 'Santali',
    nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ',
    script: 'Ol Chiki',
    family: 'Austroasiatic',
    speakersMillions: 7.4,
    region: 'Jharkhand, Odisha, West Bengal, Bihar',
    sampleScamPhrase: {
      phrase: 'ᱟᱢᱟᱜ ᱵᱮᱝᱠ ᱠᱷᱟᱛᱟ ᱵᱚᱸᱫᱚᱜ-ᱟ, ᱩᱥᱟᱹᱨᱟ ᱛᱮ OTP ᱞᱟᱹᱭ ᱢᱮ᱾',
      romanized: 'Amak bank khata bondog-a, usara te OTP lai me.',
      english: 'Your bank account will be blocked, tell the OTP immediately.',
      intent: 'OTP_THEFT'
    }
  },
  {
    code: 'sd',
    name: 'Sindhi',
    nativeName: 'سنڌي / सिन्धी',
    script: 'Perso-Arabic / Devanagari',
    family: 'Indo-Aryan',
    speakersMillions: 2.8,
    isRTL: true,
    region: 'Gujarat (Kutch), Maharashtra, Rajasthan',
    sampleScamPhrase: {
      phrase: 'توهان جو بينڪ کاتو بند ٿي ويندو، فوراً او ٽي پي ٻڌايو.',
      romanized: 'Tohan jo bank khaato band thee veendo, foran OTP budhayo.',
      english: 'Your bank account will be closed, immediately inform the OTP.',
      intent: 'OTP_THEFT'
    }
  }
];

// UI Localization Dictionary across core representative languages
export const UI_TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    appTitle: 'VoiceShield AI',
    appSubtitle: 'Pan-India Real-Time Deepfake Detection & Impersonation Defense',
    tabUploadLab: 'Audio Upload & 7-Step Lab',
    tabInterceptor: 'SOC Interceptor',
    tabMicLab: 'Mic DSP Lab',
    tabVoiceDna: 'Voice DNA Vault',
    tabFraudGraph: 'Fraud Graph',
    tabForensics: 'Sec 65B Forensics',
    tabBlueprint: 'Architecture',
    tabMultilingual: 'Pan-India Multilingual Shield',
    tabRuralEdge: 'Rural / Edge AI Strategy',
    systemStatus: 'CORE ENGINE: ONLINE',
    panIndiaProtocol: 'National Multilingual Defense // 22 Languages Active',
    voiceTrustScore: 'Voice Trust Score (VTS)',
    syntheticProbability: 'Synthetic Probability',
    speakerMatch: 'Speaker Match',
    threatDetected: 'THREAT DETECTED',
    authenticVerified: 'AUTHENTIC HUMAN VERIFIED',
    terminateCall: 'TERMINATE SIP CALL',
    isolateEntity: 'Isolate Forensic Node',
    alertTriggered: 'NATIONAL 1930 / I4C ALERT DISPATCHED',
    emailAlerts: 'EMAIL ALERTS',
    confidence: 'Confidence',
    languageDetected: 'Language Identified',
    accentDetected: 'Regional Accent Profile',
    threatCategory: 'Threat Intent Category',
    originalScript: 'Original Indic Speech Transcript',
    phoneticScript: 'Phonetic Romanized Script',
    englishTranslation: 'Normalized English Translation',
    vtsFormula: 'VTS Matrix Fusion',
  },
  hi: {
    appTitle: 'वॉयसशील्ड AI',
    appSubtitle: 'अखिल भारतीय रियल-टाइम डीपफेक वॉयस क्लोनिंग रोकथाम प्रणाली',
    tabUploadLab: 'ऑडियो विश्लेषण लैब',
    tabInterceptor: 'एसओसी लाइव इंटरसेप्टर',
    tabMicLab: 'माइक डीएसपी लैब',
    tabVoiceDna: 'वॉयस डीएनए वॉल्ट',
    tabFraudGraph: 'फ्रॉड नेटवर्क ग्राफ',
    tabForensics: 'धारा 65B फॉरेंसिक',
    tabBlueprint: 'आर्किटेक्चर ब्लूप्रिंट',
    tabMultilingual: 'अखिल भारतीय बहुभाषी सुरक्षा',
    tabRuralEdge: 'ग्रामीण / एज एआई रणनीति',
    systemStatus: 'मुख्य इंजन: सक्रिय',
    panIndiaProtocol: 'राष्ट्रीय बहुभाषी सुरक्षा प्रोटोकॉल // 22 भाषाएं सक्रिय',
    voiceTrustScore: 'वॉयस ट्रस्ट स्कोर (VTS)',
    syntheticProbability: 'नकली आवाज की संभावना',
    speakerMatch: 'स्पीकर मिलान',
    threatDetected: 'गंभीर खतरा पाया गया',
    authenticVerified: 'प्रामाणिक मानव आवाज सत्यापित',
    terminateCall: 'कॉल तुरंत काटें (eBPF)',
    isolateEntity: 'फॉरेंसिक नोड अलग करें',
    alertTriggered: 'राष्ट्रीय 1930 / I4C अलर्ट जारी',
    emailAlerts: 'ईमेल अलर्ट',
    confidence: 'सटीकता',
    languageDetected: 'पहचानी गई भाषा',
    accentDetected: 'क्षेत्रीय लहजा (Accent)',
    threatCategory: 'धोखाधड़ी की श्रेणी',
    originalScript: 'मूल भाषा ऑडियो ट्रांसक्रिप्ट',
    phoneticScript: 'ध्वन्यात्मक रोमन ट्रांसक्रिप्ट',
    englishTranslation: 'मानकीकृत अंग्रेजी अनुवाद',
    vtsFormula: 'VTS मैट्रिक्स फ्यूजन',
  },
  gu: {
    appTitle: 'વોઈસશીલ્ડ AI',
    appSubtitle: 'અખિલ ભારતીય રિયલ-ટાઇમ ડીપફેક અવાજ ઓળખ અને છેતરપિંડી નિવારણ',
    tabUploadLab: 'ઓડિયો અપલોડ અને 7-સ્ટેપ લેબ',
    tabInterceptor: 'SOC લાઈવ ઇન્ટરસેપ્ટર',
    tabMicLab: 'માઈક DSP લેબ',
    tabVoiceDna: 'વોઈસ DNA વૉલ્ટ',
    tabFraudGraph: 'ફ્રોડ નેટવર્ક ગ્રાફ',
    tabForensics: 'કલમ 65B ફોરેન્સિક',
    tabBlueprint: 'આર્કિટેક્ચર બ્લુપ્રિન્ટ',
    tabMultilingual: 'અખિલ ભારતીય બહુભાષી રક્ષા',
    tabRuralEdge: 'ગ્રામીણ / એજ એઆઇ રણનીતિ',
    systemStatus: 'મુખ્ય એન્જિન: સક્રિય',
    panIndiaProtocol: 'રાષ્ટ્રીય બહુભાષી સુરક્ષા પ્રોટોકોલ // 22 ભાષાઓ કાર્યરત',
    voiceTrustScore: 'વોઈસ ટ્રસ્ટ સ્કોર (VTS)',
    syntheticProbability: 'નકલી અવાજની સંભાવના',
    speakerMatch: 'સ્પીકર મેચ',
    threatDetected: 'જોખમ શોધી કાઢ્યું',
    authenticVerified: 'અસલી માનવ અવાજ પ્રમાણિત',
    terminateCall: 'કોલ તરત જ કાપો',
    isolateEntity: 'ફોરેન્સિક નોડ અલગ કરો',
    alertTriggered: 'રાષ્ટ્રીય 1930 / I4C એલર્ટ જારી',
    emailAlerts: 'ઈમેલ એલર્ટ્સ',
    confidence: 'ચોકસાઈ',
    languageDetected: 'ઓળખાયેલી ભાષા',
    accentDetected: 'પ્રાદેશિક લહેજો (Accent)',
    threatCategory: 'છેતરપિંડીનો પ્રકાર',
    originalScript: 'મૂળ ગુજરાતી ઓડિયો લખાણ',
    phoneticScript: 'રોમનાઇઝ્ડ ઉચ્ચારણ લખાણ',
    englishTranslation: 'અંગ્રેજી અનુવાદ',
    vtsFormula: 'VTS મેટ્રિક્સ ફ્યુઝન',
  },
  ta: {
    appTitle: 'வாய்ஸ்ஷீல்ட் AI',
    appSubtitle: 'அகில இந்திய நிகழ்நேர குரல் நகல் கண்டறிதல் மற்றும் மோசடி பாதுகாப்பு',
    tabUploadLab: 'ஆடியோ பகுப்பாய்வு கூடம்',
    tabInterceptor: 'SOC நேரடி இடைமறிப்பு',
    tabMicLab: 'மைக் DSP கூடம்',
    tabVoiceDna: 'குரல் DNA பெட்டகம்',
    tabFraudGraph: 'மோசடி வலைப்பின்னல்',
    tabForensics: 'பிரிவு 65B தடயவியல்',
    tabBlueprint: 'கட்டமைப்பு திட்டம்',
    tabMultilingual: 'அகில இந்திய பல்மொழி பாதுகாப்பு',
    systemStatus: 'முதன்மை இயந்திரம்: இயங்குகிறது',
    panIndiaProtocol: 'தேசிய பல்மொழி பாதுகாப்பு நெறிமுறை // 22 மொழிகள் இயக்கம்',
    voiceTrustScore: 'குரல் நம்பிக்கை மதிப்பீடு (VTS)',
    syntheticProbability: 'செயற்கை குரல் நிகழ்தகவு',
    speakerMatch: 'பேச்சாளர் பொருத்தம்',
    threatDetected: 'அச்சுறுத்தல் கண்டறியப்பட்டது',
    authenticVerified: 'உண்மையான மனித குரல் சரிபார்க்கப்பட்டது',
    terminateCall: 'அழைப்பை துண்டிக்கவும்',
    isolateEntity: 'தடயவியல் முனையத்தை தனிமைப்படுத்து',
    alertTriggered: 'தேசிய 1930 / I4C எச்சரிக்கை அனுப்பப்பட்டது',
    emailAlerts: 'மின்னஞ்சல் எச்சரிக்கைகள்',
    confidence: 'நம்பகத்தன்மை',
    languageDetected: 'கண்டறியப்பட்ட மொழி',
    accentDetected: 'பிராந்திய உச்சரிப்பு (Accent)',
    threatCategory: 'மோசடி வகை',
    originalScript: 'அசல் மொழி உரை',
    phoneticScript: 'ஒலியியல் ரோமானிய உரை',
    englishTranslation: 'ஆங்கில மொழிபெயர்ப்பு',
    vtsFormula: 'VTS மேட்ரிக்ஸ் இணைவு',
  },
  bn: {
    appTitle: 'ভয়েসশীল্ড AI',
    appSubtitle: 'প্যান-ইন্ডিয়া রিয়েল-টাইম ডিপফেক ভয়েস ক্লোন শনাক্তকরণ প্ল্যাটফর্ম',
    tabUploadLab: 'অডিও বিশ্লেষণ ল্যাব',
    tabInterceptor: 'এসওসি ইন্টারসেপ্টর',
    tabMicLab: 'মাইক ডিএসপি ল্যাব',
    tabVoiceDna: 'ভয়েস ডিএনএ ভল্ট',
    tabFraudGraph: 'জালিয়াতি নেটওয়ার্ক গ্রাফ',
    tabForensics: 'ধারা ৬৫B ফরেনসিক',
    tabBlueprint: 'স্থাপত্য ব্লুপ্রিন্ট',
    tabMultilingual: 'প্যান-ইন্ডিয়া বহুভাষিক সুরক্ষা',
    systemStatus: 'কোর ইঞ্জিন: সক্রিয়',
    panIndiaProtocol: 'জাতীয় বহুভাষিক প্রতিরক্ষা প্রোটোকল // ২২টি ভাষা সক্রিয়',
    voiceTrustScore: 'ভয়েস ট্রাস্ট স্কোর (VTS)',
    syntheticProbability: 'কৃত্রিম কণ্ঠস্বরের সম্ভাবনা',
    speakerMatch: 'স্পিকার ম্যাচ',
    threatDetected: 'হুমকি শনাক্ত হয়েছে',
    authenticVerified: 'আসল মানব কণ্ঠস্বর যাচাইকৃত',
    terminateCall: 'কল সাথে সাথে বন্ধ করুন',
    isolateEntity: 'ফরেনসিক নোড আলাদা করুন',
    alertTriggered: 'জাতীয় ১৯৩০ / I4C সতর্কতা পাঠানো হয়েছে',
    emailAlerts: 'ইমেল সতর্কতা',
    confidence: 'নির্ভুলতা',
    languageDetected: 'চিহ্নিত ভাষা',
    accentDetected: 'আঞ্চলিক টান (Accent)',
    threatCategory: 'প্রতারণার ধরন',
    originalScript: 'মূল ভাষার ট্রান্সক্রিপ্ট',
    phoneticScript: 'রোমানাইজড উচ্চারণ',
    englishTranslation: 'ইংরেজি অনুবাদ',
    vtsFormula: 'VTS ম্যাট্রিক্স ফিউশন',
  },
  te: {
    appTitle: 'వాయిస్‌షీల్డ్ AI',
    appSubtitle: 'పాన్-ఇండియా రియల్-టైమ్ వాయిస్ క్లోనింగ్ డిటెక్షన్ ప్లాట్‌ఫారమ్',
    tabUploadLab: 'ఆడియో విశ్లేషణ ల్యాబ్',
    tabInterceptor: 'SOC లైవ్ ఇంటర్‌సెప్టర్',
    tabMicLab: 'మైక్ DSP ల్యాబ్',
    tabVoiceDna: 'వాయిస్ DNA వాల్ట్',
    tabFraudGraph: 'ఫ్రాడ్ నెట్‌వర్క్ గ్రాఫ్',
    tabForensics: 'సెక్షన్ 65B ఫోరెన్సిక్స్',
    tabBlueprint: 'ఆర్కిటెక్చర్ బ్లూప్రింట్',
    tabMultilingual: 'పాన్-ఇండియా బహుభాషా రక్షణ',
    systemStatus: 'కోర్ ఇంజిన్: ఆన్‌లైన్',
    panIndiaProtocol: 'జాతీయ బహుభాషా రక్షణ ప్రోటోకాల్ // 22 భాషలు యాక్టివ్',
    voiceTrustScore: 'వాయిస్ ట్రస్ట్ స్కోర్ (VTS)',
    syntheticProbability: 'కృత్రిమ వాయిస్ సంభావ్యత',
    speakerMatch: 'స్పీకర్ మ్యాచ్',
    threatDetected: 'ముప్పు కనుగొనబడింది',
    authenticVerified: 'నిజమైన మానవ స్వరం ధృవీకరించబడింది',
    terminateCall: 'కాల్ వెంటనే నిలిపివేయండి',
    isolateEntity: 'ఫోరెన్సిక్ నోడ్ వేరుచేయండి',
    alertTriggered: 'జాతీయ 1930 / I4C హెచ్చరిక పంపబడింది',
    emailAlerts: 'ఇమెయిల్ అలర్ట్స్',
    confidence: 'ఖచ్చితత్వం',
    languageDetected: 'గుర్తించబడిన భాష',
    accentDetected: 'ప్రాంతీయ ఉచ్చారణ (Accent)',
    threatCategory: 'మోసం వర్గం',
    originalScript: 'మూల భాష ట్రాన్స్‌క్రిప్ట్',
    phoneticScript: 'రోమనీకరణ ఉచ్చారణ',
    englishTranslation: 'ఆంగ్ల అనువాదం',
    vtsFormula: 'VTS మ్యాట్రిక్స్ ఫ్యూజన్',
  },
  mr: {
    appTitle: 'व्हॉइसशील्ड AI',
    appSubtitle: 'अखिल भारतीय रिअल-टाइम डीपफेक व्हॉइस क्लोन शोध व संरक्षण प्रणाली',
    tabUploadLab: 'ऑडिओ विश्लेषण लॅब',
    tabInterceptor: 'SOC थेट इंटरसेप्टर',
    tabMicLab: 'माइक DSP लॅब',
    tabVoiceDna: 'व्हॉइस DNA वॉल्ट',
    tabFraudGraph: 'फ्रॉड नेटवर्क आलेख',
    tabForensics: 'कलम 65B फॉरेन्सिक्स',
    tabBlueprint: 'रचना आराखडा',
    tabMultilingual: 'अखिल भारतीय बहुभाषिक संरक्षण',
    systemStatus: 'मुख्य इंजिन: सुरू',
    panIndiaProtocol: 'राष्ट्रीय बहुभाषिक संरक्षण // २२ भाषा सक्रिय',
    voiceTrustScore: 'व्हॉइस ट्रस्ट स्कोअर (VTS)',
    syntheticProbability: 'सिंथेटिक आवाजाची शक्यता',
    speakerMatch: 'स्पीकर पडताळणी',
    threatDetected: 'धोका आढळला',
    authenticVerified: 'मूळ मानवी आवाज प्रमाणित',
    terminateCall: 'कॉल तात्काळ थांबवा',
    isolateEntity: 'फॉरेन्सिक नोड वेगळे करा',
    alertTriggered: 'राष्ट्रीय 1930 / I4C सतर्कता जारी',
    emailAlerts: 'ईमेल अलर्ट',
    confidence: 'अचूकता',
    languageDetected: 'ओळखलेली भाषा',
    accentDetected: 'प्रादेशिक लहेजा (Accent)',
    threatCategory: 'फसवणुकीचा प्रकार',
    originalScript: 'मूळ मजकूर',
    phoneticScript: 'रोमनाइज्ड उच्चार',
    englishTranslation: 'इंग्रजी भाषांतर',
    vtsFormula: 'VTS मॅट्रिक्स फ्यूजन',
  },
  ur: {
    appTitle: 'وائس شیلڈ AI',
    appSubtitle: 'آل انڈیا ریئل ٹائم ڈیپ فیک وائس کلوننگ اور دھوکہ دہی روک تھام پلیٹ فارم',
    tabUploadLab: 'آڈیو تجزیہ لیب',
    tabInterceptor: 'ایس او سی لائیو انٹرسیپٹر',
    tabMicLab: 'مائیک ڈی ایس پی لیب',
    tabVoiceDna: 'وائس ڈی این اے والٹ',
    tabFraudGraph: 'فراڈ نیٹ ورک گراف',
    tabForensics: 'سیکشن 65B فارنزک',
    tabBlueprint: 'آرکیٹیکچر بلیو پرنٹ',
    tabMultilingual: 'آل انڈیا کثیر لسانی تحفظ',
    systemStatus: 'بنیادی انجن: آن لائن',
    panIndiaProtocol: 'قومی کثیر لسانی دفاعی پروٹوکول // 22 زبانیں فعال',
    voiceTrustScore: 'وائس ٹرسٹ سکور (VTS)',
    syntheticProbability: 'جعلی آواز کا امکان',
    speakerMatch: 'اسپیکر میچ',
    threatDetected: 'سنگین خطرہ شناخت ہوا',
    authenticVerified: 'حقیقی انسانی آواز تصدیق شدہ',
    terminateCall: 'کال فوراً منقطع کریں',
    isolateEntity: 'فارنزک نوڈ الگ کریں',
    alertTriggered: 'قومی 1930 / I4C الرٹ جاری',
    emailAlerts: 'ای میل الرٹس',
    confidence: 'درستگی',
    languageDetected: 'شناخت شدہ زبان',
    accentDetected: 'علاقائی لہجہ',
    threatCategory: 'دھوکہ دہی کی قسم',
    originalScript: 'اصل متن',
    phoneticScript: 'رومن ہجے',
    englishTranslation: 'انگریزی ترجمہ',
    vtsFormula: 'وی ٹی ایس میٹرکس فیوژن',
  }
};

// Cross-lingual Multilingual Scam Intent Matrix Data
export interface MultilingualScamIntentScenario {
  id: string;
  category: 'DIGITAL_ARREST' | 'OTP_THEFT' | 'CEO_RTGS_WIRE' | 'SENIOR_PENSION_KYC' | 'FAMILY_KIDNAP_EXTORTION';
  threatName: string;
  riskScore: number; // Always language-invariant (e.g. 95)
  tactics: string[];
  phrasesByLanguage: Record<string, {
    script: string;
    romanized: string;
    detectedKeywords: string[];
    syntheticProbability: number;
    vocoderDiscontinuity: string;
  }>;
}

export const MULTILINGUAL_SCAM_SCENARIOS: MultilingualScamIntentScenario[] = [
  {
    id: 'scam-digital-arrest',
    category: 'DIGITAL_ARREST',
    threatName: 'Digital Arrest & Law Enforcement Impersonation',
    riskScore: 96,
    tactics: ['Simulated Legal Coercion', 'Isolation Mandate (Do not disconnect)', 'Supreme Court Escrow Demand'],
    phrasesByLanguage: {
      en: {
        script: 'This is CBI Cyber Crime Bureau Delhi. An illegal parcel with narcotics and 14 fake passports registered to your Aadhaar has been seized. You are placed under 48-hour Digital Arrest.',
        romanized: 'This is CBI Cyber Crime Bureau Delhi. An illegal parcel with narcotics and 14 fake passports registered to your Aadhaar has been seized. You are placed under 48-hour Digital Arrest.',
        detectedKeywords: ['CBI Cyber Crime Bureau', 'illegal parcel', 'narcotics', 'fake passports', 'Aadhaar seized', 'Digital Arrest'],
        syntheticProbability: 95.8,
        vocoderDiscontinuity: 'HiFi-GAN 3.84 kHz Phase Shift + Robotic Formant Monotony'
      },
      hi: {
        script: 'यह केंद्रीय जांच ब्यूरो (CBI) साइबर सेल नई दिल्ली है। आपके आधार कार्ड पर 16 फर्जी बैंक खाते और नशीली दवाओं का पार्सल पकड़ा गया है। सुप्रीम कोर्ट के आदेश पर आप डिजिटल अरेस्ट में हैं।',
        romanized: 'Yeh Kendriya Jaanch Bureau (CBI) Cyber Cell New Delhi hai. Aapke Aadhaar card par 16 farzi bank khaate aur nasheeli dawao ka parcel pakda gaya hai. Supreme Court ke aadesh par aap Digital Arrest mein hain.',
        detectedKeywords: ['केंद्रीय जांच ब्यूरो (CBI)', 'आधार कार्ड', 'फर्जी बैंक खाते', 'नशीली दवाओं का पार्सल', 'सुप्रीम कोर्ट', 'डिजिटल अरेस्ट'],
        syntheticProbability: 96.2,
        vocoderDiscontinuity: 'XTTS-v2 Glottal Residual Blur + Pitch Quantization at 160Hz'
      },
      gu: {
        script: 'હું મુંબઈ ક્રાઈમ બ્રાન્ચ અને CBI હેડક્વાર્ટરથી ડેપ્યુટી કમિશનર બોલું છું. તમારા આધાર કાર્ડ પરથી ૫૮ લાખનું મની લોન્ડરિંગ થયું છે. જો તમે કોલ કાપશો તો સ્થાનિક પોલીસ ૨૦ મિનિટમાં તમારા ઘરે પહોંચશે.',
        romanized: 'Hu Mumbai Crime Branch ane CBI headquarters thi Deputy Commissioner bolu chu. Tamara Aadhaar card parthi 58 lakh nu money laundering thayu che. Jo tame call kapsho to sthanik police 20 minute ma tamara ghare pahonchshe.',
        detectedKeywords: ['CBI હેડક્વાર્ટર', 'આધાર કાર્ડ', 'મની લોન્ડરિંગ', 'કોલ કાપશો તો', 'પોલીસ ઘરે પહોંચશે'],
        syntheticProbability: 96.5,
        vocoderDiscontinuity: 'Bark Neural Vocoder Phase Inversion in Retroflex Consonants (ટ/ઠ/ડ)'
      },
      ta: {
        script: 'இது சிபிஐ (CBI) சைபர் கிரைம் தலைமையகம். உங்கள் ஆதார் எண் மூலம் போதைப்பொருள் கடத்தல் நடந்துள்ளது. உச்ச நீதிமன்ற உத்தரவின்படி நீங்கள் டிஜிட்டல் காவலில் வைக்கப்பட்டுள்ளீர்கள்.',
        romanized: 'Idhu CBI Cyber Crime thalaimaiyagam. Ungal Aadhaar en moolam bodhai porul kadathal nadandhulladhu. Ucha needhimandra utharavin padi neengal Digital Arrest-il vaikka pattu ullirgal.',
        detectedKeywords: ['சிபிஐ (CBI)', 'ஆதார் எண்', 'போதைப்பொருள்', 'உச்ச நீதிமன்றம்', 'டிஜிட்டல் காவல் (Digital Arrest)'],
        syntheticProbability: 95.9,
        vocoderDiscontinuity: 'ElevenLabs Tamil Multilingual-v2 Temporal Phase Smearing at 4.2 kHz'
      },
      bn: {
        script: 'আমি কলকাতা সাইবার ক্রাইম এবং সিবিআই হেডকোয়ার্টার থেকে বলছি। আপনার আধার নম্বরে ফেক পাসপোর্ট ও মানি লন্ডারিং পাওয়া গেছে। অবিলম্বে স্কাইপ ভিডিও কলে আসুন, আপনি ডিজিটাল অ্যারেস্টে আছেন।',
        romanized: 'Ami Kolkata Cyber Crime ebong CBI headquarters theke bolchi. Apanar Aadhaar nombore fake passport o money laundering paoya geche. Obilombe Skype video colle ashun, apni Digital Arreste achen.',
        detectedKeywords: ['সাইবার ক্রাইম', 'সিবিআই (CBI)', 'আধার নম্বর', 'মানি লন্ডারিং', 'ডিজিটাল অ্যারেস্ট'],
        syntheticProbability: 96.1,
        vocoderDiscontinuity: 'VALL-E Zero-Shot Residual Inversion in Bengali Vowel Harmonics'
      },
      te: {
        script: 'ఇది ఢిల్లీ సిబిఐ (CBI) క్రైమ్ బ్రాంచ్. మీ ఆధార్ కార్డుతో అనుసంధానించబడిన కొరియర్‌లో నిషేధిత డ్రగ్స్ దొరికాయి. మీరు ఇప్పుడు సుప్రీంకోర్టు డిజిటల్ అరెస్టులో ఉన్నారు, కాల్ కట్ చేయవద్దు.',
        romanized: 'Idi Delhi CBI Crime Branch. Mee Aadhaar card tho anusandhaninchabadina courier lo nishedhita drugs dorikayi. Meeru ippudu Supreme Court Digital Arrest lo unnaru, call cut cheyavoddu.',
        detectedKeywords: ['సిబిఐ (CBI)', 'ఆధార్ కార్డు', 'నిషేధిత డ్రగ్స్', 'సుప్రీంకోర్టు', 'డిజిటల్ అరెస్ట్', 'కాల్ కట్ చేయవద్దు'],
        syntheticProbability: 95.7,
        vocoderDiscontinuity: 'FastSpeech2-Indic Pitch Tracking Anomaly on Dravidian Vowel Lengthening'
      },
      mr: {
        script: 'मी मुंबई पोलिस आणि सीबीआय (CBI) सायबर सेल मधून बोलत आहे. तुमच्या आधार कार्डवर बेकायदेशीर पार्सल सापडले आहे. त्वरित व्हिडिओ कॉलवर या, तुम्ही आता डिजिटल अरेस्ट मध्ये आहात.',
        romanized: 'Mi Mumbai Police aani CBI Cyber Cell madhun bolat aahe. Tumchya Aadhaar card var bekaaydesheer parcel saapadle aahe. Tvarit video call var yaa, tumhi aataa Digital Arrest madhe aahaat.',
        detectedKeywords: ['मुंबई पोलिस', 'सीबीआय (CBI)', 'आधार कार्ड', 'बेकायदेशीर पार्सल', 'डिजिटल अरेस्ट'],
        syntheticProbability: 96.0,
        vocoderDiscontinuity: 'HiFi-GAN High-Frequency Spectral Cutoff at 3.92 kHz'
      },
      ur: {
        script: 'یہ دہلی سی بی آئی اور سائبر کرائم برانچ ہے۔ آپ کے آدھار کارڈ پر مشتبہ پارسل برآمد ہوا ہے۔ آپ فوری طور پر ڈیجیٹل کسٹڈی میں ہیں، کال مت کاٹیں۔',
        romanized: 'Yeh Delhi CBI aur Cyber Crime branch hai. Aap ke Aadhaar card par mushtaba parcel baramad hua hai. Aap foran Digital Custody mein hain, call mat kaatein.',
        detectedKeywords: ['سی بی آئی (CBI)', 'آدھار کارڈ', 'مشتبہ پارسل', 'ڈیجیٹل کسٹڈی', 'کال مت کاٹیں'],
        syntheticProbability: 95.4,
        vocoderDiscontinuity: 'XTTS-v2 Phase Delay in Fricatives /خ/ and /ف/'
      }
    }
  },
  {
    id: 'scam-otp-bank-freeze',
    category: 'OTP_THEFT',
    threatName: 'Banking KYC Expiry & Immediate OTP Theft',
    riskScore: 94,
    tactics: ['Artificial Urgency (10-minute deadline)', 'Fake Bank Executive Authority', 'Confiscation Threat'],
    phrasesByLanguage: {
      en: {
        script: 'Dear customer, your State Bank of India account will be deactivated within 10 minutes due to expired PAN-Aadhaar linking. State the 6-digit verification OTP immediately.',
        romanized: 'Dear customer, your State Bank of India account will be deactivated within 10 minutes due to expired PAN-Aadhaar linking. State the 6-digit verification OTP immediately.',
        detectedKeywords: ['State Bank of India', 'account deactivated', 'expired PAN-Aadhaar', '6-digit verification OTP'],
        syntheticProbability: 93.8,
        vocoderDiscontinuity: 'LPC Residual Rigidity & Sub-audible Vocoder Drone'
      },
      hi: {
        script: 'नमस्ते, मैं भारतीय स्टेट बैंक के मुंबई मुख्य कार्यालय से बोल रहा हूँ। आपका बैंक खाता आज रात 12 बजे ब्लॉक हो जाएगा। अभी आपके फोन पर 6 अंकों का OTP आया है, तुरंत बताइए।',
        romanized: 'Namaste, main State Bank of India ke Mumbai mukhya karyalaya se bol raha hoon. Aapka bank khata aaj raat 12 baje block ho jayega. Abhi aapke phone par 6 anko ka OTP aaya hai, turant bataiye.',
        detectedKeywords: ['भारतीय स्टेट बैंक', 'खाता ब्लॉक हो जाएगा', '6 अंकों का OTP', 'तुरंत बताइए'],
        syntheticProbability: 94.4,
        vocoderDiscontinuity: 'Acoustic Phase Discontinuity at Voiced Aspirated Stops (भ/ध/घ)'
      },
      gu: {
        script: 'નમસ્તે સર, હું SBI હેડ ઓફિસમાંથી સિનિયર મેનેજર વાત કરું છું. તમારું એકાઉન્ટ KYC અપડેટ વગર સસ્પેન્ડ થઈ રહ્યું છે. બેંક તરફથી મોકલેલો 6 આંકડાનો OTP આપો જેથી એકાઉન્ટ ચાલુ રહે.',
        romanized: 'Namaste sir, hu SBI head office mathi Senior Manager vaat karu chu. Tamaru account KYC update vagar suspend thai rahyu che. Bank taraf thi moklelo 6 aakda no OTP aapo jethi account chaalu rahe.',
        detectedKeywords: ['SBI હેડ ઓફિસ', 'એકાઉન્ટ સસ્પેન્ડ', 'KYC અપડેટ', '6 આંકડાનો OTP આપો'],
        syntheticProbability: 94.7,
        vocoderDiscontinuity: 'HiFi-GAN Phase Jitter across Gujarati Murmured Vowels'
      },
      ta: {
        script: 'வணக்கம், நான் ஸ்டேட் பாங்க் ஆஃப் இந்தியா தலைமை அலுவலகத்தில் இருந்து பேசுகிறேன். உங்கள் வங்கி கணக்கு இன்றோடு நிறுத்தப்படும். உங்கள் மொபைலுக்கு வந்த OTP எண்ணை உடனே சொல்லுங்கள்.',
        romanized: 'Vanakkam, naan State Bank of India thalaimai aluvalagathil irundhu pesugiren. Ungal vangi kanakku indrodu niruthapadum. Ungal mobile-ku vandha OTP ennai udane sollungal.',
        detectedKeywords: ['ஸ்டேட் பாங்க் ஆஃப் இந்தியா', 'கணக்கு நிறுத்தப்படும்', 'OTP எண்ணை உடனே சொல்லுங்கள்'],
        syntheticProbability: 93.9,
        vocoderDiscontinuity: 'XTTS-v2 Sub-band Phase Blur in Tamil Geminates (ட்ட/த்த)'
      },
      te: {
        script: 'నమస్కారం, నేను స్టేట్ బ్యాంక్ ఆఫ్ ఇండియా హెడ్ ఆఫీస్ నుండి మాట్లాడుతున్నాను. మీ అకౌంట్ ఇప్పుడే రద్దు చేయబడుతుంది. మీ మొబైల్‌కు వచ్చిన 6 అంకెల OTP ని వెంటనే చెప్పండి.',
        romanized: 'Namaskaram, nenu State Bank of India head office nundi matladutunnanu. Mee account ippude raddu cheyabadutundi. Mee mobile-ku vachina 6 ankela OTP ni ventane cheppandi.',
        detectedKeywords: ['స్టేట్ బ్యాంక్ ఆఫ్ ఇండియా', 'అకౌంట్ రద్దు చేయబడుతుంది', '6 అంకెల OTP', 'వెంటనే చెప్పండి'],
        syntheticProbability: 94.2,
        vocoderDiscontinuity: 'Synthesized Glottal Pulse Phase Flattener'
      },
      bn: {
        script: 'নমস্কার, আমি স্টেট ব্যাংক হেড অফিস থেকে বলছি। আপনার সেভিংস অ্যাকাউন্ট কেওয়াইসি না থাকায় ব্লক হতে চলেছে। এখনই মোবাইলে আসা ৬ সংখ্যার ওটিপি (OTP) কোডটি শেয়ার করুন।',
        romanized: 'Nomoskar, ami State Bank head office theke bolchi. Apanar savings account KYC na thakay block hote choleche. Ekhoni mobile-e asha 6 songkhar OTP code-ti share korun.',
        detectedKeywords: ['স্টেট ব্যাংক হেড অফিস', 'অ্যাকাউন্ট ব্লক', '৬ সংখ্যার ওটিপি (OTP) কোডটি শেয়ার করুন'],
        syntheticProbability: 94.5,
        vocoderDiscontinuity: 'Bark Neural Phase Blur in Bengali Retroflex Flap (ড়/ঢ়)'
      },
      mr: {
        script: 'नमस्कार, मी एसबीआय (SBI) मुख्य शाखेतून बोलत आहे. तुमचे बँक खाते केवायसी थकीत असल्याने ब्लॉक होत आहे. त्वरित आलेला ६ अंकी OTP सांगा नाहीतर खाते बंद होईल.',
        romanized: 'Namaskar, mi SBI mukhya shaakhetun bolat aahe. Tumche bank khate KYC thakit aslyane block hot aahe. Tvarit aalelaa 6 anki OTP sangaa nahitar khate band hoil.',
        detectedKeywords: ['एसबीआय (SBI)', 'खाते ब्लॉक होत आहे', '६ अंकी OTP सांगा'],
        syntheticProbability: 94.1,
        vocoderDiscontinuity: 'WaveNet Residual Jitter on Marathi Retroflex Lateral (ळ)'
      },
      ur: {
        script: 'محترم گاہک، آپ کا بینک اکاؤنٹ کے وائی سی کی میعاد ختم ہونے کی وجہ سے 15 منٹ میں بند کر دیا جائے گا۔ اپنے فون پر آیا ہوا 6 ہندسوں کا OTP فوراً بتائیں۔',
        romanized: 'Mohtaram gaahak, aap ka bank account KYC ki meyaad khatam hone ki wajah se 15 minute mein band kar diya jayega. Apne phone par aaya hua 6 hindso ka OTP foran batayein.',
        detectedKeywords: ['بینک اکاؤنٹ بند', 'کے وائی سی', '6 ہندسوں کا OTP', 'فوراً بتائیں'],
        syntheticProbability: 93.6,
        vocoderDiscontinuity: 'Neural Vocoder Phase Smear on Nastaliq Phonetic Onsets'
      }
    }
  },
  {
    id: 'scam-ceo-rtgs-wire',
    category: 'CEO_RTGS_WIRE',
    threatName: 'Executive CEO Voice Clone & Urgent RTGS Transfer',
    riskScore: 97,
    tactics: ['Executive Authority Impersonation', 'Bypass Secondary Approval', 'Confidential Vendor Acquisition Escrow'],
    phrasesByLanguage: {
      en: {
        script: 'Pooja, this is Sunil Sharma. I am in an emergency board meeting with the Ministry. Disregard standard email sign-off and release the 45 Lakhs RTGS escrow to vendor account immediately.',
        romanized: 'Pooja, this is Sunil Sharma. I am in an emergency board meeting with the Ministry. Disregard standard email sign-off and release the 45 Lakhs RTGS escrow to vendor account immediately.',
        detectedKeywords: ['Sunil Sharma', 'emergency board meeting', 'disregard standard email', 'release 45 Lakhs RTGS', 'immediately'],
        syntheticProbability: 97.4,
        vocoderDiscontinuity: 'Zero-Shot Diffusion Vocoder Phase Cancellation at 2.4 - 3.2 kHz'
      },
      hi: {
        script: 'पूजा, मैं सुनील शर्मा (MD) बोल रहा हूँ। मैं अभी वित्त मंत्रालय की आपातकालीन बैठक में हूँ। ईमेल अप्रूवल का इंतज़ार मत करो और 45 लाख का RTGS तुरंत वेंडर के खाते में ट्रांसफर करो।',
        romanized: 'Pooja, main Sunil Sharma (MD) bol raha hoon. Main abhi Vitta Mantralaya ki aapatkaleen baithak mein hoon. Email approval ka intezaar mat karo aur 45 Lakhs ka RTGS turant vendor ke khaate mein transfer karo.',
        detectedKeywords: ['सुनील शर्मा (MD)', 'आपातकालीन बैठक', 'ईमेल अप्रूवल का इंतज़ार मत करो', '45 लाख का RTGS', 'तुरंत ट्रांसफर करो'],
        syntheticProbability: 97.8,
        vocoderDiscontinuity: 'XTTS-v2 Phase Inversion & Formant Rigidity under Cloned Timbre'
      },
      gu: {
        script: 'પૂજા, હું સુનિલ શર્મા બોલું છું. હું અત્યારે દિલ્હી મંત્રાલયની ઈમરજન્સી મીટિંગમાં છું. સામાન્ય ઈમેલ પ્રોટોકોલ બાયપાસ કરો અને ૪૫ લાખનું RTGS પેમેન્ટ તાત્કાલિક રીલીઝ કરો.',
        romanized: 'Pooja, hu Sunil Sharma bolu chu. Hu atyare Delhi Mantralaya ni emergency meeting ma chu. Samanya email protocol bypass karo ane 45 lakh nu RTGS payment tatkalik release karo.',
        detectedKeywords: ['સુનિલ શર્મા', 'ઈમરજન્સી મીટિંગ', 'ઈમેલ પ્રોટોકોલ બાયપાસ કરો', '૪૫ લાખનું RTGS', 'તાત્કાલિક રીલીઝ કરો'],
        syntheticProbability: 97.6,
        vocoderDiscontinuity: 'HiFi-GAN Glottal Dispersion in High-Energy Gujarati Stops'
      },
      ta: {
        script: 'பூஜா, நான் சுனில் சர்மா (மேனேஜிங் டைரக்டர்) பேசுகிறேன். அமைச்சகத்துடனான அவசர கூட்டத்தில் உள்ளேன். மின்னஞ்சல் ஒப்புதலுக்கு காத்திருக்காமல் உடனடியாக 45 லட்சத்தை RTGS செய்யுங்கள்.',
        romanized: 'Pooja, naan Sunil Sharma (Managing Director) pesugiren. Amaichagathudanana avasara koottathil ullen. Min-anchal oppudhalukku kaathirukkamal udanadiyaga 45 latchathai RTGS seyyungal.',
        detectedKeywords: ['சுனில் சர்மா', 'அவசர கூட்டம்', 'மின்னஞ்சல் ஒப்புதலுக்கு காத்திருக்காமல்', '45 லட்சத்தை RTGS செய்யுங்கள்'],
        syntheticProbability: 97.1,
        vocoderDiscontinuity: 'Phase Discontinuity at 3.84 kHz in Dravidian Affricates'
      },
      te: {
        script: 'పూజా, నేను సునీల్ శర్మ (ఎండీ) మాట్లాడుతున్నాను. నేను అత్యవసర బోర్డు సమావేశంలో ఉన్నాను. ఈమెయిల్ అప్రూవల్ కోసం ఆగకుండా వెంటనే 45 లక్షల RTGS ను వెండర్ ఖాతాకు బదిలీ చేయండి.',
        romanized: 'Pooja, nenu Sunil Sharma (MD) matladutunnanu. Nenu atyavasara board samaveshamlo unnanu. Email approval kosam aagakunda ventane 45 lakshala RTGS nu vendor khaataku badili cheyandi.',
        detectedKeywords: ['సునీల్ శర్మ (ఎండీ)', 'అత్యవసర బోర్డు సమావేశం', 'ఈమెయిల్ అప్రూవల్ కోసం ఆగకుండా', '45 లక్షల RTGS', 'వెంటనే బదిలీ చేయండి'],
        syntheticProbability: 97.3,
        vocoderDiscontinuity: 'Bark Neural Vocoder Phase Asymmetry'
      },
      bn: {
        script: 'পূজা, আমি সুনীল শর্মা (এমডি) বলছি। আমি মিনিস্ট্রির জরুরি মিটিংয়ে আছি। সাধারণ ইমেল স্বাক্ষরের অপেক্ষা না করে এখুনি ভেন্ডর অ্যাকাউন্টে ৪৫ লক্ষ টাকার RTGS ট্র্যান্সফার সম্পন্ন করো।',
        romanized: 'Pooja, ami Sunil Sharma (MD) bolchi. Ami Ministry-r joruri meeting-e achi. Sadharon email swakkhorer opekkha na kore ekhuni vendor accounte 45 lokkho takar RTGS transfer somponno koro.',
        detectedKeywords: ['সুনীল শর্মা (এমডি)', 'জরুরি মিটিংয়ে', 'ইমেল স্বাক্ষরের অপেক্ষা না করে', '৪৫ লক্ষ টাকার RTGS', 'এখুনি ট্র্যান্সফার সম্পন্ন করো'],
        syntheticProbability: 97.5,
        vocoderDiscontinuity: 'VALL-E Glottal Waveform Synthesis Artifacts'
      },
      mr: {
        script: 'पूजा, मी सुनील शर्मा (एमडी) बोलतोय. मी मंत्रालयाच्या तातडीच्या बैठकीत आहे. ईमेल मंजुरीची वाट पाहू नका आणि तात्काळ ४५ लाखांचे RTGS व्हेंडरच्या खात्यात वर्ग करा.',
        romanized: 'Pooja, mi Sunil Sharma (MD) boltoy. Mi Mantralayachya taatadichya baithakit aahe. Email manjurichi vaat pahu naka aani taatkal 45 lakhache RTGS vendorchya khaatyat varga kara.',
        detectedKeywords: ['सुनील शर्मा (एमडी)', 'तातडीच्या बैठकीत', 'ईमेल मंजुरीची वाट पाहू नका', '४५ लाखांचे RTGS', 'तात्काळ वर्ग करा'],
        syntheticProbability: 97.2,
        vocoderDiscontinuity: 'AASIST Graph High-Frequency Jitter at 4.1 kHz'
      },
      ur: {
        script: 'پوجا، میں سنیل شرما بول رہا ہوں۔ میں اس وقت وزارت کی ہنگامی میٹنگ میں ہوں۔ ای میل کی تصدیق کا انتظار نہ کریں اور فوری طور پر 45 لاکھ کا RTGS وینڈر کے اکاؤنٹ میں ٹرانسفر کریں۔',
        romanized: 'Pooja, main Sunil Sharma bol raha hoon. Main is waqt Wizarat ki hangami meeting mein hoon. Email ki tasdeeq ka intezaar na karein aur foran 45 Lakh ka RTGS vendor ke account mein transfer karein.',
        detectedKeywords: ['سنیل شرما', 'ہنگامی میٹنگ', 'ای میل کی تصدیق کا انتظار نہ کریں', '45 لاکھ کا RTGS', 'فوری ٹرانسفر کریں'],
        syntheticProbability: 96.9,
        vocoderDiscontinuity: 'Phase Inversion in Voiced Aspirated Stops'
      }
    }
  }
];

// Regional Indian Accent DSP Normalization Profiles
export interface RegionalAccentProfile {
  id: string;
  name: string;
  region: string;
  phoneticTraits: string[];
  f0MeanHz: number;
  f0StdDevHz: number;
  pitchContourCharacteristic: string;
  accentCompensationModel: string;
  samplePhrase: string;
}

export const REGIONAL_ACCENT_PROFILES: RegionalAccentProfile[] = [
  {
    id: 'accent-gujarati-saurashtra',
    name: 'Gujarati (Saurashtra & Surati Dialect)',
    region: 'Western India (Saurashtra, Surat, Ahmedabad)',
    phoneticTraits: ['Murmured Vowels (શ્ / ષ split loss)', 'Retroflex Flap Insertion (ળ / ડ)', 'Syllable-Timed Rhythm with Rising Tone on Questions'],
    f0MeanHz: 168.4,
    f0StdDevHz: 34.2,
    pitchContourCharacteristic: 'High pitch dynamic range with sharp terminal rise on interrogative particles (ને? / કે?)',
    accentCompensationModel: 'IndicWav2Vec-CMVN-Gujarati (Normalizes retroflex vowel nasalization)',
    samplePhrase: 'કેમ છો ભાઈ, તમારું બેંક એકાઉન્ટ વેરિફિકેશન બાકી છે ને?'
  },
  {
    id: 'accent-hindi-bhojpuri',
    name: 'Hindi (Bhojpuri / Purvanchal & Bihar Belt)',
    region: 'Northern / Eastern India (Eastern UP, Bihar, Jharkhand)',
    phoneticTraits: ['Intervocalic /r/ and /l/ substitution', 'Aspiration Preservation in Voiced Stops', 'Mora-Timed Pitch Accent on Root Morphemes'],
    f0MeanHz: 154.2,
    f0StdDevHz: 28.6,
    pitchContourCharacteristic: 'Steady baseline pitch with abrupt terminal drops on imperative verbs (करऽ / जाव)',
    accentCompensationModel: 'Conformer-CTC-Bhojpuri-Adaptive (Compensates for retroflex flaps without losing vocoder phase)',
    samplePhrase: 'का हो भैया, बैंक से बोलतानी, जल्दी से आपन OTP बताईं।'
  },
  {
    id: 'accent-south-dravidian-english',
    name: 'South Indian Accent (Tamil / Telugu / Malayalam English)',
    region: 'Southern India (Chennai, Hyderabad, Bengaluru, Kochi)',
    phoneticTraits: ['Retroflex /t/ and /d/ in English Consonants', 'Vowel Epenthesis in Word-Initial Clusters (/sp/, /st/ -> /isp/, /ist/)', 'Consistent Pitch Cadence across Stress'],
    f0MeanHz: 162.8,
    f0StdDevHz: 22.4,
    pitchContourCharacteristic: 'Low F0 variance with flat rhythmic cadence; high spectral stability in vowel centers',
    accentCompensationModel: 'ECAPA-TDNN-Dravidian-Invariant (Disentangles speaker timbre from retroflex dental formant shift)',
    samplePhrase: 'Sir, simply verify your KYC details from your registered mobile number.'
  },
  {
    id: 'accent-northeast-assamese',
    name: 'North-East Dialect (Assamese / Manipuri Belt)',
    region: 'Northeastern India (Guwahati, Imphal, Shillong, Dimapur)',
    phoneticTraits: ['Velar Fricative /x/ for Sanskrit Sibilants (স/শ/ষ -> /x/)', 'Loss of Retroflex/Dental Distinction', 'Tonal Cadence Influences on High Vowels'],
    f0MeanHz: 174.5,
    f0StdDevHz: 36.1,
    pitchContourCharacteristic: 'Melodic tonal contours with subtle micro-prosodic inflections on glottal onsets',
    accentCompensationModel: 'IndicWhisper-NE-Acoustic-Filter (Preserves /x/ fricative spectral energy at 3.5kHz from being flagged as vocoder noise)',
    samplePhrase: 'নমস্কাৰ, আপোনাৰ বেংক শাখাৰ পৰা ফোন কৰিছোঁ, সোনকালে কথাটো বুজি লওক।'
  },
  {
    id: 'accent-rural-haryanvi-punjabi',
    name: 'North Rural Dialect (Haryanvi / Malwa Punjabi)',
    region: 'Northwest Rural India (Hisar, Rohtak, Bathinda, Sangrur)',
    phoneticTraits: ['Heavy Voicing and Glottal Reinforcement', 'Tone-Pitch Inversion on Murmured Consonants (ਘ, ਝ, ਢ, ਧ, ਭ)', 'High Acoustic Energy in Lower Formants (F1 < 500Hz)'],
    f0MeanHz: 148.0,
    f0StdDevHz: 42.0,
    pitchContourCharacteristic: 'High vocal effort index with tonal contours replacing voiced aspirates; high harmonic richness',
    accentCompensationModel: 'RawNet2-Glottal-Elastic-Normalizer (Distinguishes organic chest resonance from synthetic loudness overdrive)',
    samplePhrase: 'ओ ताऊ, थारे बैंक खाते का काम रुक रह्या सै, जल्दी टोकन नंबर बता दे।'
  }
];

// Open-Source Indian Speech Datasets & Roadmap
export interface IndianSpeechDataset {
  id: string;
  name: string;
  institution: string;
  languagesCount: number;
  totalHours: number;
  license: string;
  description: string;
  useCaseInVoiceShield: string;
  coverage: string;
}

export const INDIAN_SPEECH_DATASETS: IndianSpeechDataset[] = [
  {
    id: 'ds-ai4bharat-indic-speech',
    name: 'AI4Bharat Kathbath & Shruti Corpus',
    institution: 'IIT Madras & AI4Bharat',
    languagesCount: 22,
    totalHours: 25000,
    license: 'CC-BY-4.0 / MIT Open',
    description: 'Largest crowd-sourced and read-speech open dataset across all 22 official Indian languages with multi-dialect coverage.',
    useCaseInVoiceShield: 'Pre-training base acoustic feature extractors, zero-shot Language ID (LID) classifier, and multilingual ASR acoustic models.',
    coverage: 'All 22 Scheduled Indian Languages with rural, semi-urban, and urban regional speakers.'
  },
  {
    id: 'ds-bhashini-open-gov',
    name: 'Bhashini National Language Translation Mission Corpus',
    institution: 'Ministry of Electronics and Information Technology (MeitY)',
    languagesCount: 22,
    totalHours: 40000,
    license: 'Government Open Data License (India)',
    description: 'National multilingual speech corpus curated for e-governance, voice banking, citizen helplines, and public service delivery.',
    useCaseInVoiceShield: 'Fine-tuning Whisper Large-v3 and IndicWhisper on citizen helpline dialogues and government identity verification domains.',
    coverage: 'Pan-India 700+ districts with real-world mobile and telephony recording channels.'
  },
  {
    id: 'ds-iit-madras-indic-tts',
    name: 'IIT Madras IndicTTS Speech Database',
    institution: 'IIT Madras & Consortium of Indic Universities',
    languagesCount: 13,
    totalHours: 12000,
    license: 'Research Open Access',
    description: 'Studio-grade phonetically balanced recordings of native speakers in Hindi, Gujarati, Tamil, Telugu, Bengali, Marathi, Malayalam, Kannada, Odia, Assamese, etc.',
    useCaseInVoiceShield: 'Gold standard for clean human vocal tract resonance and natural glottal LPC residual baseline metrics.',
    coverage: '13 Major Indian Linguistic Zones with dual male and female native speakers.'
  },
  {
    id: 'ds-mozilla-common-voice-indic',
    name: 'Mozilla Common Voice (Indic Language Subsets)',
    institution: 'Mozilla Foundation & Global Open Source Community',
    languagesCount: 18,
    totalHours: 8500,
    license: 'CC0 Public Domain',
    description: 'Crowd-sourced multi-device speech recordings covering everyday spoken Indian English, Hindi, Tamil, Bengali, Marathi, Punjabi, Gujarati, Urdu, and Kannada.',
    useCaseInVoiceShield: 'Evaluating ASR robustness under diverse microphone hardware, room acoustics, and ambient street noise.',
    coverage: '18 Indian Languages with diverse age groups (18 to 75+ years).'
  },
  {
    id: 'ds-telecom-scam-corpus',
    name: 'National Vishing & Telecom Fraud Corpus (VoiceShield Proprietary + NCRP Logs)',
    institution: 'VoiceShield AI in collaboration with I4C / CERT-In Case Logs',
    languagesCount: 22,
    totalHours: 3500,
    license: 'Strict Law Enforcement & Research Confidentiality',
    description: 'Real-world unauthenticated VoIP, PSTN, and IMS recordings of Mewat, Jamtara, and overseas Digital Arrest and KYC extortion calls across 14 languages.',
    useCaseInVoiceShield: 'Training the Qwen/Gemini Intent Classification Engine, threat keyword spotting, and SIP gateway anomaly detectors.',
    coverage: 'Extortion calls collected across North, West, South, and East India cybercrime clusters.'
  },
  {
    id: 'ds-synthetic-clone-benchmark',
    name: 'Indic Synthetic Voice Clone Deepfake Benchmark (ISVD-2026)',
    institution: 'VoiceShield AI Research Labs',
    languagesCount: 22,
    totalHours: 15000,
    license: 'Academic & Defense Open Access',
    description: 'Synthesized audio samples generated across 18 modern TTS engines (XTTS-v2, ElevenLabs Multilingual-v2, Bark, VALL-E, HiFi-GAN, FastSpeech2-Indic, OpenVoice-v2) in 22 languages.',
    useCaseInVoiceShield: 'Training and calibrating AASIST and RawNet2 anti-spoofing classifiers to achieve <0.83% Equal Error Rate (EER) across all Indian languages.',
    coverage: 'Cross-vocoder, cross-language synthetic clone attack matrix.'
  }
];
