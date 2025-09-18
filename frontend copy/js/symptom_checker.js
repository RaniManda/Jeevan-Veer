// Very light-weight symptom 'triage' — rule-based.
// Supports english, hindi, punjabi by simple keyword maps.

const SYMPTOM_RULES = {
  en: [
    { keywords: ['fever','temperature','hot'], triage: 'High chance of fever: consider paracetamol, hydrate. Suggest consult if >2 days.' },
    { keywords: ['cough','cold','sore throat'], triage: 'Likely respiratory infection: rest, steam, consult if breathless.' },
    { keywords: ['pain','headache','migraine'], triage: 'Pain symptoms: take rest, painkiller if safe; consult if severe.' }
  ],
  hi: [
    { keywords: ['bukhar','bukhār','bukhaar','taapmaan'], triage: 'बुखार का संकेत: पेरासिटामोल, आराम। 2 दिनों से ज्यादा हो तो डॉक्टर से मिलें।' },
    { keywords: ['khansi','gala','sardi'], triage: 'श्वसन लक्षण: आराम, भाप लें; साँस कठिन होने पर डॉक्टर देखें।' }
  ],
  pa: [
    { keywords: ['bukhar','taap','sat'], triage: 'ਬੁਖਾਰ ਦਾ ਸੰਕੇਤ: ਪੈਰਾਸੀਟਾਮੋਲ, ਪਾਣੀ ਪੀਓ। 2 ਦਿਨ ਤੋਂ ਬਾਅਦ ਡਾਕਟਰ ਲਗਦਾ ਹੈ।' },
    { keywords: ['khansi','gala','thand'], triage: 'ਖਾਂਸੀ/ਜੁਕਾਮ: ਆਰਾਮ, ਭਾਪ; ਸਾਹ ਲੈਣ ਵਿੱਚ ਦਿੱਕਤ ਹੋਵੇ ਤਾਂ ਡਾਕਟਰ।' }
  ]
};

function symptomCheck(text, lang='en') {
  text = (text||'').toLowerCase();
  const rules = SYMPTOM_RULES[lang] || SYMPTOM_RULES.en;
  for (const r of rules) {
    for (const k of r.keywords) {
      if (text.includes(k)) return r.triage;
    }
  }
  return (lang==='hi') ? 'रोग का स्पष्ट संकेत नहीं मिला — डॉक्टर से परामर्श लें।' : (lang==='pa') ? 'ਰੋਗ ਨਿਰਧਾਰਿਤ ਨਹੀਂ ਹੋਇਆ — ਡਾਕਟਰ ਨਾਲ ਸਲਾਹ ਕਰੋ।' : 'No clear match — consider consulting a doctor.';
}
