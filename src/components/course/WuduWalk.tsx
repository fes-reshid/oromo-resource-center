import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Droplet, Eye, Forward, Info, RotateCcw, Star, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SCHOOLS, WUDU_STEPS, type WuduStep } from '@/content/wudu-course';
import { BackButton, CoursePanel } from './CoursePanel';
import { Confetti, Stars, shuffled } from './games';
import { Listen, Reading } from './Listen';
import { Sound, SoundSwitch } from './Sounds';
import { DUA_LINES } from './wuduBook';
import { WuduPicture } from './WuduArt';

// Make wudu with me: all eleven steps in order, washed the right number of times. The less help, the more stars.

const WAYS: { name: string; text: string; icon: LucideIcon }[] = [
  { name: 'With help', text: 'Every step is shown to you', icon: Eye },
  { name: 'What comes next?', text: 'You choose each step, then do it', icon: Forward },
  { name: 'On my own', text: 'Find all eleven steps from memory', icon: Star },
];

/** What the button says for a step that is done once. */
const ONCE: Record<string, string> = { niyyah: 'I made my intention', bismillah: 'I said Bismillah', 'head-ears': 'I wiped my head and ears', dua: 'I said the du‘a' };

/** The steps already done, and the one we are at. */
const Trail = ({ at }: { at: number }) => (
  <ol className="mx-auto flex max-w-lg justify-center gap-1 sm:gap-2">
    {WUDU_STEPS.map((s, i) => (
      <li key={s.id} aria-label={`Step ${i + 1}${i < at ? ', done' : ''}`} aria-current={i === at ? 'step' : undefined} className={`grid aspect-square min-w-0 max-w-[2.25rem] flex-1 place-items-center rounded-full text-xs font-extrabold sm:text-sm ${i < at ? 'bg-sky-600 text-white' : i === at ? 'bg-amber-400 text-amber-950 ring-4 ring-amber-200' : 'bg-white text-slate-600 ring-1 ring-slate-300'}`}>
        {i < at ? <Droplet aria-hidden className="h-3/5 w-3/5 fill-current" /> : i + 1}
      </li>
    ))}
  </ol>
);

