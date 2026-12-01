import {
  SUPPORTED_LANGS,
  SupportedLang,
  LanguageInfo,
  LANGUAGES,
  getLanguage,
  isSupportedLang,
} from './languages';

import en from './locales/en.json';
import es from './locales/es.json';
import pt from './locales/pt.json';
import hi from './locales/hi.json';
import id from './locales/id.json';
import tr from './locales/tr.json';
import ru from './locales/ru.json';
import de from './locales/de.json';
import fr from './locales/fr.json';
import it from './locales/it.json';
import ar from './locales/ar.json';
import ja from './locales/ja.json';
import ko from './locales/ko.json';
import zh from './locales/zh.json';
import vi from './locales/vi.json';
import th from './locales/th.json';
import pl from './locales/pl.json';
import nl from './locales/nl.json';
import uk from './locales/uk.json';
import ms from './locales/ms.json';
import bn from './locales/bn.json';
import ta from './locales/ta.json';
import te from './locales/te.json';
import fil from './locales/fil.json';
import sv from './locales/sv.json';

export * from './languages';

export interface PageContent {
  metaTitle: string;
  metaDescription: string;
  heroBadge: string;
  heroTitle: string;
  heroHighlight: string;
  heroDescription: string;
  searchPlaceholder: string;
}

export interface NavContent {
  stories: string;
  highlights: string;
  reels: string;
  posts: string;
  profile: string;
  blog: string;
  faq: string;
  anonymous: string;
  noLogin: string;
}

export interface UiSectionsContent {
  searchCta: string;
  searching: string;
  trustBadge: string;
  featuresHeading: string;
  featuresSubheading: string;
  howToHeading: string;
  howToSubheading: string;
  mediaHeading: string;
  mediaSubheading: string;
  faqBadge: string;
  faqHeading: string;
  faqSubheading: string;
  toolsHeading: string;
  guidesHeading: string;
  legalHeading: string;
  watchlist?: string;
  vault?: string;
  paste?: string;
  recent?: string;
  clearAll?: string;
  top50Title?: string;
  top50Sub?: string;
  top50Badge?: string;
  explore?: string;
  collapse?: string;
}

export interface LocalizedCardItem {
  title: string;
  description: string;
}

export interface LocalizedFaqItem {
  question: string;
  answer: string;
}

export interface LangTranslations {
  nav: NavContent;
  ui: UiSectionsContent;
  featuresList?: LocalizedCardItem[];
  stepsList?: LocalizedCardItem[];
  mediaDescs?: string[];
  faqsList?: LocalizedFaqItem[];
  home: PageContent;
  stories: PageContent;
  highlights: PageContent;
  reels: PageContent;
  posts: PageContent;
  profileViewer: PageContent;
  storySaver: PageContent;
  instagramToMp4: PageContent;
}

export const TRANSLATIONS: Record<SupportedLang, LangTranslations> = {
  en: en as LangTranslations,
  es: es as LangTranslations,
  pt: pt as LangTranslations,
  hi: hi as LangTranslations,
  id: id as LangTranslations,
  tr: tr as LangTranslations,
  ru: ru as LangTranslations,
  de: de as LangTranslations,
  fr: fr as LangTranslations,
  it: it as LangTranslations,
  ar: ar as LangTranslations,
  ja: ja as LangTranslations,
  ko: ko as LangTranslations,
  zh: zh as LangTranslations,
  vi: vi as LangTranslations,
  th: th as LangTranslations,
  pl: pl as LangTranslations,
  nl: nl as LangTranslations,
  uk: uk as LangTranslations,
  ms: ms as LangTranslations,
  bn: bn as LangTranslations,
  ta: ta as LangTranslations,
  te: te as LangTranslations,
  fil: fil as LangTranslations,
  sv: sv as LangTranslations,
};

export function getTranslations(code: string): LangTranslations {
  if (isSupportedLang(code)) {
    return TRANSLATIONS[code];
  }
  return TRANSLATIONS.en;
}
