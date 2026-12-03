'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  ExternalLink,
  Eye,
  Loader2,
  Music,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PostResult, ReelResult } from '@/lib/instagram/types';
import { useModalBackHandler } from '@/lib/hooks/useModalBackHandler';
import {
  useVideoAudioPreference,
  readStoredVideoMutedPreference,
  playVideoWithAudioPreference,
} from '@/lib/hooks/useVideoAudioPreference';
import {
  getDirectImageUrl,
  getDirectMediaUrl,
  getProxyDownloadUrl,
  fallbackToProxyOnError,
  triggerDirectDownload,
} from '@/lib/utils/media-url';
import { buildInstagramPostUrl } from '@/lib/utils/instagram-url';

export interface ResolvedOverlayMedia {
  item: PostResult | ReelResult;
  type: 'reel' | 'post';
  username: string;
}

interface ResolvedMediaModalProps {
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  shortcode?: string;
  media: ResolvedOverlayMedia | null;
  onClose: () => void;
  onOpenProfile?: (username: string) => void;
}

export function ResolvedMediaModal({
  isOpen,
  isLoading,
  error,
  shortcode,
  media,
  onClose,
  onOpenProfile,
}: ResolvedMediaModalProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMediaLoading, setIsMediaLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastUpdateRef = useRef(0);

  const {
    isMuted,
    toggleMutedPreference,
    syncElementMuted,
  } = useVideoAudioPreference();

  useModalBackHandler(isOpen, onClose);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const item = media?.item;
  const author = media?.username || 'instagram_creator';
  const isPlayableVideo = Boolean(
    item &&
      (item.type === 'video' || media?.type === 'reel') &&
      item.url &&
      item.url.includes('.mp4')
  );

  useEffect(() => {
    if (!isOpen || !isPlayableVideo || !videoRef.current) return;
    setIsMediaLoading(true);
    setProgress(0);
    setCurrentTime(0);
    setDuration(0);
    void playVideoWithAudioPreference(
      videoRef.current,
      readStoredVideoMutedPreference(),
      syncElementMuted
    ).then((started) => {
      if (videoRef.current && !videoRef.current.paused) {
        setIsPlaying(true);
        setIsMediaLoading(false);
      } else {
        setIsPlaying(started);
        setIsMediaLoading(false);
      }
    });
  }, [isOpen, item?.url, isPlayableVideo, syncElementMuted]);

  if (!isOpen) return null;

  const igUrl = buildInstagramPostUrl({
    shortcode: item?.shortcode || shortcode,
    permalink: item?.permalink,
    username: author,
    isReel: media?.type === 'reel' || isPlayableVideo,
  });

  const handleTogglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = toggleMutedPreference();
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!videoRef.current || !videoRef.current.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    videoRef.current.currentTime = ratio * videoRef.current.duration;
    setProgress(ratio * 100);
    setCurrentTime(videoRef.current.currentTime);
  };

  const formatTime = (secs: number) => {
    if (!Number.isFinite(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 select-none animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md h-[86vh] max-h-[780px] bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="absolute top-0 inset-x-0 z-30 p-3 bg-gradient-to-b from-black/85 via-black/45 to-transparent flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {author && author !== 'instagram_creator' ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenProfile?.(author);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 hover:bg-black border border-white/15 text-white text-xs font-semibold truncate cursor-pointer transition-colors"
                title={`View @${author}'s full profile`}
              >
                <Eye className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                <span className="truncate">@{author}</span>
              </button>
            ) : (
              <span className="px-2.5 py-1 rounded-full bg-black/70 border border-white/15 text-white text-xs font-semibold">
                Reposted Post
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isPlayableVideo && !isLoading && !error && (
              <button
                type="button"
                onClick={handleToggleMute}
                className="p-1.5 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/15 transition-colors cursor-pointer"
                title={isMuted ? 'Unmute' : 'Mute'}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 text-rose-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-white" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/15 transition-colors cursor-pointer"
              title="Close"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Media Stage */}
        <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
          {isLoading ? (
            <div className="flex flex-col items-center gap-3 text-zinc-300">
              <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
              <span className="text-xs font-medium">Loading reposted post...</span>
            </div>
          ) : error || !item ? (
            <div className="p-6 text-center max-w-xs space-y-3">
              <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
              <p className="text-xs text-zinc-300 leading-relaxed">
                {error || 'Could not load this reposted post.'}
              </p>
              {igUrl && (
                <a
                  href={igUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold border border-zinc-700 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-pink-400" />
                  <span>Open on Instagram</span>
                </a>
              )}
            </div>
          ) : isPlayableVideo ? (
            <div
              className="relative w-full h-full flex items-center justify-center cursor-pointer"
              onClick={handleTogglePlay}
            >
              {isMediaLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10 pointer-events-none">
                  <Loader2 className="w-7 h-7 text-pink-500 animate-spin" />
                </div>
              )}
              <video
                ref={videoRef}
                key={item.url}
                src={getDirectMediaUrl(item.url)}
                poster={getDirectMediaUrl(item.thumbnailUrl || item.url)}
                autoPlay
                loop
                playsInline
                muted={isMuted}
                preload="metadata"
                onLoadedMetadata={() => {
                  if (videoRef.current) setDuration(videoRef.current.duration);
                }}
                onWaiting={() => setIsMediaLoading(true)}
                onStalled={() => setIsMediaLoading(true)}
                onPlaying={(e) => {
                  setIsMediaLoading(false);
                  setIsPlaying(true);
                  syncElementMuted(e.currentTarget.muted);
                }}
                onPause={() => setIsPlaying(false)}
                onVolumeChange={(e) => syncElementMuted(e.currentTarget.muted)}
                onTimeUpdate={() => {
                  if (videoRef.current && videoRef.current.duration) {
                    const now = Date.now();
                    if (now - lastUpdateRef.current > 100) {
                      lastUpdateRef.current = now;
                      const cur = videoRef.current.currentTime;
                      const dur = videoRef.current.duration;
                      setCurrentTime(cur);
                      setDuration(dur);
                      setProgress((cur / dur) * 100);
                    }
                  }
                }}
                onError={(e) => {
                  if (!e.currentTarget.dataset.proxyFallback) {
                    fallbackToProxyOnError(e, item.url);
                    return;
                  }
                  setIsMediaLoading(false);
                }}
                className="w-full h-full object-contain"
              />
              {!isPlaying && !isMediaLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
                  <div className="p-3.5 rounded-full bg-black/75 border border-white/20 text-white">
                    <Play className="w-7 h-7 fill-current translate-x-0.5" />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <img
              src={getDirectImageUrl(item.url)}
              alt={item.caption || 'Reposted post'}
              referrerPolicy="no-referrer"
              onLoad={() => setIsMediaLoading(false)}
              onError={(e) => fallbackToProxyOnError(e, item.url)}
              className="w-full h-full object-contain"
            />
          )}
        </div>

        {/* Bottom Caption + Actions */}
        {item && !isLoading && !error && (
          <div className="p-3 bg-zinc-950 border-t border-zinc-800/90 space-y-2.5">
            {isPlayableVideo && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="text-zinc-300 hover:text-white cursor-pointer"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                </button>
                <div
                  onClick={handleSeek}
                  className="flex-1 h-1.5 bg-zinc-800 rounded-full cursor-pointer overflow-hidden"
                >
                  <div
                    className="h-full bg-gradient-to-r from-pink-500 to-amber-500 rounded-full transition-all duration-75"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>
            )}

            {item.caption && (
              <p className="text-xs text-zinc-300 line-clamp-2 leading-relaxed">
                {item.caption}
              </p>
            )}

            <div className="flex items-center gap-2">
              <a
                href={
                  item.downloadUrl ||
                  getProxyDownloadUrl(
                    item.url,
                    `instagram_${author}_${item.id}.${isPlayableVideo ? 'mp4' : 'jpg'}`
                  )
                }
                download
                onClick={(e) => {
                  const filename = `instagram_${author}_${item.id}.${isPlayableVideo ? 'mp4' : 'jpg'}`;
                  triggerDirectDownload(e, item.url, filename, {
                    fallbackHref: item.downloadUrl,
                  });
                }}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gradient-to-r from-pink-600 via-rose-600 to-amber-600 hover:opacity-95 text-white text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download {isPlayableVideo ? 'Video' : 'Image'}</span>
              </a>

              {isPlayableVideo && (
                <a
                  href={getProxyDownloadUrl(item.url, `audio_${author}_${item.id}.m4a`, true)}
                  download
                  onClick={(e) =>
                    triggerDirectDownload(e, item.url, `audio_${author}_${item.id}.m4a`, {
                      audioOnly: true,
                    })
                  }
                  className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  title="Download Audio M4A"
                >
                  <Music className="w-3.5 h-3.5 text-pink-400" />
                  <span>Audio</span>
                </a>
              )}

              {igUrl && (
                <a
                  href={igUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 text-xs font-semibold flex items-center gap-1.5"
                  title="Open on Instagram"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-pink-400" />
                  <span>IG</span>
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
