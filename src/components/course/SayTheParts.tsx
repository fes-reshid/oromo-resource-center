import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Check, Ear, Eye, Forward, Heart, RotateCcw, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { MatnLine } from '@/content/course-topics';
import { BackButton, CoursePanel } from './CoursePanel';
import { Confetti, Stars, shuffled } from './games';
import { Arabic } from './HiddenLine';
import { Listen } from './Listen';
import { play, stop } from './player';
import { Sound, SoundSwitch } from './Sounds';

// A text in parts, each with something to win: a lamp, or a shield. The student says a part and wins it. Each way gives
// more stars than the last.

export interface PartsToSay {
  title: string;
  arabic: string;
  below: string;
  lines: MatnLine[];
  names?: string[]; // each part in a few English words, for the second way
  choices: [number, number][]; // the two wrong choices for each part
  ways: [name: string, text: string][];
  prizes: (won: number[], now?: number) => ReactNode;
  saidIcon: LucideIcon;
  ask: (at: number) => ReactNode; // the question of the second way
  hint: string; // after a wrong choice
  part: (n: number) => string; // the name of a part in a sentence
  done: string;
  missed: (n: number) => string; // after a round with n wrong choices
  end: ReactNode;
  again: string;
}

const ICONS: LucideIcon[] = [Ear, Forward, Heart];

interface WayProps { say: PartsToSay; at: number; onSaid: () => void }

const ListenAndSay = ({ say, at, onSaid }: WayProps) => {
  const line = say.lines[at];
  const Icon = say.saidIcon;
  return (
    <div className="space-y-3 text-center">
      <Arabic>{line.ar}</Arabic>
      <Sound className="text-lg text-slate-700">{line.tr}</Sound>
      <p className="text-xl font-bold text-slate-900">{line.en}</p>
      <div className="flex flex-wrap justify-center gap-3 pt-1">
        <Listen line={line} />
        <Button size="lg" className="rounded-full bg-amber-400 font-extrabold text-amber-950 hover:bg-amber-300" onClick={onSaid}><Icon className="mr-2 h-5 w-5" />I said it</Button>
      </div>
    </div>
  );
};

const ComesNext = ({ say, at, seed, onSaid, onMistake }: WayProps & { seed: string; onMistake: () => void }) => {
  const [out, setOut] = useState<number[]>([]);
  const options = useMemo(() => shuffled([at, ...say.choices[at]], `${seed}:${at}`), [say, at, seed]);
  return (
    <div className="space-y-4 text-center">
      {say.ask(at)}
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
            {say.lines[i].ar}
            {say.names && <span dir="ltr" lang="en" className="block font-sans text-base font-semibold leading-snug text-slate-700">{say.names[i]}</span>}
          </button>
        ))}
      </div>
      <p role="status" className="min-h-[1.5rem] font-semibold text-slate-700">{out.length > 0 && say.hint}</p>
    </div>
  );
};

const FromMyHeart = ({ say, at, onSaid, onAgain }: WayProps & { onAgain: () => void }) => {
  const [shown, setShown] = useState(false);
  const line = say.lines[at];
  return (
    <div className="space-y-4 text-center">
      <p className="font-marcellus text-2xl text-emerald-950">Say {say.part(at + 1)} from your heart</p>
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

const SayTheParts = ({ say, stars, onStars, onHeart, onHome }: { say: PartsToSay; stars: number; onStars: (n: number) => void; onHeart: () => void; onHome: () => void }) => {
  const { lines, ways } = say;
  const all = lines.map((_, i) => i);
  const [way, setWay] = useState(() => Math.min(stars, 2));
  const [round, setRound] = useState(0);
  const [queue, setQueue] = useState(all); // the parts still to say
  const [mistakes, setMistakes] = useState(0);
  const [turn, setTurn] = useState(0);
  const prizes = useRef<HTMLDivElement>(null);
  const at = queue[0];
  const won = all.filter((i) => !queue.includes(i));
  const done = !queue.length;
  useEffect(() => () => stop(), []);
  // The prizes move to the top of the screen for a new round, and again when all are won.
  useEffect(() => { if (round || done) prizes.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, [round, done]);

  const start = (w: number) => {
    stop();
    setWay(w);
    setRound((r) => r + 1);
    setQueue(all);
    setMistakes(0);
  };
  const said = () => {
    const rest = queue.slice(1);
    setTurn((t) => t + 1);
    setQueue(rest);
    if (rest.length) {
      const next = lines[way === 0 ? rest[0] : at]; // the next part is read straight away, or the right answer is heard
      if (way < 2 && next.audio) play([next]);
      return;
    }
    stop();
    onStars(way + 1);
    if (way === 2) onHeart();
  };

  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><BackButton onClick={onHome}>The course</BackButton><SoundSwitch /></div>
      <CoursePanel title={say.title} arabic={say.arabic} below={<p className="mt-1 text-white/90">{say.below}</p>}>
        <div className="space-y-5 p-4 md:p-8">
          <div role="group" aria-label="Choose a way" className="grid grid-cols-3 gap-2 sm:gap-3">
            {ways.map(([name, text], i) => {
              const Icon = ICONS[i];
              return (
              <button key={name} type="button" aria-pressed={i === way} onClick={() => start(i)} className={`flex flex-col items-center rounded-2xl border-[3px] px-1.5 py-2.5 text-center transition ${i === way ? 'border-amber-500 bg-amber-100' : 'border-emerald-100 bg-white hover:border-emerald-300'}`}>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-800 text-white"><Icon aria-hidden className="h-5 w-5" /></span>
                <span className="mt-1 text-sm font-extrabold leading-tight text-slate-900 sm:text-base">{name}</span>
                <span className="hidden text-sm leading-snug text-slate-700 sm:block">{text}</span>
                <span className="mt-auto pt-1"><Stars count={i + 1} size="h-4 w-4" /></span>
              </button>
              );
            })}
          </div>

          <div ref={prizes}>{say.prizes(won, at)}</div>

          {done ? (
            <div className="space-y-5 text-center motion-safe:animate-in motion-safe:fade-in">
              <Confetti burst={round + 1} />
              <Stars count={way + 1} size="h-12 w-12" />
              <h3 className="font-marcellus text-3xl text-emerald-950">{say.done}</h3>
              {way === 1 && mistakes > 0 && <p className="text-slate-700">{say.missed(mistakes)}</p>}
              {say.end}
              <div className="flex flex-wrap justify-center gap-3">
                {way < 2 && <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={() => start(way + 1)}>Next: {ways[way + 1][0]}<ArrowRight className="ml-2 h-5 w-5" /></Button>}
                <Button size="lg" variant="outline" className="rounded-full" onClick={() => start(way)}><RotateCcw className="mr-2 h-5 w-5" />{say.again}</Button>
              </div>
            </div>
          ) : (
            <div key={`${round}-${turn}`} className="motion-safe:animate-in motion-safe:fade-in">
              {way === 0 && <ListenAndSay say={say} at={at} onSaid={said} />}
              {way === 1 && <ComesNext say={say} at={at} seed={`${say.title}:${round}`} onSaid={said} onMistake={() => setMistakes((m) => m + 1)} />}
              {way === 2 && <FromMyHeart say={say} at={at} onSaid={said} onAgain={() => { play([lines[at]]); setTurn((t) => t + 1); setQueue([...queue.slice(1), at]); }} />}
            </div>
          )}
        </div>
      </CoursePanel>
    </article>
  );
};

export default SayTheParts;
