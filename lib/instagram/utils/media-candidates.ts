export interface MediaCandidate {
  url?: string;
  width?: number;
  height?: number;
}

const VIDEO_EXT_RE = /\.(mp4|mov|webm)(\?|$)/i;

/**
 * Selects a lightweight image thumbnail URL (~240-480px wide) from provider
 * media candidates so grids load quickly without downloading full-size 1080p+
 * assets. Falls back safely for videos or payloads lacking image dimensions.
 */
export function pickSmallThumbnail(
  candidates: MediaCandidate[] | undefined | null,
  fallback: string = ''
): string {
  if (!Array.isArray(candidates) || candidates.length === 0) {
    return fallback;
  }

  const imageCandidates = candidates.filter(
    (c): c is MediaCandidate & { url: string } =>
      typeof c?.url === 'string' && c.url.length > 0 && !VIDEO_EXT_RE.test(c.url)
  );

  if (imageCandidates.length === 0) {
    return fallback;
  }

  const sized = imageCandidates.filter(
    (c): c is MediaCandidate & { url: string; width: number } =>
      typeof c.width === 'number' && Number.isFinite(c.width) && c.width > 0
  );

  if (sized.length === 0) {
    return fallback || imageCandidates[imageCandidates.length - 1].url;
  }

  const ideal = sized.filter((c) => c.width >= 240 && c.width <= 480);
  if (ideal.length > 0) {
    // Prefer aspect-preserving (non-square) thumbnails when available, closest to 320px.
    const sorted = [...ideal].sort((a, b) => {
      const aSquare = typeof a.height === 'number' && a.height === a.width ? 1 : 0;
      const bSquare = typeof b.height === 'number' && b.height === b.width ? 1 : 0;
      if (aSquare !== bSquare) return aSquare - bSquare;
      return Math.abs(a.width - 320) - Math.abs(b.width - 320);
    });
    return sorted[0].url;
  }

  const atLeast150 = sized.filter((c) => c.width >= 150).sort((a, b) => a.width - b.width);
  if (atLeast150.length > 0) {
    return atLeast150[0].url;
  }

  const largestSmall = [...sized].sort((a, b) => b.width - a.width);
  return largestSmall[0].url;
}
