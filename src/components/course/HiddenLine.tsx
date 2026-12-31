import { useState } from 'react';
import type { MatnLine } from '@/content/course-topics';
import { arabicSize, canHide, firstLetter, placesOf } from './memoriseLevels';

export const Arabic = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <p dir="rtl" lang="ar" className={`font-arabic text-3xl md:text-4xl leading-[2] md:leading-[2] text-slate-900 text-center ${className}`}>{children}</p>
);

/** A word that is covered, or showing only its first letter. Tap it to peek. */
export const CoveredWord = ({ word, letter, onPeek }: { word: string; letter?: boolean; onPeek: () => void }) => (
  <button type="button" aria-label="Hidden word, tap to peek" onClick={onPeek} className="rounded-lg bg-emerald-200/80 px-2 text-emerald-900 transition hover:bg-emerald-300 motion-safe:animate-in motion-safe:fade-in">
    {letter ? `${firstLetter(word)}…` : <span className="text-transparent select-none">{word}</span>}
  </button>
);

/** A line with some or all of its words covered. Level 0 hides half, 1 leaves the first letters, 2 hides everything.
 *  An ayah stays whole: only its golden part is covered, or all of it when a student learns it all. */
export const HiddenLine = ({ line, level, all }: { line: MatnLine; level: number; all?: boolean }) => {
  const [peek, setPeek] = useState<number[]>([]);
  return (
    <Arabic className={arabicSize(line)}>
      {placesOf(line, all).map(({ word, n }, i) => (
        <span key={i} className={n < 0 ? 'text-slate-500' : undefined}>
          {(level > 0 ? n >= 0 : n % 2 === 1) && canHide(word) && !peek.includes(i) ? <CoveredWord word={word} letter={level === 1} onPeek={() => setPeek((p) => [...p, i])} /> : word}{' '}
        </span>
      ))}
    </Arabic>
  );
};
