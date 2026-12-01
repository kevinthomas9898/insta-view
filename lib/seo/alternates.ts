import type { Metadata } from 'next';
import { SUPPORTED_LANGS } from '@/lib/i18n/languages';
import { getSiteUrl } from '@/lib/utils/site';

/**
 * Generates exact feature-level hreflang alternates and self-referencing canonical URL.
 * Prevents localized and sub-feature pages from inheriting homepage hreflang tags.
 */
export function buildFeatureAlternates(
  featurePath: string = '',
  currentLang?: string
): NonNullable<Metadata['alternates']> {
  const normalizedFeature =
    featurePath && !featurePath.startsWith('/') ? `/${featurePath}` : featurePath;
  const cleanFeature = normalizedFeature === '/' ? '' : normalizedFeature;

  const languages: Record<string, string> = {
    'x-default': cleanFeature || '/',
  };

  for (const lang of SUPPORTED_LANGS) {
    languages[lang] = `/${lang}${cleanFeature}`;
  }

  const canonical = currentLang
    ? `/${currentLang}${cleanFeature}`
    : cleanFeature || '/';

  return {
    canonical,
    languages,
  };
}

/**
 * Returns full absolute alternate URLs for sitemap entries.
 */
export function buildSitemapAlternates(featurePath: string = ''): {
  languages: Record<string, string>;
} {
  const baseUrl = getSiteUrl();
  const cleanFeature =
    featurePath === '/'
      ? ''
      : featurePath && !featurePath.startsWith('/')
      ? `/${featurePath}`
      : featurePath;

  const languages: Record<string, string> = {
    'x-default': `${baseUrl}${cleanFeature || ''}`,
  };

  for (const lang of SUPPORTED_LANGS) {
    languages[lang] = `${baseUrl}/${lang}${cleanFeature}`;
  }

  return { languages };
}
