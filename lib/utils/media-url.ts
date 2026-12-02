import type React from 'react';

const META_CDN_HOST_RE = /(cdninstagram\.com|fbcdn\.net|instagram\.com)$/i;

export function getProxyMediaUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('/api/media')) return rawUrl;
  return `/api/media?url=${encodeURIComponent(rawUrl)}`;
}

/**
 * Loads Meta CDN images directly in the browser (`referrerPolicy="no-referrer"`)
 * to save Vercel Origin & Data Transfer while keeping `/api/media` as fallback.
 */
export function getDirectImageUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('/')) return rawUrl;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:' && META_CDN_HOST_RE.test(parsed.hostname)) {
      return rawUrl;
    }
  } catch {
    // Fall back to proxy URL if invalid
  }
  return getProxyMediaUrl(rawUrl);
}

/**
 * Handles `<img>` load failure when direct CDN requests are blocked on a
 * client's network by seamlessly swapping `src` to `/api/media` once.
 */
export function fallbackToProxyOnError(
  e: React.SyntheticEvent<HTMLImageElement>,
  rawUrl: string
) {
  if (!rawUrl) return;
  const img = e.currentTarget;
  const proxyUrl = getProxyMediaUrl(rawUrl);
  if (!img.dataset.proxyFallback && proxyUrl) {
    img.dataset.proxyFallback = '1';
    img.src = proxyUrl;
  }
}
