import { useState } from 'react';
import type { MatnLine } from '@/content/course-topics';
import { canHide, firstLetter, wordsOf } from './memoriseLevels';

export const Arabic = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <p dir="rtl" lang="ar" className={`font-arabic text-3xl md:text-4xl leading-[2] md:leading-[2] text-slate-900 text-center ${className}`}>{children}</p>
);

/** A word that is covered, or showing only its first letter. Tap it to peek. */
export const CoveredWord = ({ word, letter, onPeek }: { word: string; letter?: boolean; onPeek: () => void }) => (
  <button type="button" aria-label="Hidden word, tap to peek" onClick={onPeek} className="rounded-lg bg-emerald-200/80 px-2 text-emerald-900 transition hover:bg-emerald-300 motion-safe:animate-in motion-safe:fade-in">
    {letter ? `${firstLetter(word)}…` : <span className="text-transparent select-none">{word}</span>}
  </button>
);

/** A line with some or all of its words covered. Level 0 hides half, 1 leaves the first letters, 2 hides everything. */
export const HiddenLine = ({ line, level, className }: { line: MatnLine; level: number; className?: string }) => {
  const [peek, setPeek] = useState<number[]>([]);
  return (
    <Arabic className={className}>
      {wordsOf(line).map((w, i) => (
        <span key={i}>
          {(level > 0 || i % 2 === 1) && canHide(w) && !peek.includes(i) ? <CoveredWord word={w} letter={level === 1} onPeek={() => setPeek((p) => [...p, i])} /> : w}{' '}
        </span>
      ))}
    </Arabic>
  );
};
