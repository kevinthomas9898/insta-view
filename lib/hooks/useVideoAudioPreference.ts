'use client';

import { useCallback, useEffect, useState } from 'react';

export const VIDEO_MUTED_STORAGE_KEY = 'instaview_video_muted';

let inMemoryMutedPref: boolean | null = null;
const prefListeners = new Set<(muted: boolean) => void>();

export function readStoredVideoMutedPreference(): boolean {
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(VIDEO_MUTED_STORAGE_KEY);
      if (saved === 'true') {
        inMemoryMutedPref = true;
        return true;
      }
      if (saved === 'false') {
        inMemoryMutedPref = false;
        return false;
      }
    } catch {
      // Ignore storage restrictions
    }
  }
  return inMemoryMutedPref ?? false;
}

export function writeStoredVideoMutedPreference(muted: boolean): void {
  inMemoryMutedPref = muted;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(VIDEO_MUTED_STORAGE_KEY, muted ? 'true' : 'false');
    } catch {
      // Ignore storage restrictions
    }
  }
  for (const listener of prefListeners) {
    listener(muted);
  }
}

function isAutoplayNotAllowedError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'name' in err &&
    (err as { name?: unknown }).name === 'NotAllowedError'
  );
}

/**
 * Plays a video honoring the user's mute preference (unmuted by default).
 * Only falls back to temporary muted playback when the browser explicitly
 * throws `NotAllowedError` — ignoring benign `AbortError` load interruptions
 * so the UI icon always matches the true `video.muted` state.
 */
export async function playVideoWithAudioPreference(
  video: HTMLVideoElement,
  preferredMuted: boolean,
  onSyncMutedState?: (actualMuted: boolean) => void
): Promise<boolean> {
  video.muted = preferredMuted;
  onSyncMutedState?.(video.muted);
  try {
    await video.play();
    onSyncMutedState?.(video.muted);
    return true;
  } catch (err: unknown) {
    if (!preferredMuted && isAutoplayNotAllowedError(err)) {
      video.muted = true;
      onSyncMutedState?.(true);
      try {
        await video.play();
        onSyncMutedState?.(video.muted);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}

/**
 * Global persistent video mute/unmute state shared across Stories, Highlights,
 * Posts, Reels, Story Vault, and Ad modals (defaults to unmuted / audio on).
 */
export function useVideoAudioPreference() {
  const [preferredMuted, setPreferredMuted] = useState<boolean>(false);
  const [tempMuted, setTempMuted] = useState<boolean | null>(null);

  useEffect(() => {
    const initial = readStoredVideoMutedPreference();
    setPreferredMuted(initial);

    const onChange = (nextMuted: boolean) => {
      setPreferredMuted(nextMuted);
      setTempMuted(null);
    };
    prefListeners.add(onChange);

    const onStorage = (e: StorageEvent) => {
      if (e.key === VIDEO_MUTED_STORAGE_KEY && (e.newValue === 'true' || e.newValue === 'false')) {
        const synced = e.newValue === 'true';
        inMemoryMutedPref = synced;
        setPreferredMuted(synced);
        setTempMuted(null);
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      prefListeners.delete(onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const isMuted = tempMuted ?? preferredMuted;

  const setMutedPreference = useCallback((muted: boolean) => {
    setTempMuted(null);
    writeStoredVideoMutedPreference(muted);
  }, []);

  const toggleMutedPreference = useCallback(() => {
    const nextMuted = !(tempMuted ?? preferredMuted);
    setTempMuted(null);
    writeStoredVideoMutedPreference(nextMuted);
    return nextMuted;
  }, [tempMuted, preferredMuted]);

  const syncElementMuted = useCallback(
    (actualMuted: boolean) => {
      setTempMuted(actualMuted === preferredMuted ? null : actualMuted);
    },
    [preferredMuted]
  );

  return {
    isMuted,
    preferredMuted,
    setMutedPreference,
    toggleMutedPreference,
    syncElementMuted,
  };
}