/** Pick the step that comes next, from three pictures or from all of them. */
const ChooseStep = ({ at, all, seed, onRight, onMistake }: { at: number; all: boolean; seed: string; onRight: () => void; onMistake: () => void }) => {
  const [out, setOut] = useState<string[]>([]);
  const step = WUDU_STEPS[at];
  const options = useMemo(() => {
    if (all) return shuffled(WUDU_STEPS, seed);
    const others = shuffled(WUDU_STEPS.filter((_, i) => i !== at && Math.abs(i - at) <= 4), `${seed}:${at}`).slice(0, 2);
    return shuffled([step, ...others], `${seed}:${at}:mix`);
  }, [all, at, seed, step]);
  const stuck = out.length >= (all ? 3 : 2);
  const pick = (s: WuduStep) => {
    if (s.id === step.id) return onRight();
    setOut([...out, s.id]);
    onMistake();
  };
  return (
    <div className="space-y-4">
      <p className="text-center font-marcellus text-2xl text-emerald-950 md:text-3xl">{at === 0 ? 'How does wudu begin?' : <>What comes after “{WUDU_STEPS[at - 1].en}”?</>}</p>
      <ul className={`grid gap-2.5 sm:gap-3 ${all ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-1 sm:grid-cols-3'}`}>
        {options.map((s) => {
          const done = all && WUDU_STEPS.indexOf(s) < at;
          const no = out.includes(s.id);
          return (
            <li key={s.id}>
              <button
                type="button"
                disabled={done || no}
                onClick={() => pick(s)}
                className={`h-full w-full overflow-hidden rounded-2xl border-[3px] text-center shadow-sm transition ${all ? '' : 'flex items-center gap-3 text-left sm:block sm:text-center'} ${done ? 'border-sky-500 bg-sky-50' : no ? 'border-slate-200 bg-slate-100 text-slate-500' : stuck && s.id === step.id ? 'border-amber-500 bg-amber-100 ring-4 ring-amber-200 motion-safe:animate-pulse' : 'border-amber-300 bg-white hover:-translate-y-0.5 hover:shadow-md'}`}
              >
                <span className={`relative block aspect-[4/3] overflow-hidden ${all ? 'w-full' : 'w-32 shrink-0 sm:w-full'} ${no ? 'opacity-40' : ''}`}>
                  <WuduPicture id={s.art} on={false} />
                  {done && <span className="absolute inset-0 grid place-items-center bg-sky-900/55"><span className="grid h-9 w-9 place-items-center rounded-full bg-amber-400 font-extrabold text-amber-950">{WUDU_STEPS.indexOf(s) + 1}</span></span>}
                </span>
                <span className={`grid min-h-[2.8rem] place-items-center px-1.5 py-1 font-extrabold leading-tight ${all ? 'text-[13px] sm:text-sm' : 'text-lg sm:text-base'}`}>{s.en}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p role="status" className="min-h-[1.5rem] text-center font-semibold text-slate-700">{stuck ? 'Look for the one with the gold light.' : out.length > 0 ? 'Not yet. That one is at another time.' : ''}</p>
    </div>
  );
};

/** Do one step: count to three with the water, or do it once. */
const DoStep = ({ step, last, onNext }: { step: WuduStep; last: boolean; onNext: () => void }) => {
  const [count, setCount] = useState(0);
  const times = step.times ?? 1;
  const done = count === times;
  const washes = times > 1;
  const action = useRef<HTMLDivElement>(null);
  // The button stays in sight on a small phone, also when a line of praise comes in above it.
  useEffect(() => { if (count) action.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [count]);
  return (
    <div className="grid gap-3 text-center sm:gap-4 md:grid-cols-2 md:items-center md:gap-x-8">
      <div className="mx-auto aspect-[4/3] w-full max-w-[13.5rem] overflow-hidden rounded-3xl border-[3px] border-amber-300 shadow-lg sm:max-w-[25rem]"><WuduPicture id={step.art} on={!done} /></div>
      <div className="space-y-3 sm:space-y-4">
        <div>
          <p dir="rtl" lang="ar" className="font-arabic text-[1.7rem] leading-[1.6] text-emerald-900 sm:text-3xl sm:leading-[1.7]">{step.ar}</p>
          <Sound>{step.tr}</Sound>
          <h3 className="font-marcellus text-3xl leading-tight text-emerald-950">{step.en}</h3>
          <p className="mx-auto mt-1 max-w-xl leading-relaxed text-slate-800 sm:text-lg">{step.how}</p>
        </div>
        {step.audio && <Listen line={{ ar: step.ar, tr: step.tr, audio: step.audio }} />}
      </div>
      {step.id === 'dua' && (
        <div className="space-y-2 md:col-span-2">
          {DUA_LINES.map(({ line }) => (
            <Reading key={line.ar} line={line} idle="bg-emerald-50" className="flex items-center gap-2 px-3 py-2">
              <Listen small line={line} />
              <div className="min-w-0 flex-1"><p dir="rtl" lang="ar" className="font-arabic text-2xl leading-[1.9] text-slate-900">{line.ar}</p><Sound>{line.tr}</Sound><p className="text-slate-800">{line.en}</p></div>
            </Reading>
          ))}
        </div>
      )}
      <div ref={action} className="scroll-mb-4 space-y-3 md:col-span-2">
        {washes && (
          <div role="img" aria-label={`${count} of ${times}`} className="flex justify-center gap-2">
            {Array.from({ length: times }, (_, i) => <span key={i} className={`grid h-12 w-12 place-items-center rounded-full border-[3px] text-xl font-extrabold transition sm:h-14 sm:w-14 ${i < count ? 'border-sky-700 bg-sky-500 text-white motion-safe:animate-pop' : 'border-sky-200 bg-white text-sky-800'}`}>{i + 1}</span>)}
          </div>
        )}
        {!done ? (
          <Button size="lg" className="h-14 rounded-full bg-sky-700 px-8 text-lg font-extrabold hover:bg-sky-800" onClick={() => setCount(count + 1)}>
            {washes ? <><Droplet className="mr-2 h-5 w-5 fill-current" />{step.id === 'mouth-nose' ? 'Rinse' : 'Wash'}: {['one', 'two', 'three'][count]}</> : <><Check className="mr-2 h-5 w-5" strokeWidth={3} />{ONCE[step.id]}</>}
          </Button>
        ) : (
          <div className="space-y-3 motion-safe:animate-pop">
            <p role="status" className="font-bold text-emerald-800">{washes ? 'Three is enough. We close the tap and save the water.' : 'Well done!'}</p>
            <Button size="lg" className="h-14 rounded-full bg-emerald-700 px-8 text-lg font-extrabold hover:bg-emerald-800" onClick={onNext}>{last ? <>Finish my wudu<Check className="ml-2 h-5 w-5" /></> : <>Next step<ArrowRight className="ml-2 h-5 w-5" /></>}</Button>
          </div>
        )}
      </div>
    </div>
  );
};

const Walk = ({ way, seed, onFinish, onStop }: { way: number; seed: string; onFinish: (mistakes: number) => void; onStop: () => void }) => {
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState(way === 0);
  const [mistakes, setMistakes] = useState(0);
  const top = useRef<HTMLElement>(null); // the page moves back to here for every step
  const last = at === WUDU_STEPS.length - 1;
  useEffect(() => { if (at && way < 2) top.current?.scrollIntoView({ block: 'start' }); }, [at, chosen, way]);
  const next = () => {
    if (last) return onFinish(mistakes);
    setAt(at + 1);
    setChosen(way === 0);
  };
  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><BackButton onClick={onStop}>Stop for now</BackButton><SoundSwitch /></div>
      <section ref={top} className="overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] shadow-xl">
        <header className="border-b-2 border-amber-200 bg-gradient-to-b from-cyan-100 to-sky-50 px-3 py-3 text-center sm:py-4">
          <h2 className="sr-only font-marcellus text-2xl text-emerald-950 sm:not-sr-only sm:mb-3">Make wudu with me</h2>
          <Trail at={at} />
        </header>
        <div key={`${at}-${chosen}-${way === 2 ? '' : 'step'}`} className="p-4 motion-safe:animate-in motion-safe:fade-in md:p-8">
          {chosen
            ? <DoStep step={WUDU_STEPS[at]} last={last} onNext={next} />
            : <ChooseStep at={at} all={way === 2} seed={seed} onMistake={() => setMistakes((m) => m + 1)} onRight={() => (way === 2 ? next() : setChosen(true))} />}
        </div>
      </section>
    </article>
  );
};

const WuduWalk = ({ stars, onStars, onHome }: { stars: number; onStars: (n: number) => void; onHome: () => void }) => {
  const [way, setWay] = useState(() => Math.min(stars, 2));
  const [stage, setStage] = useState<'choose' | 'walk' | 'done'>('choose');
  const [round, setRound] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const show = (next: typeof stage) => { setStage(next); window.scrollTo({ top: 0 }); };
  const start = (w: number) => { setWay(w); setRound((r) => r + 1); show('walk'); };

  if (stage === 'walk') return <Walk key={round} way={way} seed={`walk:${round}:${way}`} onStop={() => show('choose')} onFinish={(m) => { setMistakes(m); onStars(way + 1); show('done'); }} />;

  if (stage === 'done') {
    return (
      <article className="mx-auto max-w-3xl space-y-4">
        <Confetti burst={round} />
        <BackButton onClick={onHome}>The course</BackButton>
        <CoursePanel title="Your wudu is complete!" arabic="مَا شَاءَ اللَّه">
          <div className="space-y-6 p-6 text-center md:p-10">
            <Stars count={way + 1} size="h-12 w-12" />
            <p className="text-lg text-slate-800">{way < 2 ? 'You did every step in order. Next time, try it with less help for more stars.' : mistakes ? `You found all eleven steps, with ${mistakes} other ${mistakes === 1 ? 'try' : 'tries'} on the way.` : 'All eleven steps from memory, with no mistakes!'}</p>
            <div className="flex flex-wrap justify-center gap-3">
              {way < 2 && <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={() => start(way + 1)}>Next: {WAYS[way + 1].name}<ArrowRight className="ml-2 h-5 w-5" /></Button>}
              <Button size="lg" variant="outline" className="rounded-full" onClick={() => show('choose')}><RotateCcw className="mr-2 h-5 w-5" />Choose again</Button>
              <Button size="lg" variant="ghost" className="rounded-full" onClick={onHome}><ArrowLeft className="mr-2 h-5 w-5" />The course</Button>
            </div>
            <p className="flex gap-3 rounded-2xl bg-emerald-50 p-4 text-left text-emerald-950"><Droplet className="h-6 w-6 shrink-0 text-sky-600" /><span><b>Now do it for real.</b> Show someone at home how you make wudu for your next salah.</span></p>
          </div>
        </CoursePanel>
      </article>
    );
  }

  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <BackButton onClick={onHome}>The course</BackButton>
      <CoursePanel title="Make wudu with me" arabic="صِفَةُ الْوُضُوء" below={<p className="mt-1 text-white/90">All eleven steps, from the intention to the du‘a</p>}>
        <div className="space-y-6 p-5 md:p-8">
          <ol className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {WUDU_STEPS.map((s, i) => (
              <li key={s.id} className="relative aspect-[4/3] overflow-hidden rounded-xl border-2 border-amber-300"><WuduPicture id={s.art} on={false} /><span className="absolute left-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-amber-400 text-xs font-extrabold text-amber-950 shadow"><span className="sr-only">{s.en}, step </span>{i + 1}</span></li>
            ))}
            <li className="relative aspect-[4/3] overflow-hidden rounded-xl border-2 border-emerald-600"><WuduPicture id="mat" on={false} /><span className="sr-only">Now I am ready for salah</span><span className="absolute left-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-emerald-700 text-white shadow"><Check aria-hidden className="h-4 w-4" strokeWidth={3.5} /></span></li>
          </ol>
          <section aria-label="Choose how much help" className="space-y-3">
            <h3 className="font-marcellus text-2xl text-emerald-950">How much help do you want?</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              {WAYS.map(({ name, text, icon: Icon }, i) => (
                <button key={name} type="button" aria-pressed={i === way} onClick={() => setWay(i)} className={`flex items-center gap-3 rounded-2xl border-[3px] p-3 text-left transition ${i === way ? 'border-amber-500 bg-amber-100' : 'border-emerald-100 bg-white hover:border-emerald-300'}`}>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald-800 text-white"><Icon aria-hidden className="h-5 w-5" /></span>
                  <span><span className="block font-extrabold leading-tight text-slate-900">{name}</span><span className="block text-sm text-slate-700">{text}</span><Stars count={i + 1} size="h-4 w-4" /></span>
                </button>
              ))}
            </div>
          </section>
          <div className="text-center"><Button size="lg" className="h-14 rounded-full bg-amber-400 px-10 text-lg font-extrabold text-amber-950 hover:bg-amber-300" onClick={() => start(way)}>Start my wudu<ArrowRight className="ml-2 h-5 w-5" /></Button></div>
          <p className="flex gap-2 rounded-2xl bg-sky-50 px-4 py-3 text-sm text-sky-950"><Info className="h-5 w-5 shrink-0 text-sky-700" />{SCHOOLS}</p>
        </div>
      </CoursePanel>
    </article>
  );
};

export default WuduWalk;
