import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, ChevronDown, Download, Eye, Languages, Maximize2, ShieldCheck, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NOTE, POSTER, TEN, type Thing } from '@/content/islam-course';
import { BackButton } from './CoursePanel';
import { Confetti } from './games';
import type { Place } from './HomeParts';
import { IslamPicture } from './IslamArt';
import { Listen, Reading } from './Listen';
import { stop } from './player';
import { Sound, SoundSwitch } from './Sounds';
import type { Memory } from './useMemory';

// The poster of the Oromo Resource Centre, in its own colours. Tap a number and it opens: listen to it, see what keeps us
// safe from it, and go to its lesson. One of its two languages can be covered, to try from memory.

const GREEN = '#1f3b33';
const PAPER = '#f8f5ea';
const SAND = '#cbb27a';

type Cover = 'none' | 'en' | 'ar';
const COVERS: [Cover, string, LucideIcon][] = [['none', 'Read it', BookOpen], ['en', 'Hide the English', Languages], ['ar', 'Hide the Arabic', Languages]];

/** The small gold star between two lines at the top and the bottom of the poster. */
const StarLine = ({ wide }: { wide?: boolean }) => (
  <svg aria-hidden viewBox="0 0 220 32" className={`mx-auto block ${wide ? 'h-8' : 'h-6'}`} fill="none" stroke={SAND} strokeWidth="1.6" strokeLinejoin="round">
    <path d="M2 16 H84 M136 16 H218" /><rect x="101" y="7" width="18" height="18" /><rect x="101" y="7" width="18" height="18" transform="rotate(45 110 16)" />
  </svg>
);

const Covered = ({ what }: { what: string }) => (
  <span className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#cbb27a] bg-[#efe8d6] px-3 py-3 text-sm font-bold text-[#1f3b33]"><Eye aria-hidden className="h-4 w-4" />{what}</span>
);

