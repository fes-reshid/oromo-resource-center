import { useCallback } from 'react';
import { useKept } from '@/lib/course/device';
import { dayFromNow, ticksAt, ticksFrom, type DailyTask } from '@/lib/course/record';

// The three things a student does each day. It starts again every day.

export type { DailyTask };

export function useToday(store: string) {
  const [ticks, update] = useKept(ticksAt(store), ticksFrom);
  const mark = useCallback((task: DailyTask) => update((now) => {
    const today = dayFromNow();
    const done = now.date === today ? now.done : [];
    return done.includes(task) ? now : { date: today, done: [...done, task] };
  }), [update]);
  return { done: ticks.date === dayFromNow() ? ticks.done : [], mark };
}
