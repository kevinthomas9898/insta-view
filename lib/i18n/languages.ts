export const SUPPORTED_LANGS = [
  'en',
  'es',
  'pt',
  'hi',
  'id',
  'tr',
  'ru',
  'de',
  'fr',
  'it',
  'ar',
  'ja',
  'ko',
  'zh',
  'vi',
  'th',
  'pl',
  'nl',
  'uk',
  'ms',
  'bn',
  'ta',
  'te',
  'fil',
  'sv',
] as const;

export type SupportedLang = (typeof SUPPORTED_LANGS)[number];

export interface LanguageInfo {
  code: SupportedLang;
  name: string;
  flag: string;
}

export const LANGUAGES: Record<SupportedLang, LanguageInfo> = {
  en: { code: 'en', name: 'English', flag: '🇺🇸' },
  es: { code: 'es', name: 'Español', flag: '🇪🇸' },
  pt: { code: 'pt', name: 'Português', flag: '🇧🇷' },
  hi: { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
  id: { code: 'id', name: 'Indonesia', flag: '🇮🇩' },
  tr: { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
  ru: { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  de: { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  fr: { code: 'fr', name: 'Français', flag: '🇫🇷' },
  it: { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  ar: { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  ja: { code: 'ja', name: '日本語', flag: '🇯🇵' },
  ko: { code: 'ko', name: '한국어', flag: '🇰🇷' },
  zh: { code: 'zh', name: '中文', flag: '🇨🇳' },
  vi: { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
  th: { code: 'th', name: 'ไทย', flag: '🇹🇭' },
  pl: { code: 'pl', name: 'Polski', flag: '🇵🇱' },
  nl: { code: 'nl', name: 'Nederlands', flag: '🇳🇱' },
  uk: { code: 'uk', name: 'Українська', flag: '🇺🇦' },
  ms: { code: 'ms', name: 'Melayu', flag: '🇲🇾' },
  bn: { code: 'bn', name: 'বাংলা', flag: '🇧🇩' },
  ta: { code: 'ta', name: 'தமிழ்', flag: '🇮🇳' },
  te: { code: 'te', name: 'తెలుగు', flag: '🇮🇳' },
  fil: { code: 'fil', name: 'Filipino', flag: '🇵🇭' },
  sv: { code: 'sv', name: 'Svenska', flag: '🇸🇪' },
};

export function getLanguage(code: string): LanguageInfo {
  return LANGUAGES[code as SupportedLang] || LANGUAGES.en;
}

export function isSupportedLang(code: string): code is SupportedLang {
  return (SUPPORTED_LANGS as readonly string[]).includes(code);
}

export const LOCALIZED_FEATURE_SLUGS = new Set([
  '',
  'stories',
  'highlights',
  'reels',
  'posts',
  'profile-viewer',
  'story-saver',
  'instagram-to-mp4',
]);
