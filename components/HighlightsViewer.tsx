'use client';

import React, { useState, useEffect, useRef } from 'react';
import { HighlightResult, MediaItem } from '@/lib/instagram/types';
import { StoriesViewer } from './StoriesViewer';
import { Folder, Loader2, Play, Download, X, Maximize2, Film, AlertCircle } from 'lucide-react';

interface HighlightsViewerProps {
  highlights: HighlightResult[];
  username?: string;
}

const VIDEO_EXT_RE = /\.(mp4|mov|webm)(\?|$)/i;

function formatDuration(seconds?: number): string {
  if (!seconds || !Number.isFinite(seconds) || seconds <= 0) return '';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function getProxyUrl(rawUrl: string): string {
  return `/api/media?url=${encodeURIComponent(rawUrl)}`;
}

export function HighlightsViewer({ highlights: initialHighlights, username = '' }: HighlightsViewerProps) {
  const [highlights, setHighlights] = useState<HighlightResult[]>(initialHighlights);
  const [selectedHighlightId, setSelectedHighlightId] = useState<string | null>(null);
  const [loadingHighlightId, setLoadingHighlightId] = useState<string | null>(null);
  const [highlightError, setHighlightError] = useState<string | null>(null);
  const [viewerState, setViewerState] = useState<{ highlightId: string; index: number } | null>(null);
  const slidesSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setHighlights(initialHighlights);
    setSelectedHighlightId(null);
    setLoadingHighlightId(null);
    setHighlightError(null);
    setViewerState(null);
  }, [initialHighlights, username]);

  const fetchHighlightItems = async (hl: HighlightResult) => {
    setLoadingHighlightId(hl.id);
    setHighlightError(null);
    try {
      const res = await fetch(
        `/api/highlights?highlightId=${encodeURIComponent(hl.id)}&username=${encodeURIComponent(username)}`
      );
      const data = await res.json();
      if (!data.success) {
        setHighlightError(data.error?.message || 'Could not load highlight slides. Please try again.');
        return;
      }

      const loadedItems: MediaItem[] = Array.isArray(data.data) ? data.data : [];
      setHighlights((prev) =>
        prev.map((item) =>
          item.id === hl.id
            ? { ...item, items: loadedItems, mediaCount: loadedItems.length || item.mediaCount }
            : item
        )
      );
    } catch (err) {
      console.error('Failed to load highlight slides:', err);
      setHighlightError('Network error while loading highlight slides. Please try again.');
    } finally {
      setLoadingHighlightId(null);
    }
  };

  const handleHighlightClick = async (hl: HighlightResult) => {
    setSelectedHighlightId(hl.id);
    setHighlightError(null);

    if (!hl.items || hl.items.length === 0) {
      await fetchHighlightItems(hl);
    }

    requestAnimationFrame(() => {
      slidesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  if (highlights.length === 0) {
    return (
      <div className="bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 rounded-2xl p-12 text-center text-slate-500 dark:text-zinc-400 backdrop-blur-sm shadow-xs">
        <Folder className="w-10 h-10 mx-auto mb-2 text-slate-400 dark:text-zinc-600 stroke-1" />
        <p className="text-base font-semibold text-slate-900 dark:text-zinc-200">No story highlights</p>
        <p className="text-sm mt-1 text-slate-500 dark:text-zinc-500">
          This account has no pinned story highlights on their profile.
        </p>
      </div>
    );
  }

  const selectedHighlight = highlights.find((h) => h.id === selectedHighlightId) || null;
  const viewerHighlight = viewerState ? highlights.find((h) => h.id === viewerState.highlightId) || null : null;

  return (
    <div className="space-y-6">
      {/* Highlight Albums Selector */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 sm:gap-4">
        {highlights.map((hl) => {
          const isLoading = loadingHighlightId === hl.id;
          const isSelected = selectedHighlightId === hl.id;
          const coverUrl = hl.coverUrl ? getProxyUrl(hl.coverUrl) : '';
          const itemCount = hl.items?.length || hl.mediaCount || 0;

          return (
            <button
              key={hl.id}
              type="button"
              onClick={() => handleHighlightClick(hl)}
              className={`group flex flex-col items-center gap-2 text-center cursor-pointer rounded-2xl p-2 transition-all border ${
                isSelected
                  ? 'bg-pink-50/70 dark:bg-pink-500/10 border-pink-400/70 dark:border-pink-500/50 shadow-xs'
                  : 'border-transparent hover:bg-slate-100/70 dark:hover:bg-zinc-900/60'
              }`}
            >
              <div
                className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-full p-[3px] transition-transform group-hover:scale-105 ${
                  isSelected
                    ? 'bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600'
                    : 'bg-slate-200 dark:bg-zinc-800 group-hover:bg-gradient-to-tr group-hover:from-yellow-400 group-hover:via-pink-500 group-hover:to-purple-600'
                }`}
              >
                <div className="w-full h-full rounded-full overflow-hidden bg-zinc-900 border-2 border-white dark:border-zinc-950 relative">
                  {coverUrl ? (
                    <img
                      src={coverUrl}
                      alt={hl.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        if (hl.coverUrl && e.currentTarget.src !== hl.coverUrl) {
                          e.currentTarget.src = hl.coverUrl;
                        }
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-500">
                      <Folder className="w-6 h-6" />
                    </div>
                  )}

                  {isLoading && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-[1px]">
                      <Loader2 className="w-5 h-5 text-pink-400 animate-spin" />
                    </div>
                  )}
                </div>

                {itemCount > 0 && (
                  <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-zinc-900 dark:bg-zinc-800 text-white text-[10px] font-bold border border-white/20 shadow-xs">
                    {itemCount}
                  </span>
                )}
              </div>

              <span
                className={`text-xs font-medium line-clamp-2 max-w-[96px] leading-snug ${
                  isSelected
                    ? 'text-pink-600 dark:text-pink-400 font-semibold'
                    : 'text-slate-700 dark:text-zinc-300'
                }`}
              >
                {hl.title || 'Highlight'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Prompt when no highlight album is expanded yet */}
      {!selectedHighlight && (
        <div className="bg-white/70 dark:bg-zinc-900/40 border border-dashed border-slate-300 dark:border-zinc-800 rounded-2xl p-6 text-center text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
          Select any highlight above to preview all slides in a fast thumbnail grid, then click any slide to view in full HD.
        </div>
      )}

      {/* Selected Highlight Slides Thumbnail Grid */}
      {selectedHighlight && (
        <div
          ref={slidesSectionRef}
          className="bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 backdrop-blur-sm shadow-xs"
        >
          {/* Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200 dark:border-zinc-800">
            <div className="flex items-center gap-3 min-w-0">
              {selectedHighlight.coverUrl && (
                <img
                  src={getProxyUrl(selectedHighlight.coverUrl)}
                  alt={selectedHighlight.title}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-zinc-700 shrink-0"
                />
              )}
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-zinc-100 truncate">
                  {selectedHighlight.title || 'Highlight'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {loadingHighlightId === selectedHighlight.id
                    ? 'Loading thumbnails...'
                    : `${selectedHighlight.items.length} ${selectedHighlight.items.length === 1 ? 'slide' : 'slides'} — click any thumbnail for full HD`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {selectedHighlight.items.length > 0 && (
                <button
                  type="button"
                  onClick={() => setViewerState({ highlightId: selectedHighlight.id, index: 0 })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Play All</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setSelectedHighlightId(null);
                  setHighlightError(null);
                }}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                title="Close highlight grid"
                aria-label="Close highlight grid"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Loading Skeleton */}
          {loadingHighlightId === selectedHighlight.id && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-[9/16] rounded-xl bg-slate-200 dark:bg-zinc-800/80 animate-pulse flex items-center justify-center"
                >
                  <Loader2 className="w-5 h-5 text-slate-400 dark:text-zinc-600 animate-spin" />
                </div>
              ))}
            </div>
          )}

          {/* Error Notice */}
          {loadingHighlightId !== selectedHighlight.id && highlightError && (
            <div className="py-8 text-center flex flex-col items-center gap-2">
              <AlertCircle className="w-7 h-7 text-amber-500" />
              <p className="text-sm text-slate-700 dark:text-zinc-300">{highlightError}</p>
              <button
                type="button"
                onClick={() => fetchHighlightItems(selectedHighlight)}
                className="mt-1 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-zinc-800 text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* Empty Album Notice */}
          {loadingHighlightId !== selectedHighlight.id && !highlightError && selectedHighlight.items.length === 0 && (
            <div className="py-8 text-center text-sm text-slate-500 dark:text-zinc-400">
              No slides available in this highlight.
            </div>
          )}

          {/* Lightweight Thumbnail Grid */}
          {loadingHighlightId !== selectedHighlight.id && !highlightError && selectedHighlight.items.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {selectedHighlight.items.map((item, idx) => {
                const rawThumb =
                  item.thumbnailUrl && !VIDEO_EXT_RE.test(item.thumbnailUrl)
                    ? item.thumbnailUrl
                    : item.type !== 'video' && item.url && !VIDEO_EXT_RE.test(item.url)
                    ? item.url
                    : '';
                const proxyThumb = rawThumb ? getProxyUrl(rawThumb) : '';
                const durationLabel = item.type === 'video' ? formatDuration(item.duration) : '';

                return (
                  <div
                    key={item.id || idx}
                    onClick={() => setViewerState({ highlightId: selectedHighlight.id, index: idx })}
                    className="group relative bg-zinc-950 rounded-xl overflow-hidden cursor-pointer aspect-[9/16] shadow-sm hover:shadow-xl active:scale-[0.98] transition-all border border-slate-200 dark:border-zinc-800 hover:border-pink-500/60"
                  >
                    {proxyThumb ? (
                      <img
                        src={proxyThumb}
                        alt={`${selectedHighlight.title || 'Highlight'} slide ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          if (rawThumb && e.currentTarget.src !== rawThumb) {
                            e.currentTarget.src = rawThumb;
                          }
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-zinc-500 gap-2">
                        <Film className="w-7 h-7" />
                        <span className="text-[11px] font-medium">Video Slide</span>
                      </div>
                    )}

                    {/* Top Left: Index */}
                    <div className="absolute top-2 left-2 z-10">
                      <span className="px-1.5 py-0.5 bg-black/70 backdrop-blur-md text-white rounded-md text-[10px] font-bold border border-white/10">
                        #{idx + 1}
                      </span>
                    </div>

                    {/* Top Right: Video Indicator */}
                    {item.type === 'video' && (
                      <div className="absolute top-2 right-2 z-10">
                        <span className="px-1.5 py-0.5 bg-black/70 backdrop-blur-md text-white rounded-md text-[10px] font-semibold flex items-center gap-1 border border-white/10">
                          <Play className="w-2.5 h-2.5 fill-current text-pink-400" />
                          <span>{durationLabel || 'VIDEO'}</span>
                        </span>
                      </div>
                    )}

                    {/* Center Video Play Hint */}
                    {item.type === 'video' && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-10 h-10 rounded-full bg-black/45 backdrop-blur-xs border border-white/25 flex items-center justify-center text-white group-hover:scale-110 group-hover:bg-pink-500/80 transition-all">
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </div>
                      </div>
                    )}

                    {/* Bottom Overlay: Full HD Hint & Direct Download */}
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white text-[10px] flex items-center justify-between z-10">
                      <span className="flex items-center gap-1 font-medium text-white/85 group-hover:text-white transition-colors">
                        <Maximize2 className="w-3 h-3 text-pink-400" />
                        <span>Full HD</span>
                      </span>

                      {item.downloadUrl && (
                        <a
                          href={item.downloadUrl}
                          download
                          onClick={(e) => e.stopPropagation()}
                          className="p-1.5 rounded-lg bg-black/60 hover:bg-white/25 text-white border border-white/10 transition-colors"
                          title="Download full quality"
                          aria-label={`Download slide ${idx + 1}`}
                        >
                          <Download className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Fullscreen Stories Viewer opened at clicked slide index */}
      {viewerHighlight && viewerState && (
        <StoriesViewer
          key={`${viewerHighlight.id}_${viewerState.index}`}
          stories={viewerHighlight.items.map((it) => ({
            ...it,
            storyId: it.id,
          }))}
          initialIndex={viewerState.index}
          username={username}
          onClose={() => setViewerState(null)}
        />
      )}
    </div>
  );
}
