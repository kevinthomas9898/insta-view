import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/utils/site';
import { BLOG_POSTS } from '@/lib/data/blog';
import { SUPPORTED_LANGS } from '@/lib/i18n/translations';
import { buildSitemapAlternates } from '@/lib/seo/alternates';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  // Use a stable release date rather than dynamic new Date() so crawlers trust lastmod signals
  const stableReleaseDate = new Date('2026-12-01T00:00:00.000Z');

  const localizedFeatureSet = new Set([
    '',
    '/stories',
    '/highlights',
    '/reels',
    '/posts',
    '/profile-viewer',
    '/story-saver',
    '/instagram-to-mp4',
  ]);

  const coreRoutes: { path: string; freq: 'daily' | 'weekly' | 'monthly'; priority: number }[] = [
    { path: '', freq: 'daily', priority: 1.0 },
    { path: '/stories', freq: 'daily', priority: 0.9 },
    { path: '/highlights', freq: 'daily', priority: 0.95 },
    { path: '/reels', freq: 'daily', priority: 0.9 },
    { path: '/posts', freq: 'daily', priority: 0.9 },
    { path: '/profile-viewer', freq: 'daily', priority: 0.9 },
    { path: '/iganony', freq: 'daily', priority: 0.9 },
    { path: '/story-saver', freq: 'daily', priority: 0.9 },
    { path: '/instagram-to-mp4', freq: 'daily', priority: 0.9 },
    { path: '/dp-downloader', freq: 'daily', priority: 0.9 },
    { path: '/carousel-downloader', freq: 'daily', priority: 0.9 },
    { path: '/reels-audio-downloader', freq: 'daily', priority: 0.9 },
    { path: '/reel-transcriber', freq: 'daily', priority: 0.9 },
    { path: '/ig-font-generator', freq: 'weekly', priority: 0.85 },
    { path: '/ig-hashtag-generator', freq: 'weekly', priority: 0.85 },
    { path: '/instaview-vs-snapinsta', freq: 'weekly', priority: 0.85 },
    { path: '/instaview-vs-storiesig', freq: 'weekly', priority: 0.85 },
    { path: '/instaview-vs-indown', freq: 'weekly', priority: 0.85 },
    { path: '/instaview-vs-anonyig', freq: 'weekly', priority: 0.85 },
    { path: '/instaview-vs-mollygram', freq: 'weekly', priority: 0.85 },
    { path: '/instaview-vs-inflact', freq: 'weekly', priority: 0.85 },
    { path: '/instaview-vs-storiesdown', freq: 'weekly', priority: 0.85 },
    { path: '/instaview-vs-fastdl', freq: 'weekly', priority: 0.85 },
    { path: '/blog', freq: 'daily', priority: 0.8 },
    { path: '/faq', freq: 'weekly', priority: 0.8 },
    { path: '/remove-profile', freq: 'monthly', priority: 0.5 },
    { path: '/privacy', freq: 'monthly', priority: 0.5 },
    { path: '/terms', freq: 'monthly', priority: 0.5 },
  ];

  // Core Landing Pages & Tool Viewers (with feature-matched hreflang alternates)
  const corePages: MetadataRoute.Sitemap = coreRoutes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: stableReleaseDate,
    changeFrequency: route.freq,
    priority: route.priority,
    ...(localizedFeatureSet.has(route.path)
      ? { alternates: buildSitemapAlternates(route.path) }
      : {}),
  }));

  // Localized Multi-Language Pages (10 Languages x 8 Core Features = 80 URLs)
  const localizedPages: MetadataRoute.Sitemap = [];
  for (const lang of SUPPORTED_LANGS) {
    for (const feature of localizedFeatureSet) {
      localizedPages.push({
        url: `${baseUrl}/${lang}${feature}`,
        lastModified: stableReleaseDate,
        changeFrequency: 'daily',
        priority: feature === '' ? 0.95 : feature === '/highlights' || feature === '/stories' ? 0.9 : 0.85,
        alternates: buildSitemapAlternates(feature),
      });
    }
  }

  // Programmatic High-Traffic Blog Guides
  const blogPages: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...corePages, ...localizedPages, ...blogPages];
}
