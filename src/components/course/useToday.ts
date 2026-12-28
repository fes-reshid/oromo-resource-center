import { useCallback, useState } from 'react';

// The three things a student does each day. Saved in this browser only, and it starts again every day.

export type DailyTask = 'lesson' | 'lines' | 'salah' | 'wudu';

const storeKey = (key: string) => `orc-course-today:${key}`;
const localDate = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function read(key: string): DailyTask[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey(key)) ?? 'null') as { date: string; done: DailyTask[] } | null;
    return saved?.date === localDate() ? saved.done : [];
  } catch {
    return [];
  }
}

export function useToday(key: string) {
  const [done, setDone] = useState<DailyTask[]>(() => read(key));
  const mark = useCallback((task: DailyTask) => {
    const now = read(key); // read again, so a page left open overnight starts a new day
    const next = now.includes(task) ? now : [...now, task];
    try {
      localStorage.setItem(storeKey(key), JSON.stringify({ date: localDate(), done: next }));
    } catch {
      // Storage blocked: the ticks last for this visit only.
    }
    setDone(next);
  }, [key]);
  return { done, mark };
}
