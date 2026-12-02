import type React from 'react';

const META_CDN_HOST_RE = /(cdninstagram\.com|fbcdn\.net|instagram\.com)$/i;
const inFlightDownloads = new Set<string>();

export type DownloadMediaLabel = 'video' | 'audio' | 'image' | 'file';

export interface DownloadNotice {
  id: number;
  phase: 'preparing' | 'started' | 'fallback';
  mediaLabel: DownloadMediaLabel;
  activeCount: number;
}

type DownloadListener = (notice: DownloadNotice | null) => void;
const downloadListeners = new Set<DownloadListener>();
let latestNoticeId = 0;
let clearNoticeTimer: ReturnType<typeof setTimeout> | null = null;

function emitDownloadNotice(notice: DownloadNotice | null, autoClearMs?: number) {
  if (clearNoticeTimer) {
    clearTimeout(clearNoticeTimer);
    clearNoticeTimer = null;
  }
  for (const listener of downloadListeners) {
    listener(notice);
  }
  if (notice && autoClearMs && inFlightDownloads.size === 0) {
    const targetId = notice.id;
    clearNoticeTimer = setTimeout(() => {
      if (latestNoticeId === targetId && inFlightDownloads.size === 0) {
        emitDownloadNotice(null);
      }
    }, autoClearMs);
  }
}

export function subscribeDownloadNotices(listener: DownloadListener): () => void {
  downloadListeners.add(listener);
  return () => {
    downloadListeners.delete(listener);
  };
}

export function inferDownloadMediaLabel(filename: string, audioOnly?: boolean): DownloadMediaLabel {
  const lower = filename.toLowerCase();
  if (audioOnly || lower.endsWith('.m4a') || lower.endsWith('.mp3')) return 'audio';
  if (lower.endsWith('.mp4') || lower.endsWith('.mov') || lower.endsWith('.webm')) return 'video';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.png') || lower.endsWith('.webp')) {
    return 'image';
  }
  return 'file';
}

export function isDirectMetaCdnUrl(rawUrl: string): boolean {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' && META_CDN_HOST_RE.test(parsed.hostname);
  } catch {
    return false;
  }
}

export function getProxyMediaUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('/api/media')) return rawUrl;
  return `/api/media?url=${encodeURIComponent(rawUrl)}`;
}

export function getProxyDownloadUrl(
  rawUrl: string,
  filename: string,
  audioOnly = false
): string {
  if (!rawUrl) return '';
  const audioParam = audioOnly ? '&audioOnly=true' : '';
  return `/api/media?url=${encodeURIComponent(rawUrl)}&download=true${audioParam}&filename=${encodeURIComponent(filename)}`;
}

/**
 * Loads Meta CDN images and MP4 streams directly in the browser to avoid
 * routing bytes through Vercel Compute, while keeping `/api/media` as fallback.
 */
export function getDirectMediaUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('/')) return rawUrl;
  if (isDirectMetaCdnUrl(rawUrl)) return rawUrl;
  return getProxyMediaUrl(rawUrl);
}

export const getDirectImageUrl = getDirectMediaUrl;

/**
 * Handles `<img>` or `<video>` load failure when direct CDN requests are blocked
 * on a client's network by seamlessly swapping `src` to `/api/media` once.
 */
export function fallbackToProxyOnError(
  e: React.SyntheticEvent<HTMLImageElement | HTMLVideoElement>,
  rawUrl: string
) {
  if (!rawUrl) return;
  const el = e.currentTarget;
  const proxyUrl = getProxyMediaUrl(rawUrl);
  if (!el.dataset.proxyFallback && proxyUrl) {
    el.dataset.proxyFallback = '1';
    el.src = proxyUrl;
    if (typeof HTMLVideoElement !== 'undefined' && el instanceof HTMLVideoElement) {
      el.load();
    }
  }
}

/**
 * Fetches media directly from Meta CDN first (CORS `*`) and falls back to
 * `/api/media` only if direct fetch fails or returns a non-OK status.
 */
export async function fetchMediaDirectFirst(rawUrl: string): Promise<Response> {
  if (isDirectMetaCdnUrl(rawUrl)) {
    try {
      const directRes = await fetch(rawUrl, { referrerPolicy: 'no-referrer' });
      if (directRes.ok) return directRes;
    } catch {
      // Fall back to proxy below
    }
  }
  return fetch(getProxyMediaUrl(rawUrl));
}

function saveBlobAsFile(blob: Blob, filename: string) {
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}

/**
 * Downloads direct Meta CDN media via client-side Blob fetch (`0 B` Vercel
 * bandwidth) with instant visual feedback and fallback to `/api/media?download=true`.
 */
export function triggerDirectDownload(
  e: React.MouseEvent<HTMLAnchorElement>,
  rawUrl: string,
  filename: string,
  options?: { fallbackHref?: string; audioOnly?: boolean }
) {
  e.stopPropagation();
  if (!rawUrl || typeof window === 'undefined') return;

  const mediaLabel = inferDownloadMediaLabel(filename, options?.audioOnly);

  if (!isDirectMetaCdnUrl(rawUrl)) {
    const id = ++latestNoticeId;
    emitDownloadNotice({ id, phase: 'started', mediaLabel, activeCount: 0 }, 2200);
    return;
  }

  e.preventDefault();
  const lockKey = `${rawUrl}::${filename}`;
  if (inFlightDownloads.has(lockKey)) {
    const id = ++latestNoticeId;
    emitDownloadNotice({
      id,
      phase: 'preparing',
      mediaLabel,
      activeCount: inFlightDownloads.size,
    });
    return;
  }

  inFlightDownloads.add(lockKey);
  const anchor = e.currentTarget;
  const prevOpacity = anchor.style.opacity;
  const prevCursor = anchor.style.cursor;
  anchor.dataset.downloading = '1';
  anchor.setAttribute('aria-busy', 'true');
  anchor.style.opacity = '0.72';
  anchor.style.cursor = 'wait';

  const startId = ++latestNoticeId;
  emitDownloadNotice({
    id: startId,
    phase: 'preparing',
    mediaLabel,
    activeCount: inFlightDownloads.size,
  });

  const fallbackHref =
    options?.fallbackHref || getProxyDownloadUrl(rawUrl, filename, options?.audioOnly);

  void (async () => {
    let usedFallback = false;
    try {
      const res = await fetchMediaDirectFirst(rawUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      let blob = await res.blob();
      if (options?.audioOnly && blob.type !== 'audio/mp4') {
        blob = new Blob([blob], { type: 'audio/mp4' });
      }
      saveBlobAsFile(blob, filename);
    } catch {
      usedFallback = true;
      window.location.assign(fallbackHref);
    } finally {
      inFlightDownloads.delete(lockKey);
      delete anchor.dataset.downloading;
      anchor.removeAttribute('aria-busy');
      anchor.style.opacity = prevOpacity;
      anchor.style.cursor = prevCursor;

      const doneId = ++latestNoticeId;
      emitDownloadNotice(
        {
          id: doneId,
          phase: usedFallback ? 'fallback' : 'started',
          mediaLabel,
          activeCount: inFlightDownloads.size,
        },
        2400
      );
    }
  })();
}
