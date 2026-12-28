import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Ear, Eye, Flame, Forward, Heart, RotateCcw, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DUA, DUA_CHOICES, DUA_TITLE, EIGHT_GATES } from '@/content/wudu-course';
import { BackButton, CoursePanel } from './CoursePanel';
import { Confetti, Stars, shuffled } from './games';
import { Arabic } from './HiddenLine';
import { Listen } from './Listen';
import { play, stop } from './player';
import { Proof } from './PictureLesson';
import { Sound, SoundSwitch } from './Sounds';
import { LampArch } from './WuduScenes';

// Eight parts of the du‘a, eight lamps. The student says a part, and its lamp lights up. Each way gives more stars than the last.

const WAYS: { name: string; text: string; icon: LucideIcon }[] = [
  { name: 'Listen and say', text: 'Hear each part, then say it', icon: Ear },
  { name: 'What comes next?', text: 'Pick the part that follows', icon: Forward },
  { name: 'From my heart', text: 'Say it with nothing to read', icon: Heart },
];

const Lamps = ({ lit, now }: { lit: number[]; now?: number }) => (
  <ol className="grid grid-cols-4 gap-x-3 gap-y-3 rounded-3xl border-[3px] border-amber-300 bg-gradient-to-b from-[#04222f] to-[#0a4f63] p-3 sm:grid-cols-8 sm:gap-2.5 sm:p-4">
    {DUA.map((d, i) => (
      <li key={d.audio} aria-label={`Lamp ${i + 1}${lit.includes(i) ? ', lit' : ''}`} aria-current={i === now ? 'step' : undefined} className="mx-auto w-full max-w-[4.6rem]"><LampArch lit={lit.includes(i)} now={i === now}>{i + 1}</LampArch></li>
    ))}
  </ol>
);

interface WayProps { at: number; onSaid: () => void }

const ListenAndSay = ({ at, onSaid }: WayProps) => {
  const line = DUA[at];
  return (
    <div className="space-y-3 text-center">
      <Arabic>{line.ar}</Arabic>
      <Sound className="text-lg text-slate-700">{line.tr}</Sound>
      <p className="text-xl font-bold text-slate-900">{line.en}</p>
      <div className="flex flex-wrap justify-center gap-3 pt-1">
        <Listen line={line} />
        <Button size="lg" className="rounded-full bg-amber-400 font-extrabold text-amber-950 hover:bg-amber-300" onClick={onSaid}><Flame className="mr-2 h-5 w-5" />I said it</Button>
      </div>
    </div>
  );
};

const ComesNext = ({ at, seed, onSaid, onMistake }: WayProps & { seed: string; onMistake: () => void }) => {
  const [out, setOut] = useState<number[]>([]);
  const options = useMemo(() => shuffled([at, ...DUA_CHOICES[at]], `${seed}:${at}`), [at, seed]);
  return (
    <div className="space-y-4 text-center">
      {at > 0
        ? <div className="rounded-3xl bg-emerald-50 px-4 py-2"><Arabic>{DUA[at - 1].ar}</Arabic></div>
        : <p className="text-lg font-semibold text-slate-800">The du‘a after wudu begins with…</p>}
      <p className="font-marcellus text-2xl text-emerald-950">{at ? 'What comes next?' : 'Which one?'}</p>
      <div className="grid gap-2.5">
        {options.map((i) => (
          <button
            key={i}
            type="button"
            dir="rtl"
            lang="ar"
            disabled={out.includes(i)}
            onClick={() => (i === at ? onSaid() : (setOut([...out, i]), onMistake()))}
            className={`rounded-2xl border-[3px] px-4 py-1 font-arabic text-[1.7rem] leading-[1.9] shadow-sm transition ${out.includes(i) ? 'border-slate-200 bg-slate-100 text-slate-500' : 'border-amber-300 bg-white text-slate-900 hover:-translate-y-0.5 hover:shadow-md'}`}
          >
            {DUA[i].ar}
          </button>
        ))}
      </div>
      <p role="status" className="min-h-[1.5rem] font-semibold text-slate-700">{out.length > 0 && 'Not that one. Say it from the beginning, and listen for what follows.'}</p>
    </div>
  );
};

const FromMyHeart = ({ at, onSaid, onAgain }: WayProps & { onAgain: () => void }) => {
  const [shown, setShown] = useState(false);
  const line = DUA[at];
  return (
    <div className="space-y-4 text-center">
      <p className="font-marcellus text-2xl text-emerald-950">Say part {at + 1} from your heart</p>
      <p className="mx-auto w-fit rounded-2xl bg-emerald-50 px-5 py-3 text-xl font-bold text-emerald-950">{line.en}</p>
      {shown ? (
        <>
          <div className="motion-safe:animate-in motion-safe:fade-in"><Arabic>{line.ar}</Arabic><Sound>{line.tr}</Sound></div>
          <p className="font-semibold text-slate-800">Did you say it like this?</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" variant="outline" className="rounded-full" onClick={onAgain}><RotateCcw className="mr-2 h-5 w-5" />Not yet</Button>
            <Button size="lg" className="rounded-full bg-amber-400 font-extrabold text-amber-950 hover:bg-amber-300" onClick={onSaid}><Check className="mr-2 h-5 w-5" strokeWidth={3} />Yes, I knew it</Button>
          </div>
        </>
      ) : <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={() => setShown(true)}><Eye className="mr-2 h-5 w-5" />I said it. Show me</Button>}
    </div>
  );
};

