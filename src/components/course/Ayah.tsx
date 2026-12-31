import { useEffect, useState, type KeyboardEvent } from 'react';
import { soundOf } from '@/content/ayat';
import type { MatnLine } from '@/content/course-topics';
import { Arabic } from './HiddenLine';
import { arabicSize } from './memoriseLevels';
import { cutOf, isReading, play, soundTime, stop, stopAyah, useNow } from './player';

// An ayah is always shown whole. Its golden part is what the lesson is about, and the part being recited lights up in
// the Arabic, in the sounds and in the meaning at the same time.

/** The part that is being recited, counting from 0, or -1. */
export const usePart = (line: MatnLine) => {
  const { line: playing = '' } = useNow();
  const { parts } = line;
  const on = Boolean(parts) && isReading(playing, line);
  const [part, setPart] = useState(-1);
  useEffect(() => {
    if (!on || !parts) return setPart(-1);
    const { from, to } = cutOf(playing);
    const look = () => {
      const time = Math.min(Math.max(soundTime(), from), to - 0.1);
      setPart(parts.filter((p) => p.at <= time).length - 1);
    };
    look();
    const timer = window.setInterval(look, 100);
    return () => window.clearInterval(timer);
  }, [on, parts, playing]);
  return part;
};

const number = (n: number) => `${n}`.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

/** The words of a line. ‘tap’: each part of an ayah can be tapped to hear it alone. ‘dark’: on a dark card. */
export const Words = ({ line, of, tap, dark }: { line: MatnLine; of: 'ar' | 'tr' | 'en'; tap?: boolean; dark?: boolean }) => {
  const now = useNow();
  const reading = usePart(line);
  useEffect(() => (tap ? () => stopAyah(line) : undefined), [tap, line]);
  const { parts, golden, ayah } = line;
  if (!parts) return <>{line[of]}</>;

  const button = (i: number) => {
    const audio = soundOf(line, i);
    const hear = () => (now.line === audio ? stop() : play([{ ar: parts[i].ar, audio }]));
    return {
      role: 'button',
      tabIndex: 0,
      onClick: hear,
      onKeyDown: (e: KeyboardEvent) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        hear();
      },
    };
  };
  const some = (from: number, to: number) => parts.slice(from, to).map((p, k) => (
    <span key={p.at}>
      {k > 0 && ' '}
      <span
        {...(tap && button(from + k))}
        className={`rounded-lg box-decoration-clone transition-colors duration-200 ${from + k === reading ? (dark ? 'bg-emerald-950 px-1' : 'bg-emerald-200 px-1 text-emerald-950') : tap ? 'hover:bg-emerald-100' : ''} ${tap ? 'cursor-pointer' : ''}`}
      >
        {p[of]}
      </span>
    </span>
  ));
  const [from, to] = golden ? [golden[0], golden[1] + 1] : [0, 0];
  return (
    <>
      {from > 0 && <>{some(0, from)} </>}
      {golden && <span className={`rounded-lg box-decoration-clone ${dark ? 'text-amber-200' : 'bg-amber-200/60 px-1 text-slate-950'}`}>{some(from, to)}</span>}
      {to < parts.length && <>{to > 0 && ' '}{some(to, parts.length)}</>}
      {of === 'ar' && ayah && <span aria-hidden className={`whitespace-nowrap ${dark ? 'text-amber-200' : 'text-amber-700'}`}>{`\u00a0\u06DD${number(ayah)}`}</span>}
    </>
  );
};

/** The Arabic of a line, as big as its length allows. ‘size’ is for a line that is not a long ayah. */
export const ArabicLine = ({ line, tap, size = '', className = '' }: { line: MatnLine; tap?: boolean; size?: string; className?: string }) => (
  <Arabic className={`${arabicSize(line) || size} ${className}`}><Words line={line} of="ar" tap={tap} /></Arabic>
);

/** What the golden part is, and that the parts can be tapped. */
export const AyahHint = ({ line, className = '' }: { line: MatnLine; className?: string }) => line.parts && (
  <p className={`text-sm text-slate-600 ${className}`}>
    {line.golden && <><span className="rounded-md bg-amber-200/60 px-1.5 font-bold text-slate-900">The golden part</span> is what this lesson is about. </>}Tap a part of the ayah to hear it.
  </p>
);

/** What to learn by heart: the golden part, or the whole ayah for those who want more. */
export const HeartSwitch = ({ all, onChange }: { all: boolean; onChange: (all: boolean) => void }) => (
  <div role="group" aria-label="What I learn by heart" className="mx-auto flex w-fit rounded-full bg-amber-100 p-1 text-sm font-bold text-amber-950">
    {[{ name: 'Golden part', whole: false }, { name: 'Whole ayah', whole: true }].map(({ name, whole }) => (
      <button key={name} type="button" aria-pressed={all === whole} onClick={() => onChange(whole)} className={`rounded-full px-4 py-2 transition ${all === whole ? 'bg-amber-400 shadow' : 'hover:bg-amber-200'}`}>{name}</button>
    ))}
  </div>
);
