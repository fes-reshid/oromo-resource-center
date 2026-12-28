import { useCallback, useState } from 'react';

// Which lines a student knows by heart, and when each is ready to review.
// Saved in this browser only, per login, like the rest of the course progress.

export interface Remembered { step: number; due: string } // due is a local date, YYYY-MM-DD
export type Memory = Record<string, Remembered>;

const GAPS = [1, 3, 7, 14, 30]; // days until the next review, longer each time

const storeKey = (key: string) => `orc-memorise:${key}`;
const dayFromNow = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const isDue = (r?: Remembered) => Boolean(r && r.due <= dayFromNow(0));

function read(key: string): Memory {
  try {
    return JSON.parse(localStorage.getItem(storeKey(key)) ?? '{}') as Memory;
  } catch {
    return {};
  }
}

export function useMemory(key: string) {
  const [memory, setMemory] = useState<Memory>(() => read(key));

  const update = useCallback((change: (m: Memory) => Memory) => setMemory((m) => {
    const next = change(m);
    try {
      localStorage.setItem(storeKey(key), JSON.stringify(next));
    } catch {
      // Storage blocked: it lasts for this visit only.
    }
    return next;
  }), [key]);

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
