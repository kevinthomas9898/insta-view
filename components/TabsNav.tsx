'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PlaySquare, Bookmark, Grid, Film } from 'lucide-react';

export type TabKey = 'stories' | 'highlights' | 'posts' | 'reels';

interface TabsNavProps {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  counts?: {
    stories?: number;
    highlights?: number;
    posts?: number;
    reels?: number;
  };
}

const HEADER_HEIGHT_PX = 56;

export function TabsNav({ activeTab, onTabChange, counts }: TabsNavProps) {
  const [isPinned, setIsPinned] = useState(false);
  const [barHeight, setBarHeight] = useState<number>(0);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const barEl = barRef.current;
    if (!barEl) return;

    const measure = () => {
      if (barRef.current) {
        setBarHeight(barRef.current.offsetHeight);
      }
    };
    measure();

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(barEl);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const shouldPin = !entry.isIntersecting && entry.boundingClientRect.top <= HEADER_HEIGHT_PX;
        setIsPinned(shouldPin);
      },
      {
        rootMargin: `-${HEADER_HEIGHT_PX}px 0px 0px 0px`,
        threshold: 0,
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const tabs: { key: TabKey; label: string; icon: React.ReactNode; count?: number }[] = [
    {
      key: 'stories',
      label: 'Stories',
      icon: <PlaySquare className="w-4 h-4" />,
      count: counts?.stories,
    },
    {
      key: 'highlights',
      label: 'Highlights',
      icon: <Bookmark className="w-4 h-4" />,
      count: counts?.highlights,
    },
    {
      key: 'posts',
      label: 'Posts',
      icon: <Grid className="w-4 h-4" />,
      count: counts?.posts,
    },
    {
      key: 'reels',
      label: 'Reels',
      icon: <Film className="w-4 h-4" />,
      count: counts?.reels,
    },
  ];

  return (
    <div
      className="mb-4"
      style={{ height: isPinned && barHeight > 0 ? `${barHeight}px` : undefined }}
    >
      <div ref={sentinelRef} className="h-px w-full -mb-px pointer-events-none" aria-hidden="true" />

      <div
        ref={barRef}
        className={
          isPinned
            ? 'fixed top-14 inset-x-0 z-20 transform-gpu bg-slate-50/95 dark:bg-[#09090b]/95 border-b border-slate-200/80 dark:border-zinc-800/80 shadow-sm'
            : ''
        }
      >
        <div className={isPinned ? 'max-w-6xl w-full mx-auto px-4 sm:px-6 py-2' : 'py-2'}>
          <div className="flex bg-white dark:bg-zinc-900/80 p-1.5 rounded-xl border border-slate-200 dark:border-zinc-800/80 overflow-x-auto gap-1.5 shadow-xs">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => onTabChange(tab.key)}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-150 active:scale-95 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-pink-600 via-rose-600 to-amber-600 text-white shadow-md shadow-rose-950/20 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/60'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        isActive ? 'bg-black/20 text-white' : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
