import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Droplet, Repeat, ScrollText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { MatnLine, PicturePoint, TopicLesson } from '@/content/course-topics';
import { Arabic } from './HiddenLine';
import { Listen } from './Listen';
import { keyOf, soundTime, useNow } from './player';
import { Sound } from './Sounds';

// What a lesson can show with drawings: one big picture at a time, a text whose parts light up as they are read,
// and the ayah or the hadith the lesson comes from.

type Picture = (id: string) => ReactNode;

const heard = ({ ar, audio, tr }: PicturePoint) => ({ ar, audio, tr, name: !audio });

/** How many times a part is washed or wiped. */
export const Times = ({ n }: { n: number }) => (
  <p className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-4 py-1.5 font-extrabold text-sky-950">
    <span aria-hidden className="flex gap-0.5">{Array.from({ length: n }, (_, i) => <Droplet key={i} className="h-5 w-5 fill-sky-500 text-sky-600" />)}</span>
    {n === 1 ? 'Once' : `${n} times`}
  </p>
);

/** One big picture after another. The step is finished when all of them have been seen. */
export const PictureSteps = ({ points, picture, onSeen }: { points: PicturePoint[]; picture?: Picture; onSeen: () => void }) => {
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(1);
  const point = points[at];
  const last = at === points.length - 1;
  const go = (i: number) => {
    setAt(i);
    setSeen((n) => Math.max(n, i + 1));
    if (i === points.length - 1) onSeen();
  };
  return (
    <div className="space-y-4">
      <ol className="flex justify-center gap-1.5 sm:gap-2.5">
        {points.map((p, i) => (
          <li key={p.art} className="max-w-[5rem] flex-1">
            <button type="button" disabled={i >= seen} aria-label={`Picture ${i + 1} of ${points.length}: ${p.en}`} aria-current={i === at ? 'step' : undefined} onClick={() => go(i)} className={`block aspect-[4/3] w-full overflow-hidden rounded-xl border-[3px] ${i === at ? 'border-amber-500 ring-2 ring-amber-200' : i < seen ? 'border-emerald-600' : 'border-slate-200 opacity-45 grayscale'}`}>
              {picture?.(p.art)}
            </button>
          </li>
        ))}
      </ol>
      <section key={at} aria-live="polite" className="overflow-hidden rounded-3xl border-[3px] border-amber-300 bg-white shadow-lg motion-safe:animate-in motion-safe:fade-in">
        <div className="mx-auto aspect-[4/3] max-h-[21rem] w-full overflow-hidden bg-cyan-50">{picture?.(point.art)}</div>
        <div className="space-y-2 p-5 text-center">
          <p dir="rtl" lang="ar" className="font-arabic text-3xl leading-[1.8] text-emerald-900">{point.ar}</p>
          <Sound>{point.tr}</Sound>
          <h3 className="font-marcellus text-3xl text-emerald-950">{point.en}</h3>
          <p className="mx-auto max-w-xl text-lg leading-relaxed text-slate-800">{point.how}</p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">{point.times && <Times n={point.times} />}<Listen line={heard(point)} /></div>
        </div>
      </section>
      <div className="flex items-center justify-between gap-3">
        <Button variant="outline" size="icon" className="h-11 w-11 shrink-0 rounded-full" disabled={!at} aria-label="The picture before" onClick={() => go(at - 1)}><ArrowLeft className="h-5 w-5" /></Button>
        {last ? <p className="font-bold text-emerald-800">You saw all {points.length}.</p> : <Button size="lg" className="rounded-full bg-amber-400 font-extrabold text-amber-950 hover:bg-amber-300" onClick={() => go(at + 1)}>Next picture<ArrowRight className="ml-1 h-4 w-4" /></Button>}
      </div>
    </div>
  );
};

const ALOUD = 2; // how many times a long text is read before the lesson goes on