const Entry = ({ thing, number, cover, open, seen, known, onToggle, onLesson }: { thing: Thing; number: number; cover: Cover; open: boolean; seen: boolean; known: boolean; onToggle: () => void; onLesson: () => void }) => {
  const { line, keeper, art } = thing;
  const id = `poster-${number}`;
  return (
    <Reading line={line} idle={open ? 'bg-white' : ''} className={open ? 'shadow-lg ring-2 ring-[#cbb27a]' : ''}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle} className="group flex w-full items-start gap-3 rounded-2xl p-3 text-left transition hover:bg-white/80 sm:p-4">
        <span className={`relative mt-1.5 grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 text-lg font-bold ${seen ? 'border-[#b7791f] bg-amber-300 text-[#1f3b33]' : 'border-[#b7791f] text-[#7c4a21]'}`}>
          <span className="sr-only">Number </span>{number}
          {known && <span className="absolute -bottom-2 -right-2 grid h-6 w-6 place-items-center rounded-full bg-emerald-700 text-white ring-2 ring-[#f8f5ea]"><Check className="h-3.5 w-3.5" strokeWidth={4} aria-label="Known by heart" /></span>}
        </span>
        <span className="min-w-0 flex-1 space-y-1.5">
          {cover === 'ar' && !open ? <Covered what="Say the Arabic, then tap" /> : <span dir="rtl" lang="ar" className="block text-right font-arabic text-[1.65rem] font-bold leading-[1.85] text-[#1f3b33]">{line.ar}</span>}
          {open && <Sound>{line.tr}</Sound>}
          {cover === 'en' && !open ? <Covered what="What does it mean? Tap to see" /> : <span className="block text-[1.05rem] leading-snug text-slate-800">{line.en}</span>}
        </span>
        <ChevronDown aria-hidden className={`mt-3 h-5 w-5 shrink-0 text-[#7c4a21] transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div id={id} className="space-y-3 px-3 pb-4 motion-safe:animate-in motion-safe:fade-in sm:px-4">
          <div className="flex items-center gap-3 overflow-hidden rounded-2xl bg-emerald-900 text-white">
            <span className="block aspect-[4/3] w-28 shrink-0 self-stretch sm:w-32"><IslamPicture id={art} /></span>
            <span className="py-2 pr-3"><span className="flex items-center gap-1.5 text-sm font-bold text-amber-200"><ShieldCheck aria-hidden className="h-4 w-4 shrink-0" />What keeps me safe</span><span className="block font-bold leading-snug">{keeper}</span></span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Listen line={line} />
            <Button className="h-11 rounded-full bg-amber-400 font-bold text-amber-950 hover:bg-amber-300" onClick={onLesson}>Open the lesson<ArrowRight className="ml-1.5 h-4 w-4" /></Button>
          </div>
        </div>
      )}
    </Reading>
  );
};

const LivingPoster = ({ memory, read, onRead, onOpen, onHome }: { memory: Memory; read: boolean; onRead: () => void; onOpen: (to: Place) => void; onHome: () => void }) => {
  const [cover, setCover] = useState<Cover>('none');
  const [open, setOpen] = useState<number | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const all = seen.length === TEN.length;
  const told = useRef(false);
  useEffect(() => () => stop(), []);
  useEffect(() => {
    if (!all || told.current) return;
    told.current = true;
    onRead();
  }, [all, onRead]);

  const toggle = (i: number) => {
    stop();
    setOpen(open === i ? null : i);
    if (!seen.includes(i)) setSeen([...seen, i]);
  };
  const entry = (i: number) => (
    <li key={i} className="border-b border-[#cbb27a]/70 py-1.5 last:border-0">
      <Entry thing={TEN[i]} number={i + 1} cover={cover} open={open === i} seen={seen.includes(i)} known={Boolean(memory[TEN[i].memory])} onToggle={() => toggle(i)} onLesson={() => onOpen({ topic: TEN[i].lesson[0], part: TEN[i].lesson[1] })} />
    </li>
  );
  return (
    <article className="mx-auto max-w-5xl space-y-5">
      {all && !read && <Confetti burst={1} />}
      <div className="flex flex-wrap items-center justify-between gap-3"><BackButton onClick={onHome}>The course</BackButton><SoundSwitch /></div>

      <div className="space-y-3 text-center">
        <h2 className="font-marcellus text-3xl text-emerald-950 md:text-4xl">The living poster</h2>
        <p className="text-lg text-slate-700">Tap a number to open it, and see what keeps you safe.</p>
        <div role="group" aria-label="How to read the poster" className="mx-auto grid max-w-xl grid-cols-3 gap-1.5 rounded-[1.4rem] border-[3px] border-amber-300 bg-[#fffdf6] p-1.5 shadow">
          {COVERS.map(([id, label, Icon]) => <button key={id} type="button" aria-pressed={cover === id} onClick={() => { setCover(id); setOpen(null); }} className={`flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-sm font-bold leading-tight sm:flex-row sm:gap-2 ${cover === id ? 'bg-emerald-800 text-white' : 'text-emerald-900 hover:bg-emerald-50'}`}><Icon aria-hidden className="h-5 w-5 shrink-0" />{label}</button>)}
        </div>
        <p role="status" className="font-bold text-emerald-900">{all ? 'Masha’Allah! You opened all ten.' : `You opened ${seen.length} of ${TEN.length}`}</p>
      </div>

      <section aria-label={POSTER.title} className="rounded-xl border-2 p-1.5 shadow-2xl sm:p-2.5" style={{ background: PAPER, borderColor: GREEN }}>
        <div className="border" style={{ borderColor: SAND }}>
          <header className="space-y-1 px-4 pb-6 pt-5 text-center text-white" style={{ background: GREEN }}>
            <StarLine wide />
            <p dir="rtl" lang="ar" className="font-arabic text-4xl font-bold leading-[1.7] md:text-6xl md:leading-[1.7]">{POSTER.arabic}</p>
            <h3 className="font-marcellus text-2xl md:text-4xl">{POSTER.title}</h3>
          </header>
          <div className="px-1.5 py-3 sm:px-4 md:grid md:grid-cols-2 md:divide-x md:divide-[#cbb27a]">
            <ol className="md:pr-4">{[0, 1, 2, 3, 4].map(entry)}</ol>
            <ol start={6} className="border-t border-[#cbb27a]/70 md:border-t-0 md:pl-4">{[5, 6, 7, 8, 9].map(entry)}</ol>
          </div>
          <div className="mx-2 space-y-1 border px-4 py-4 text-center sm:mx-4" style={{ borderColor: SAND, background: '#ebe0cc' }}>
            <p className="font-bold text-[#1f3b33]"><span dir="rtl" lang="ar" className="font-arabic text-xl">تَنْبِيهٌ مُهِمٌّ</span> <span aria-hidden>-</span> Important Note:</p>
            <p dir="rtl" lang="ar" className="font-arabic text-2xl leading-[1.9] text-[#1f3b33]">{NOTE.ar}</p>
            <p className="text-lg text-slate-800">{NOTE.en}</p>
          </div>
          <footer className="space-y-1 py-4 text-center"><StarLine /><p className="font-marcellus text-lg text-[#1f3b33]">Oromo Resource Centre Melbourne</p></footer>
        </div>
      </section>

      <div className="flex flex-wrap justify-center gap-3">
        <Button size="lg" className="rounded-full bg-amber-400 font-extrabold text-amber-950 hover:bg-amber-300" onClick={() => onOpen({ part: 'shields' })}><ShieldCheck className="mr-2 h-5 w-5" />Win the ten shields</Button>
        <Button size="lg" variant="outline" className="rounded-full" asChild><a href={POSTER.src} target="_blank" rel="noreferrer"><Maximize2 className="mr-2 h-5 w-5" />Open the picture</a></Button>
        <Button size="lg" variant="outline" className="rounded-full" asChild><a href={POSTER.src} download><Download className="mr-2 h-5 w-5" />Download</a></Button>
      </div>
    </article>
  );
};

export default LivingPoster;
