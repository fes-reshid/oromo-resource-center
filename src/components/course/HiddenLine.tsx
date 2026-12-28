import { useState } from 'react';
import type { MatnLine } from '@/content/course-topics';
import { wordsOf } from './memoriseLevels';

export const Arabic = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <p dir="rtl" lang="ar" className={`font-arabic text-3xl md:text-4xl leading-[2] text-slate-900 text-center ${className}`}>{children}</p>
);

/** A line with some or all of its words covered. Tap a covered word to peek. */
export const HiddenLine = ({ line, level }: { line: MatnLine; level: number }) => {
  const [peek, setPeek] = useState<number[]>([]);
  return (
    <Arabic>
      {wordsOf(line).map((w, i) => {
        const hide = (level > 0 || i % 2 === 1) && !peek.includes(i);
        return (
          <span key={i}>
            {!hide ? w : (
              <button type="button" aria-label="Hidden word, tap to peek" onClick={() => setPeek((p) => [...p, i])} className="rounded-lg bg-emerald-200/80 px-2 text-emerald-900 hover:bg-emerald-300">
                {level === 1 ? `${w.match(/^(?:[بو][\u064B-\u0652]*)?(?:ال\u0652?)?.[\u064B-\u0652]*/)?.[0]}…` : <span className="text-transparent select-none">{w}</span>}
              </button>
            )}{' '}
          </span>
        );
      })}
    </Arabic>
  );
};