const EightLamps = ({ stars, onStars, onHeart, onHome }: { stars: number; onStars: (n: number) => void; onHeart: () => void; onHome: () => void }) => {
  const [way, setWay] = useState(() => Math.min(stars, 2));
  const [round, setRound] = useState(0);
  const [queue, setQueue] = useState<number[]>(() => DUA.map((_, i) => i)); // the parts still to say
  const [mistakes, setMistakes] = useState(0);
  const [turn, setTurn] = useState(0);
  const lamps = useRef<HTMLDivElement>(null);
  const at = queue[0];
  const lit = DUA.map((_, i) => i).filter((i) => !queue.includes(i));
  const done = !queue.length;
  useEffect(() => () => stop(), []);
  // The lamps move to the top of the screen for a new round, and again when all are lit.
  useEffect(() => { if (round || done) lamps.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, [round, done]);

  const start = (w: number) => {
    stop();
    setWay(w);
    setRound((r) => r + 1);
    setQueue(DUA.map((_, i) => i));
    setMistakes(0);
  };
  const said = () => {
    const rest = queue.slice(1);
    setTurn((t) => t + 1);
    setQueue(rest);
    if (rest.length) {
      if (way === 0) play([DUA[rest[0]]]); // the next part is read straight away
      else if (way === 1) play([DUA[at]]); // the right answer is heard
      return;
    }
    stop();
    onStars(way + 1);
    if (way === 2) onHeart();
  };

  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><BackButton onClick={onHome}>The course</BackButton><SoundSwitch /></div>
      <CoursePanel title="Light the eight lamps" arabic={DUA_TITLE} below={<p className="mt-1 text-white/90">Say each part of the du‘a, and its lamp lights up.</p>}>
        <div className="space-y-5 p-4 md:p-8">
          <div role="group" aria-label="Choose a way" className="grid grid-cols-3 gap-2 sm:gap-3">
            {WAYS.map(({ name, text, icon: Icon }, i) => (
              <button key={name} type="button" aria-pressed={i === way} onClick={() => start(i)} className={`flex flex-col items-center rounded-2xl border-[3px] px-1.5 py-2.5 text-center transition ${i === way ? 'border-amber-500 bg-amber-100' : 'border-emerald-100 bg-white hover:border-emerald-300'}`}>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-800 text-white"><Icon aria-hidden className="h-5 w-5" /></span>
                <span className="mt-1 text-sm font-extrabold leading-tight text-slate-900 sm:text-base">{name}</span>
                <span className="hidden text-sm leading-snug text-slate-700 sm:block">{text}</span>
                <span className="mt-auto pt-1"><Stars count={i + 1} size="h-4 w-4" /></span>
              </button>
            ))}
          </div>

          <div ref={lamps}><Lamps lit={lit} now={at} /></div>

          {done ? (
            <div className="space-y-5 text-center motion-safe:animate-in motion-safe:fade-in">
              <Confetti burst={round + 1} />
              <Stars count={way + 1} size="h-12 w-12" />
              <h3 className="font-marcellus text-3xl text-emerald-950">Masha’Allah! All eight lamps are lit.</h3>
              {way === 1 && mistakes > 0 && <p className="text-slate-700">You tried {mistakes} other {mistakes === 1 ? 'part' : 'parts'} on the way. Say the whole du‘a once more.</p>}
              <Proof line={EIGHT_GATES} />
              <p className="rounded-2xl bg-sky-50 px-4 py-3 text-sm text-sky-950">Our lamps are only a picture to help us remember. Jannah is far more beautiful than anything we can draw.</p>
              <div className="flex flex-wrap justify-center gap-3">
                {way < 2 && <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={() => start(way + 1)}>Next: {WAYS[way + 1].name}<ArrowRight className="ml-2 h-5 w-5" /></Button>}
                <Button size="lg" variant="outline" className="rounded-full" onClick={() => start(way)}><RotateCcw className="mr-2 h-5 w-5" />Light them again</Button>
              </div>
            </div>
          ) : (
            <div key={`${round}-${turn}`} className="motion-safe:animate-in motion-safe:fade-in">
              {way === 0 && <ListenAndSay at={at} onSaid={said} />}
              {way === 1 && <ComesNext at={at} seed={`lamps:${round}`} onSaid={said} onMistake={() => setMistakes((m) => m + 1)} />}
              {way === 2 && <FromMyHeart at={at} onSaid={said} onAgain={() => { play([DUA[at]]); setTurn((t) => t + 1); setQueue([...queue.slice(1), at]); }} />}
            </div>
          )}
        </div>
      </CoursePanel>
    </article>
  );
};

export default EightLamps;
