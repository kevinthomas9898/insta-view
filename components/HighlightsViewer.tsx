'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { HighlightResult, MediaItem } from '@/lib/instagram/types';
import { pickNextSlideKeys, SlideQueueEntry } from '@/lib/instagram/utils/highlight-queue';
import { getDirectImageUrl, fallbackToProxyOnError, triggerDirectDownload } from '@/lib/utils/media-url';
import { StoriesViewer } from './StoriesViewer';
import {
  Folder,
  Loader2,
  Play,
  Download,
  X,
  Maximize2,
  Film,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface HighlightsViewerProps {
  highlights: HighlightResult[];
  username?: string;
  onOpenInSite?: (targetQuery: string) => void;
  onOpenPostOverlay?: (shortcode: string) => void;
}

const VIDEO_EXT_RE = /\.(mp4|mov|webm)(\?|$)/i;
const MAX_VISIBLE_CONCURRENT = 4;
const MAX_PRELOAD_CONCURRENT = 3;
const SLIDE_LOAD_TIMEOUT_MS = 8000;

function formatDuration(seconds?: number): string {
  if (!seconds || !Number.isFinite(seconds) || seconds <= 0) return '';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function getThumbnailUrl(item: MediaItem): string {
  if (item.thumbnailUrl && !VIDEO_EXT_RE.test(item.thumbnailUrl)) {
    return item.thumbnailUrl;
  }
  if (item.type !== 'video' && item.url && !VIDEO_EXT_RE.test(item.url)) {
    return item.url;
  }
  return '';
}

interface HighlightSlideCardProps {
  slideKey: string;
  item: MediaItem;
  index: number;
  highlightTitle: string;
  isAllowed: boolean;
  registerElement: (key: string, el: HTMLDivElement | null, index: number, hasThumb: boolean) => void;
  onSettled: (key: string) => void;
  onOpen: (index: number) => void;
}

function HighlightSlideCard({
  slideKey,
  item,
  index,
  highlightTitle,
  isAllowed,
  registerElement,
  onSettled,
  onOpen,
}: HighlightSlideCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const rawThumb = getThumbnailUrl(item);
  const displayThumb = rawThumb ? getDirectImageUrl(rawThumb) : '';
  const hasThumb = Boolean(displayThumb);
  const durationLabel = item.type === 'video' ? formatDuration(item.duration) : '';

  useEffect(() => {
    registerElement(slideKey, cardRef.current, index, hasThumb);
    return () => {
      registerElement(slideKey, null, index, hasThumb);
    };
  }, [slideKey, index, hasThumb, registerElement]);

  // Handle cached <img> that completes synchronously before React's onLoad fires.
  useEffect(() => {
    if (!isAllowed || !hasThumb) return;
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setIsLoaded(true);
      onSettled(slideKey);
    }
  }, [isAllowed, hasThumb, slideKey, onSettled]);

  return (
    <div
      ref={cardRef}
      onClick={() => onOpen(index)}
      className="group relative bg-zinc-950 rounded-xl overflow-hidden cursor-pointer aspect-[9/16] shadow-sm hover:shadow-xl active:scale-[0.98] transition-all border border-slate-200 dark:border-zinc-800 hover:border-pink-500/60"
    >
      {hasThumb ? (
        <>
          {!isLoaded && (
            <div className="absolute inset-0 bg-zinc-900 flex items-center justify-center">
              {isAllowed && <Loader2 className="w-4 h-4 text-zinc-600 animate-spin" />}
            </div>
          )}
          {isAllowed && (
            <img
              ref={imgRef}
              src={displayThumb}
              alt={`${highlightTitle || 'Highlight'} slide ${index + 1}`}
              referrerPolicy="no-referrer"
              decoding="async"
              className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-300 ${
                isLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              onLoad={() => {
                setIsLoaded(true);
                onSettled(slideKey);
              }}
              onError={(e) => {
                if (rawThumb && !e.currentTarget.dataset.proxyFallback) {
                  fallbackToProxyOnError(e, rawThumb);
                  return;
                }
                setIsLoaded(true);
                onSettled(slideKey);
              }}
            />
          )}
        </>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-zinc-500 gap-2">
          <Film className="w-7 h-7" />
          <span className="text-[11px] font-medium">Video Slide</span>
        </div>
      )}

      {/* Top Left: Index */}
      <div className="absolute top-2 left-2 z-10">
        <span className="px-1.5 py-0.5 bg-black/70 backdrop-blur-md text-white rounded-md text-[10px] font-bold border border-white/10">
          #{index + 1}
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

      {/* Bottom Overlay: Fullscreen & Direct Download Icons */}
      <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 via-black/30 to-transparent text-white flex items-center justify-between z-10">
        <span
          aria-hidden="true"
          className="p-1.5 rounded-lg bg-black/50 text-white/85 group-hover:text-pink-400 border border-white/10 transition-colors"
        >
          <Maximize2 className="w-3 h-3" />
        </span>

        {item.downloadUrl && (
          <a
            href={item.downloadUrl}
            download
            onClick={(e) => {
              const ext = item.type === 'video' ? 'mp4' : 'jpg';
              triggerDirectDownload(e, item.url, `highlight_${highlightTitle || 'album'}_${item.id || index}.${ext}`, {
                fallbackHref: item.downloadUrl,
              });
            }}
            className="p-1.5 rounded-lg bg-black/60 hover:bg-white/25 text-white border border-white/10 transition-colors"
            title="Download full quality"
            aria-label={`Download slide ${index + 1}`}
          >
            <Download className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
}

export function HighlightsViewer({
  highlights: initialHighlights,
  username = '',
  onOpenInSite,
  onOpenPostOverlay,
}: HighlightsViewerProps) {
  const [highlights, setHighlights] = useState<HighlightResult[]>(initialHighlights);
  const [selectedHighlightId, setSelectedHighlightId] = useState<string | null>(null);
  const [loadingHighlightId, setLoadingHighlightId] = useState<string | null>(null);
  const [highlightError, setHighlightError] = useState<string | null>(null);
  const [viewerState, setViewerState] = useState<{ highlightId: string; index: number } | null>(null);
  const [allowedKeys, setAllowedKeys] = useState<Set<string>>(() => new Set());
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const albumStripRef = useRef<HTMLDivElement | null>(null);
  const albumButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const slidesSectionRef = useRef<HTMLDivElement | null>(null);
  const entriesRef = useRef<Map<string, SlideQueueEntry>>(new Map());
  const elementToKeyRef = useRef<WeakMap<Element, string>>(new WeakMap());
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const visibleObserverRef = useRef<IntersectionObserver | null>(null);
  const nearObserverRef = useRef<IntersectionObserver | null>(null);

  const clearScheduler = useCallback(() => {
    for (const timer of timersRef.current.values()) {
      clearTimeout(timer);
    }
    timersRef.current.clear();
    entriesRef.current.clear();
    setAllowedKeys(new Set());
  }, []);

  const scheduleNextRef = useRef<() => void>(() => {});

  const markSettled = useCallback((key: string) => {
    const timer = timersRef.current.get(key);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(key);
    }
    const entry = entriesRef.current.get(key);
    if (entry && entry.status !== 'done') {
      entry.status = 'done';
      scheduleNextRef.current();
    }
  }, []);

  const scheduleNext = useCallback(() => {
    const keysToUnlock = pickNextSlideKeys(
      entriesRef.current.values(),
      MAX_VISIBLE_CONCURRENT,
      MAX_PRELOAD_CONCURRENT
    );
    if (keysToUnlock.length === 0) return;

    for (const key of keysToUnlock) {
      const entry = entriesRef.current.get(key);
      if (!entry) continue;
      entry.status = 'loading';
      if (!timersRef.current.has(key)) {
        const timer = setTimeout(() => {
          markSettled(key);
        }, SLIDE_LOAD_TIMEOUT_MS);
        timersRef.current.set(key, timer);
      }
    }

    setAllowedKeys((prev) => {
      const next = new Set(prev);
      for (const k of keysToUnlock) {
        next.add(k);
      }
      return next;
    });
  }, [markSettled]);

  scheduleNextRef.current = scheduleNext;

  // Initialize IntersectionObservers for strict visible viewport vs near-viewport lookahead.
  useEffect(() => {
    const visibleObserver = new IntersectionObserver(
      (observerEntries) => {
        let changed = false;
        for (const obs of observerEntries) {
          const key = elementToKeyRef.current.get(obs.target);
          const entry = key ? entriesRef.current.get(key) : undefined;
          if (entry && entry.visible !== obs.isIntersecting) {
            entry.visible = obs.isIntersecting;
            changed = true;
          }
        }
        if (changed) scheduleNextRef.current();
      },
      { rootMargin: '40px 0px', threshold: 0.01 }
    );

    const nearObserver = new IntersectionObserver(
      (observerEntries) => {
        let changed = false;
        for (const obs of observerEntries) {
          const key = elementToKeyRef.current.get(obs.target);
          const entry = key ? entriesRef.current.get(key) : undefined;
          if (entry && entry.near !== obs.isIntersecting) {
            entry.near = obs.isIntersecting;
            changed = true;
          }
        }
        if (changed) scheduleNextRef.current();
      },
      { rootMargin: '140px 0px 380px 0px', threshold: 0.01 }
    );

    visibleObserverRef.current = visibleObserver;
    nearObserverRef.current = nearObserver;

    return () => {
      visibleObserver.disconnect();
      nearObserver.disconnect();
      visibleObserverRef.current = null;
      nearObserverRef.current = null;
      for (const timer of timersRef.current.values()) {
        clearTimeout(timer);
      }
      timersRef.current.clear();
    };
  }, []);

  const registerElement = useCallback(
    (key: string, el: HTMLDivElement | null, index: number, hasThumb: boolean) => {
      const visibleObs = visibleObserverRef.current;
      const nearObs = nearObserverRef.current;

      if (!el) {
        entriesRef.current.delete(key);
        const timer = timersRef.current.get(key);
        if (timer) {
          clearTimeout(timer);
          timersRef.current.delete(key);
        }
        return;
      }

      elementToKeyRef.current.set(el, key);
      if (!entriesRef.current.has(key)) {
        entriesRef.current.set(key, {
          key,
          index,
          hasThumb,
          visible: false,
          near: false,
          status: hasThumb ? 'pending' : 'done',
        });
      }

      visibleObs?.observe(el);
      nearObs?.observe(el);
    },
    []
  );

  useEffect(() => {
    setHighlights(initialHighlights);
    setSelectedHighlightId(null);
    setLoadingHighlightId(null);
    setHighlightError(null);
    setViewerState(null);
    clearScheduler();
  }, [initialHighlights, username, clearScheduler]);

  const updateStripScroll = useCallback(() => {
    const el = albumStripRef.current;
    if (!el) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  const scrollAlbumStrip = (direction: 'left' | 'right') => {
    const el = albumStripRef.current;
    if (!el) return;
    const offset = Math.max(240, el.clientWidth * 0.65);
    el.scrollBy({
      left: direction === 'left' ? -offset : offset,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    if (!selectedHighlightId) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }

    const frame = requestAnimationFrame(() => {
      const strip = albumStripRef.current;
      const activeBtn = albumButtonRefs.current.get(selectedHighlightId);
      if (strip && activeBtn) {
        const stripRect = strip.getBoundingClientRect();
        const btnRect = activeBtn.getBoundingClientRect();
        const targetLeft =
          strip.scrollLeft + (btnRect.left - stripRect.left) - strip.clientWidth / 2 + btnRect.width / 2;
        strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
      }
      updateStripScroll();
    });

    window.addEventListener('resize', updateStripScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', updateStripScroll);
    };
  }, [selectedHighlightId, highlights.length, updateStripScroll]);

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
    if (selectedHighlightId !== hl.id) {
      clearScheduler();
    }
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
  const isCompactStrip = Boolean(selectedHighlight);

  const renderAlbumButton = (hl: HighlightResult) => {
    const isLoading = loadingHighlightId === hl.id;
    const isSelected = selectedHighlightId === hl.id;
    const coverUrl = hl.coverUrl ? getDirectImageUrl(hl.coverUrl) : '';
    const itemCount = hl.items?.length || hl.mediaCount || 0;

    return (
      <button
        key={hl.id}
        ref={(node) => {
          if (node) {
            albumButtonRefs.current.set(hl.id, node);
          } else {
            albumButtonRefs.current.delete(hl.id);
          }
        }}
        type="button"
        onClick={() => handleHighlightClick(hl)}
        className={`group flex flex-col items-center gap-1.5 text-center cursor-pointer rounded-2xl transition-all border ${
          isCompactStrip ? 'shrink-0 w-20 sm:w-22 p-1.5' : 'p-2'
        } ${
          isSelected
            ? 'bg-pink-50/70 dark:bg-pink-500/10 border-pink-400/70 dark:border-pink-500/50 shadow-xs'
            : 'border-transparent hover:bg-slate-100/70 dark:hover:bg-zinc-900/60'
        }`}
      >
        <div
          className={`relative rounded-full p-[3px] transition-transform group-hover:scale-105 ${
            isCompactStrip ? 'w-14 h-14 sm:w-16 sm:h-16' : 'w-20 h-20 sm:w-24 sm:h-24'
          } ${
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
                decoding="async"
                className="w-full h-full object-cover"
                onError={(e) => fallbackToProxyOnError(e, hl.coverUrl)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-zinc-500">
                <Folder className={isCompactStrip ? 'w-4 h-4' : 'w-6 h-6'} />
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
          className={`text-xs font-medium leading-snug ${
            isCompactStrip ? 'line-clamp-1 max-w-[74px]' : 'line-clamp-2 max-w-[96px]'
          } ${
            isSelected
              ? 'text-pink-600 dark:text-pink-400 font-semibold'
              : 'text-slate-700 dark:text-zinc-300'
          }`}
        >
          {hl.title || 'Highlight'}
        </span>
      </button>
    );
  };

  return (
    <div className="space-y-5">
      {/* Highlight Albums Selector: Full grid initially, single-row Instagram carousel when a highlight is open */}
      {isCompactStrip ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!canScrollLeft}
            onClick={() => scrollAlbumStrip('left')}
            className={`hidden sm:flex shrink-0 w-8 h-8 rounded-full border items-center justify-center transition-all ${
              canScrollLeft
                ? 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 shadow-sm hover:scale-105 cursor-pointer'
                : 'bg-slate-100/70 dark:bg-zinc-900/40 border-slate-200/70 dark:border-zinc-800 text-slate-400 dark:text-zinc-600 opacity-50 cursor-not-allowed'
            }`}
            aria-label="Scroll highlights left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            ref={albumStripRef}
            onScroll={updateStripScroll}
            className="flex-1 min-w-0 flex items-start gap-2 overflow-x-auto scroll-smooth py-1 px-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {highlights.map(renderAlbumButton)}
          </div>

          <button
            type="button"
            disabled={!canScrollRight}
            onClick={() => scrollAlbumStrip('right')}
            className={`hidden sm:flex shrink-0 w-8 h-8 rounded-full border items-center justify-center transition-all ${
              canScrollRight
                ? 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 shadow-sm hover:scale-105 cursor-pointer'
                : 'bg-slate-100/70 dark:bg-zinc-900/40 border-slate-200/70 dark:border-zinc-800 text-slate-400 dark:text-zinc-600 opacity-50 cursor-not-allowed'
            }`}
            aria-label="Scroll highlights right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 sm:gap-4">
          {highlights.map(renderAlbumButton)}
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
                  src={getDirectImageUrl(selectedHighlight.coverUrl)}
                  alt={selectedHighlight.title}
                  referrerPolicy="no-referrer"
                  onError={(e) => fallbackToProxyOnError(e, selectedHighlight.coverUrl)}
                  className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-zinc-700 shrink-0"
                />
              )}
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-zinc-100 truncate">
                  {selectedHighlight.title || 'Highlight'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {loadingHighlightId === selectedHighlight.id
                    ? 'Loading...'
                    : `${selectedHighlight.items.length} ${selectedHighlight.items.length === 1 ? 'slide' : 'slides'}`}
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
                  clearScheduler();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-slate-600 hover:text-slate-900 dark:text-zinc-300 dark:hover:text-zinc-100 bg-slate-100 dark:bg-zinc-800/80 hover:bg-slate-200 dark:hover:bg-zinc-800 text-xs font-medium transition-colors cursor-pointer"
                title="Show all highlights in grid"
                aria-label="Close highlight grid"
              >
                <X className="w-3.5 h-3.5" />
                <span>All Highlights</span>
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

          {/* Visible-First Scroll-Prioritized Thumbnail Grid */}
          {loadingHighlightId !== selectedHighlight.id && !highlightError && selectedHighlight.items.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {selectedHighlight.items.map((item, idx) => {
                const slideKey = `${selectedHighlight.id}_${item.id || idx}`;
                return (
                  <HighlightSlideCard
                    key={slideKey}
                    slideKey={slideKey}
                    item={item}
                    index={idx}
                    highlightTitle={selectedHighlight.title}
                    isAllowed={allowedKeys.has(slideKey)}
                    registerElement={registerElement}
                    onSettled={markSettled}
                    onOpen={(slideIdx) =>
                      setViewerState({ highlightId: selectedHighlight.id, index: slideIdx })
                    }
                  />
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
          highlightId={viewerHighlight.id}
          onClose={() => setViewerState(null)}
          onOpenInSite={onOpenInSite}
          onOpenPostOverlay={onOpenPostOverlay}
        />
      )}
    </div>
  );
}
