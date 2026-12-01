export interface SupportedLanguage {
  id: string;
  name: string;
  nativeName: string;
  flag: string;
  sampleGreeting: string;
  direction?: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { id: 'tamil', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳', sampleGreeting: 'வணக்கம்' },
  { id: 'hindi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', sampleGreeting: 'नमस्ते' },
  { id: 'telugu', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳', sampleGreeting: 'నమస్కారం' },
  { id: 'malayalam', name: 'Malayalam', nativeName: 'മലയാളം', flag: '🇮🇳', sampleGreeting: 'നമസ്കാരം' },
  { id: 'kannada', name: 'Kannada', nativeName: 'ಕನ್ನಡ', flag: '🇮🇳', sampleGreeting: 'ನಮಸ್ಕಾರ' },
  { id: 'bengali', name: 'Bengali', nativeName: 'বাংলা', flag: '🇮🇳', sampleGreeting: 'নমস্কার' },
  { id: 'marathi', name: 'Marathi', nativeName: 'मराठी', flag: '🇮🇳', sampleGreeting: 'नमस्कार' },
  { id: 'gujarati', name: 'Gujarati', nativeName: 'ગુજરાતી', flag: '🇮🇳', sampleGreeting: 'નમસ્તે' },
  { id: 'punjabi', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', flag: '🇮🇳', sampleGreeting: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ' },
  { id: 'urdu', name: 'Urdu', nativeName: 'اردو', flag: '🇮🇳', sampleGreeting: 'السلام علیکم', direction: 'rtl' },
  { id: 'english', name: 'English (Direct)', nativeName: 'English', flag: '🌐', sampleGreeting: 'Hello' },
  { id: 'other', name: 'Other Language', nativeName: 'Other', flag: '🌍', sampleGreeting: 'Welcome' },
];

export function getLanguageById(id: string): SupportedLanguage {
  return SUPPORTED_LANGUAGES.find((lang) => lang.id === id) || SUPPORTED_LANGUAGES[0];
}
