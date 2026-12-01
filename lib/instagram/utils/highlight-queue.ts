export type SlideLoadStatus = 'pending' | 'loading' | 'done';

export interface SlideQueueEntry {
  key: string;
  index: number;
  hasThumb: boolean;
  visible: boolean;
  near: boolean;
  status: SlideLoadStatus;
}

/**
 * Picks the next slide keys to start loading:
 * 1) Visible slides on screen always take top priority up to `maxVisibleConcurrent`.
 * 2) Near-viewport slides just below/above only start loading after every
 *    visible slide has finished loading (`status === 'done'`).
 * 3) Off-screen slides neither visible nor near are never queued.
 */
export function pickNextSlideKeys(
  entries: Iterable<SlideQueueEntry>,
  maxVisibleConcurrent: number = 4,
  maxPreloadConcurrent: number = 3
): string[] {
  let activeCount = 0;
  let activeVisibleCount = 0;
  const pendingVisible: SlideQueueEntry[] = [];
  const pendingNear: SlideQueueEntry[] = [];

  for (const entry of entries) {
    if (!entry.hasThumb) continue;
    if (entry.status === 'loading') {
      activeCount++;
      if (entry.visible) activeVisibleCount++;
    } else if (entry.status === 'pending') {
      if (entry.visible) {
        pendingVisible.push(entry);
      } else if (entry.near) {
        pendingNear.push(entry);
      }
    }
  }

  pendingVisible.sort((a, b) => a.index - b.index);
  pendingNear.sort((a, b) => a.index - b.index);

  const selected: string[] = [];

  for (const entry of pendingVisible) {
    if (activeCount >= maxVisibleConcurrent) break;
    activeCount++;
    activeVisibleCount++;
    selected.push(entry.key);
  }

  const allVisibleSettled = activeVisibleCount === 0 && pendingVisible.length === 0;
  if (allVisibleSettled) {
    for (const entry of pendingNear) {
      if (activeCount >= maxPreloadConcurrent) break;
      activeCount++;
      selected.push(entry.key);
    }
  }

  return selected;
}
