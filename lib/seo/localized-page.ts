import type { Metadata } from 'next';
import {
  isSupportedLang,
  getTranslations,
  type LangTranslations,
} from '@/lib/i18n/translations';
import { buildFeatureAlternates } from '@/lib/seo/alternates';
import { getSiteUrl } from '@/lib/utils/site';

export type LocalizedPageKey =
  | 'home'
  | 'stories'
  | 'highlights'
  | 'reels'
  | 'posts'
  | 'profileViewer'
  | 'storySaver'
  | 'instagramToMp4';

export async function createLocalizedMetadata(
  params: Promise<{ lang: string }>,
  sectionKey: LocalizedPageKey,
  featurePath: string
): Promise<Metadata> {
  const { lang } = await params;
  if (!isSupportedLang(lang)) {
    return {};
  }
  const content = getTranslations(lang)[sectionKey];
  const baseUrl = getSiteUrl();
  const cleanFeature =
    featurePath === '/'
      ? ''
      : featurePath && !featurePath.startsWith('/')
      ? `/${featurePath}`
      : featurePath;

  return {
    title: {
      absolute: content.metaTitle,
    },
    description: content.metaDescription,
    alternates: buildFeatureAlternates(cleanFeature, lang),
    openGraph: {
      title: content.metaTitle,
      description: content.metaDescription,
      url: `${baseUrl}/${lang}${cleanFeature}`,
      locale: lang,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: content.metaTitle,
      description: content.metaDescription,
    },
  };
}