/** A text in parts, each with its picture. The part being read lights up. */
export const FollowAlong = ({ line, parts, picture, onDone }: { line: MatnLine; parts: NonNullable<TopicLesson['follow']>; picture?: Picture; onDone: () => void }) => {
  const now = useNow();
  const reading = now.line === keyOf(line);
  const [part, setPart] = useState(-1);
  const [reps, setReps] = useState(0);
  useEffect(() => {
    if (!reading) return setPart(-1);
    const timer = window.setInterval(() => setPart(parts.filter((p) => p.at <= soundTime()).length - 1), 150);
    return () => window.clearInterval(timer);
  }, [reading, parts]);
  const read = () => {
    setReps(reps + 1);
    if (reps + 1 === ALOUD) onDone();
  };
  return (
    <div className="space-y-4">
      <div className="text-center"><Listen line={line} /></div>
      <ol className="space-y-2.5">
        {parts.map(({ art, ar, en }, i) => (
          <li key={ar} aria-current={i === part ? 'true' : undefined} className={`flex items-center gap-3 rounded-3xl border-[3px] p-2 transition-colors duration-300 sm:gap-5 sm:p-3 ${i === part ? 'border-amber-500 bg-amber-100 shadow-lg' : 'border-amber-200 bg-white'}`}>
            <span className="aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-2xl sm:w-36">{picture?.(art)}</span>
            <span className="min-w-0 flex-1 text-center">
              <span dir="rtl" lang="ar" className="block font-arabic text-2xl leading-[1.9] text-emerald-950 sm:text-3xl sm:leading-[1.9]">{ar}</span>
              <span className="block font-semibold text-slate-800">{en}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="text-center text-sm text-slate-600"><ScrollText aria-hidden className="mr-1 inline h-4 w-4" />{line.source}</p>
      <div className="text-center">
        {reps < ALOUD
          ? <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={read}><Repeat className="mr-2 h-5 w-5" />I read it aloud ({reps} of {ALOUD})</Button>
          : <p className="font-bold text-emerald-800">Masha’Allah! You read it {ALOUD} times.</p>}
      </div>
    </div>
  );
};

/** The ayah or the hadith a lesson comes from, to read together. */
export const Proof = ({ line }: { line: MatnLine }) => (
  <figure className="rounded-3xl border-[3px] border-amber-200 bg-gradient-to-b from-amber-50 to-white p-5 text-center">
    <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-800 px-3.5 py-1 text-sm font-bold text-white"><ScrollText aria-hidden className="h-4 w-4 text-amber-300" />{line.source.startsWith('Qur’an') ? 'The ayah' : 'The hadith'}</p>
    <Arabic className="!text-[1.7rem] md:!text-[1.9rem]">{line.ar}</Arabic>
    <Sound>{line.tr}</Sound>
    <blockquote className="mt-1 text-lg font-semibold text-slate-900">{line.en}</blockquote>
    <figcaption className="mt-1 text-sm text-slate-600">{line.source}</figcaption>
    {line.audio && <div className="mt-3"><Listen line={line} /></div>}
  </figure>
);

/** Things to remember, each under its picture. */
export const PicturePoints = ({ points, picture }: { points: { en: string; art: string }[]; picture?: Picture }) => (
  <ul className={`grid grid-cols-2 gap-3 ${points.length % 3 ? '' : 'sm:grid-cols-3'}`}>
    {points.map(({ en, art }, i) => (
      <li key={en} className={`overflow-hidden rounded-3xl border-[3px] border-amber-200 bg-white shadow-md ${points.length % 2 && i === points.length - 1 ? `col-span-2 mx-auto w-1/2 ${points.length % 3 ? '' : 'sm:col-span-1 sm:w-full'}` : ''}`}>
        <span className="block aspect-[4/3] w-full overflow-hidden">{picture?.(art)}</span>
        <span className="grid min-h-[3.6rem] place-items-center px-3 py-2 text-center font-bold leading-tight text-slate-900">{en}</span>
      </li>
    ))}
  </ul>
);
