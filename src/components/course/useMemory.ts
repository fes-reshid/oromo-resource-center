import { useCallback } from 'react';
import { useKept } from '@/lib/course/device';
import { GAPS, dayFromNow, memoryAt, memoryFrom, type Memory, type Remembered } from '@/lib/course/record';

// Which lines a student knows by heart, and when each is ready to review.

export type { Memory };

export const isDue = (r?: Remembered) => Boolean(r && r.due <= dayFromNow());

export function useMemory(key: string) {
  const [memory, update] = useKept(memoryAt(key), memoryFrom);

  /** Learned for the first time, or needed another look: review it again tomorrow. */
  const learned = useCallback((id: string) => update((m) => ({ ...m, [id]: { step: 0, due: dayFromNow(GAPS[0]) } })), [update]);

  /** Remembered in a test. Only a review that was due makes the next gap longer. */
  const recalled = useCallback((id: string) => update((m) => {
    const now = m[id];
    if (now && !isDue(now)) return m;
    const step = Math.min((now?.step ?? -1) + 1, GAPS.length - 1);
    return { ...m, [id]: { step, due: dayFromNow(GAPS[step]) } };
  }), [update]);

  return { memory, learned, recalled };
}
