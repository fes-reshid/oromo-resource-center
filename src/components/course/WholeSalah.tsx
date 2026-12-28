import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Eye, Heart, Info, MoonStar, RotateCcw, Type } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { MatnLine } from '@/content/course-topics';
import { PRAYERS, RANKS, walkOf, type Posture, type Prayer, type Rank, type WalkStep } from '@/content/salah-walk';
import { PostureMark, PrayerSky, SKY } from './CourseArt';
import { BackButton, CoursePanel } from './CoursePanel';
import { Confetti, Stars } from './games';
import { Arabic, HiddenLine } from './HiddenLine';
import { Listen, ListenAll, Reading } from './Listen';
import { Sound, SoundSwitch } from './Sounds';
import type { GameProgress } from './useCourseProgress';

// Practise my whole salah: every position in order, with its words. The less help, the more stars.

const HELP = [
  { name: 'All the words', text: 'Read along', icon: Eye },
  { name: 'First letters', text: 'With a little help', icon: Type },
  { name: 'From my heart', text: 'Tap to peek', icon: Heart },
];

const RANK_COLOUR: Record<Rank, string> = {
  condition: 'bg-sky-100 text-sky-950',
  pillar: 'bg-emerald-800 text-white',
  wajib: 'bg-amber-300 text-amber-950',
  sunnah: 'bg-violet-100 text-violet-950',
};

