'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, Loader2 } from 'lucide-react';
import {
  DownloadNotice,
  subscribeDownloadNotices,
} from '@/lib/utils/media-url';

export function DownloadToast() {
  const [notice, setNotice] = useState<DownloadNotice | null>(null);

  useEffect(() => {
    return subscribeDownloadNotices(setNotice);
  }, []);

  if (!notice) return null;

  const isPreparing = notice.phase === 'preparing';
  const isFallback = notice.phase === 'fallback';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 left-1/2 -translate-x-1/2 z-[120] px-4 pointer-events-none max-w-[calc(100vw-2rem)] animate-fade-in"
    >
      <div className="bg-zinc-950/95 text-white border border-white/15 shadow-2xl backdrop-blur-md rounded-2xl px-4 py-2.5 flex items-center gap-3">
        {isPreparing ? (
          <Loader2 className="w-4 h-4 text-pink-400 animate-spin shrink-0" />
        ) : isFallback ? (
          <Download className="w-4 h-4 text-amber-400 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        )}

        <div className="min-w-0 leading-tight">
          <div className="text-xs font-semibold text-white flex items-center gap-2">
            <span>
              {isPreparing
                ? `Preparing ${notice.mediaLabel} download...`
                : isFallback
                ? `Starting ${notice.mediaLabel} download...`
                : 'Download started!'}
            </span>
            {notice.activeCount > 1 && (
              <span className="px-1.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/30 text-[10px] font-bold">
                {notice.activeCount} queued
              </span>
            )}
          </div>
          <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
            {isPreparing
              ? 'Downloading directly — saving will start in 1–2 seconds.'
              : isFallback
              ? 'Switching to backup stream...'
              : 'Saved to your browser Downloads.'}
          </p>
        </div>
      </div>
    </div>
  );
}