const RankTag = ({ rank }: { rank: Rank }) => <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${RANK_COLOUR[rank]}`}>{RANKS[rank].name}</span>;

const prayKey = (p: Prayer) => `pray-${p.id}`;

const Words = ({ line, help, only }: { line: MatnLine; help: number; only: boolean }) => (
  <Reading line={line} className="flex items-center gap-2 py-2">
    {!only && <Listen small line={line} />}
    <div className="min-w-0 flex-1 text-center">
      {help === 0 ? <><Arabic>{line.ar}</Arabic><Sound>{line.tr}</Sound></> : <HiddenLine line={line} level={help} />}
      <p className="mb-2 text-slate-800">{line.en}</p>
      {only && <Listen line={line} />}
    </div>
  </Reading>
);

/** The positions of one rak‘ah, with the current one lit up. Positions that follow each other without moving count once. */
const Positions = ({ steps, step }: { steps: WalkStep[]; step: WalkStep }) => {
  const groups: { posture: Posture; ids: string[] }[] = [];
  steps.filter((s) => s.rakah === step.rakah).forEach((s) => {
    const last = groups[groups.length - 1];
    if (last?.posture === s.posture) last.ids.push(s.id);
    else groups.push({ posture: s.posture, ids: [s.id] });
  });
  const now = groups.findIndex((g) => g.ids.includes(step.id));
  return (
    <ol className="flex items-center justify-center gap-1.5 sm:gap-2.5">
      {groups.map((g, i) => (
        <li key={g.ids[0]} aria-current={i === now ? 'step' : undefined} className={`grid h-9 w-9 place-items-center rounded-full sm:h-11 sm:w-11 ${i === now ? 'bg-amber-400 text-emerald-950 ring-4 ring-amber-200/60' : i < now ? 'bg-white/90 text-emerald-800' : 'bg-black/30 text-white'}`}>
          <PostureMark posture={g.posture} className="h-5 w-5 sm:h-6 sm:w-6" />
        </li>
      ))}
    </ol>
  );
};

const Walk = ({ prayer, help, onFinish, onStop }: { prayer: Prayer; help: number; onFinish: () => void; onStop: () => void }) => {
  const steps = useMemo(() => walkOf(prayer), [prayer]);
  const [at, setAt] = useState(0);
  const top = useRef<HTMLElement>(null);
  const step = steps[at];
  const last = at === steps.length - 1;
  const go = (to: number) => setAt(to);
  useEffect(() => { if (at) top.current?.scrollIntoView({ block: 'start' }); }, [at]);

  return (
    <article ref={top} className="mx-auto max-w-3xl scroll-mt-24 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><BackButton onClick={onStop}>Stop for now</BackButton><SoundSwitch /></div>
      <section className="overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] shadow-xl">
        <header className={`relative h-52 bg-gradient-to-b ${SKY[prayer.id].sky}`}>
          <PrayerSky prayer={prayer.id} />
          <div className="absolute inset-0 flex flex-col justify-between bg-black/25 p-4 text-white">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-marcellus text-3xl leading-none">{prayer.name}</h2>
              <div className="rounded-2xl bg-black/45 px-3 py-1.5 text-right">
                <p className="text-sm font-bold">{step.rakah ? `Rak‘ah ${step.rakah} of ${prayer.rakahs}` : 'Before we start'}</p>
                <span aria-hidden className="mt-1 flex justify-end gap-1.5">{Array.from({ length: prayer.rakahs }, (_, i) => <span key={i} className={`h-3 w-3 rounded-full border-2 border-white ${i + 1 < step.rakah ? 'bg-amber-300' : i + 1 === step.rakah ? 'bg-white' : ''}`} />)}</span>
              </div>
            </div>
            <Positions steps={steps} step={step} />
          </div>
        </header>
        <div role="progressbar" aria-label="How far along the salah is" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={at + 1} className="h-2 bg-emerald-100"><div className="h-full bg-amber-400 transition-all" style={{ width: `${((at + 1) / steps.length) * 100}%` }} /></div>

        <div key={step.id} className="space-y-5 p-5 motion-safe:animate-in motion-safe:fade-in md:p-8">
          <div className="text-center">
            <p dir="rtl" lang="ar" className="font-arabic text-2xl leading-[1.8] text-amber-700">{step.arabicTitle}</p>
            <h3 className="font-marcellus text-3xl text-emerald-950">{step.title}</h3>
          </div>
          {step.dos.length > 0 && (
            <ul className="space-y-2">
              {step.dos.map((d) => (
                <li key={d.text} className="flex items-center justify-between gap-3 rounded-2xl bg-emerald-50 px-4 py-3"><span className="font-semibold text-slate-900">{d.text}</span><RankTag rank={d.rank} /></li>
              ))}
            </ul>
          )}
          {step.says.map((s) => (
            <section key={s.title} className="rounded-3xl border-2 border-amber-200 bg-white px-4 py-3">
              <h4 className="flex items-center justify-between gap-3 font-extrabold text-emerald-900">{s.title}<RankTag rank={s.rank} /></h4>
              {s.lines.length > 1 && <div className="py-3"><ListenAll id={`${step.id}-${s.title}`} lines={s.lines} /></div>}
              <div className="divide-y divide-amber-100">{s.lines.map((l) => <Words key={l.ar} line={l} help={help} only={s.lines.length === 1} />)}</div>
              {s.extra && <p className="border-t border-amber-100 pt-2 text-center text-sm font-semibold text-slate-700">{s.extra}</p>}
            </section>
          ))}
          {step.note && <p className="flex gap-2 rounded-2xl bg-sky-50 px-4 py-3 text-sm text-sky-950"><Info className="h-5 w-5 shrink-0 text-sky-700" />{step.note}</p>}
        </div>

        <footer className="flex items-center justify-between gap-3 border-t-2 border-amber-200 bg-amber-50 px-5 py-4">
          {at > 0 ? <Button variant="outline" size="lg" className="rounded-full" onClick={() => go(at - 1)}><ArrowLeft className="mr-1 h-5 w-5" />Back</Button> : <span />}
          <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={() => (last ? onFinish() : go(at + 1))}>{last ? <>Finish<Check className="ml-1 h-5 w-5" /></> : <>Next position<ArrowRight className="ml-1 h-5 w-5" /></>}</Button>
        </footer>
      </section>
    </article>
  );
};

const WholeSalah = ({ progress, onGame, onHome }: { progress: GameProgress; onGame: (id: string, stars: number) => void; onHome: () => void }) => {
  const [prayer, setPrayer] = useState(() => PRAYERS.find((p) => !(prayKey(p) in progress.games)) ?? PRAYERS[0]);
  const [help, setHelp] = useState(() => Math.min(progress.games[prayKey(prayer)] ?? 0, 2));
  const [stage, setStage] = useState<'choose' | 'walk' | 'done'>('choose');
  const show = (next: typeof stage) => { setStage(next); window.scrollTo({ top: 0 }); };
  const choose = (p: Prayer) => { setPrayer(p); setHelp(Math.min(progress.games[prayKey(p)] ?? 0, 2)); };

  if (stage === 'walk') return <Walk prayer={prayer} help={help} onStop={() => show('choose')} onFinish={() => { onGame(prayKey(prayer), help + 1); show('done'); }} />;

  if (stage === 'done') {
    const following = PRAYERS[PRAYERS.indexOf(prayer) + 1];
    return (
      <article className="mx-auto max-w-3xl space-y-4">
        <Confetti burst={1} />
        <BackButton onClick={onHome}>The course</BackButton>
        <CoursePanel title={`You practised ${prayer.name}!`} arabic="مَا شَاءَ اللَّه">
          <div className="space-y-6 p-6 text-center md:p-10">
            <Stars count={help + 1} size="h-12 w-12" />
            <p className="text-lg text-slate-800">{help < 2 ? 'You know every position in order. Next time, try it with less help for more stars.' : 'Every position and every word, from your heart.'}</p>
            <div className="flex flex-wrap justify-center gap-3">
              {help < 2 && <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={() => { setHelp(help + 1); show('walk'); }}>Again, with less help<ArrowRight className="ml-2 h-5 w-5" /></Button>}
              {following && <Button size="lg" variant={help < 2 ? 'outline' : 'default'} className="rounded-full" onClick={() => { choose(following); show('choose'); }}>Practise {following.name}</Button>}
              <Button size="lg" variant="ghost" className="rounded-full" onClick={() => show('choose')}><RotateCcw className="mr-2 h-5 w-5" />All five prayers</Button>
            </div>
          </div>
        </CoursePanel>
      </article>
    );
  }

  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <BackButton onClick={onHome}>The course</BackButton>
      <CoursePanel title="Practise my whole salah" arabic="صِفَةُ الصَّلَاة" below={<p className="mt-1 text-white/90">Every position and every word, from the start to the salam</p>}>
        <div className="space-y-7 p-5 md:p-8">
          <section aria-label="Choose a prayer" className="space-y-3">
            <h3 className="font-marcellus text-2xl text-emerald-950">1. Choose a prayer</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {PRAYERS.map((p, i) => (
                <button key={p.id} type="button" aria-pressed={p.id === prayer.id} onClick={() => choose(p)} className={`overflow-hidden rounded-3xl border-[3px] bg-white text-center shadow-md transition hover:-translate-y-0.5 ${p.id === prayer.id ? 'border-amber-500 ring-4 ring-amber-200' : 'border-white'} ${i === 4 ? 'col-span-2 sm:col-span-1' : ''}`}>
                  <span className={`relative block bg-gradient-to-b sm:h-24 ${i === 4 ? 'h-44' : 'h-24'} ${SKY[p.id].sky}`}><PrayerSky prayer={p.id} /></span>
                  <span className="block px-1 py-2">
                    <span className="block font-marcellus text-xl leading-tight text-emerald-950">{p.name}</span>
                    <span className="block text-xs font-semibold text-slate-700">{p.rakahs} rak‘ahs</span>
                    <Stars count={progress.games[prayKey(p)] ?? 0} size="h-4 w-4" />
                  </span>
                </button>
              ))}
            </div>
          </section>
          <section aria-label="Choose how much help" className="space-y-3">
            <h3 className="font-marcellus text-2xl text-emerald-950">2. How much help do you want?</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              {HELP.map(({ name, text, icon: Icon }, i) => (
                <button key={name} type="button" aria-pressed={i === help} onClick={() => setHelp(i)} className={`flex items-center gap-3 rounded-2xl border-[3px] p-3 text-left transition ${i === help ? 'border-amber-500 bg-amber-100' : 'border-emerald-100 bg-white hover:border-emerald-300'}`}>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald-800 text-white"><Icon className="h-5 w-5" /></span>
                  <span><span className="block font-extrabold leading-tight text-slate-900">{name}</span><span className="block text-sm text-slate-700">{text}</span><Stars count={i + 1} size="h-4 w-4" /></span>
                </button>
              ))}
            </div>
          </section>
          <div className="text-center"><Button size="lg" className="h-14 rounded-full bg-amber-400 px-10 text-lg font-extrabold text-amber-950 hover:bg-amber-300" onClick={() => show('walk')}>Start {prayer.name}<ArrowRight className="ml-2 h-5 w-5" /></Button></div>
          <p className="flex gap-3 rounded-2xl bg-emerald-50 p-4 text-emerald-950"><MoonStar className="h-6 w-6 shrink-0 text-amber-600" /><span><b>This is practice.</b> When it is time for salah, put the screen away and pray.</span></p>
          <dl className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(RANKS) as Rank[]).map((r) => <div key={r} className="flex items-center gap-2 text-sm"><dt><RankTag rank={r} /></dt><dd className="text-slate-800">{RANKS[r].meaning}</dd></div>)}
          </dl>
          <p className="text-sm text-slate-700">The schools of fiqh differ on some of these. Follow what your teacher shows you.</p>
        </div>
      </CoursePanel>
    </article>
  );
};

export default WholeSalah;
