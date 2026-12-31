import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Check, Droplet, Medal, RotateCcw, Sparkles, Star, Timer, X, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { COURSE, type Game, type QuizQuestion } from '@/content/course-january-2027';
import { scoreStars } from './useCourseProgress';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Shuffle that gives the same order for the same seed text. */
export function shuffled<T>(items: T[], seedText: string): T[] {
  const out = [...items];
  const rand = rng(hash(seedText));
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const ARABIC = /[\u0600-\u06FF]/;
export const isArabic = (text: string) => ARABIC.test(text);

export const mistakeStars = (mistakes: number) => (mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);

const CHEERS = ['Masha’Allah!', 'Great job!', 'Well done!', 'Brilliant!', 'Super!', 'Excellent!'];
const cheer = (n: number) => CHEERS[n % CHEERS.length];

/** A wrong tap. Arabic is only dimmed: no red and no shaking on words of the Qur’an or a du‘a. */
export const wrongTile = (arabic: boolean) => (arabic ? 'bg-slate-500 ring-4 ring-amber-300' : 'bg-rose-500 motion-safe:animate-shake');

export const TILE_COLOURS = [
  'bg-emerald-700 hover:bg-emerald-800',
  'bg-amber-700 hover:bg-amber-800',
  'bg-sky-800 hover:bg-sky-900',
  'bg-violet-800 hover:bg-violet-900',
];

// ---------------------------------------------------------------------------
// Confetti and stars
// ---------------------------------------------------------------------------

const CONFETTI_COLOURS = ['bg-amber-400', 'bg-emerald-400', 'bg-sky-400', 'bg-rose-400', 'bg-violet-400'];

/** A short burst of falling shapes. Hidden for people who prefer less motion. */
export function Confetti({ burst }: { burst: number }) {
  const pieces = useMemo(() => {
    const rand = rng(burst + 7);
    return Array.from({ length: 28 }, (_, i) => ({
      left: `${Math.round(rand() * 100)}%`,
      delay: `${(rand() * 0.4).toFixed(2)}s`,
      size: 6 + Math.round(rand() * 8),
      colour: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length],
      round: rand() > 0.5,
    }));
  }, [burst]);
  if (!burst) return null;
  return (
    <div key={burst} aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className={`absolute top-0 ${p.colour} ${p.round ? 'rounded-full' : 'rounded-sm'} animate-confetti-fall`}
          style={{ left: p.left, width: p.size, height: p.size, animationDelay: p.delay }}
        />
      ))}
    </div>
  );
}

export function Stars({ count, size = 'h-6 w-6' }: { count: number; size?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${count} out of 3 stars`}>
      {[0, 1, 2].map((i) => (
        <Star key={i} className={`${size} ${i < count ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
      ))}
    </span>
  );
}

export function ResultScreen({
  stars,
  title,
  detail,
  onAgain,
  onBack,
  backLabel,
}: {
  stars: number;
  title: string;
  detail: string;
  onAgain: () => void;
  onBack: () => void;
  backLabel: string;
}) {
  return (
    <div className="text-center py-8 space-y-4 motion-safe:animate-pop">
      <Stars count={stars} size="h-12 w-12" />
      <h3 className="text-3xl font-extrabold">{title}</h3>
      <p className="text-lg text-muted-foreground">{detail}</p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Button size="lg" variant="outline" className="rounded-full" onClick={onAgain}>
          <RotateCcw className="h-4 w-4 mr-2" /> Play again
        </Button>
        <Button size="lg" className="rounded-full" onClick={onBack}>
          {backLabel} <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Lesson quiz: one question at a time
// ---------------------------------------------------------------------------

export function QuizRun({
  lessonId,
  questions,
  onCorrect,
  onFinish,
  onBack,
  backLabel = 'Back to the lesson',
  onAgain,
}: {
  lessonId: string;
  questions: QuizQuestion[];
  onCorrect: (index: number) => void;
  onFinish: (stars: number) => void;
  onBack: () => void;
  backLabel?: string;
  onAgain?: () => void;
}) {
  const [round, setRound] = useState(0);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [burst, setBurst] = useState(0);

  const q = questions[index];
  const order = useMemo(
    () => shuffled(q.options.map((_, i) => i), `${lessonId}:${index}:${round}`),
    [lessonId, index, round, q.options],
  );

  const choose = (optionIndex: number) => {
    if (picked !== null) return;
    setPicked(optionIndex);
    if (optionIndex === q.answer) {
      setScore((s) => s + 1);
      onCorrect(index);
      setBurst((b) => b + 1);
    }
  };

  const next = () => {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setPicked(null);
      return;
    }
    const total = questions.length;
    const stars = score === total ? 3 : score >= total - 1 ? 2 : score >= Math.ceil(total / 2) ? 1 : 0;
    onFinish(stars);
    setFinished(true);
  };

  const restart = () => {
    onAgain?.();
    setRound((r) => r + 1);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const total = questions.length;
    const stars = score === total ? 3 : score >= total - 1 ? 2 : score >= Math.ceil(total / 2) ? 1 : 0;
    return (
      <ResultScreen
        stars={stars}
        title={stars === 3 ? 'Perfect score!' : stars > 0 ? cheer(score) : 'Good try!'}
        detail={`You got ${score} out of ${total} right.${stars < 3 ? ' Play again to win more stars.' : ''}`}
        onAgain={restart}
        onBack={onBack}
        backLabel={backLabel}
      />
    );
  }

  const correct = picked !== null && picked === q.answer;
  return (
    <div className="space-y-5">
      <Confetti burst={burst} />
      <div className="flex items-center justify-between text-sm font-semibold text-muted-foreground">
        <span>
          Question {index + 1} of {questions.length}
        </span>
        <span className="inline-flex items-center gap-1 text-amber-800">
          <Zap className="h-4 w-4" /> {score} right
        </span>
      </div>
      <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-emerald-400 to-sky-500 transition-all" style={{ width: `${(index / questions.length) * 100}%` }} />
      </div>
      <h3 key={index} className="text-2xl md:text-3xl font-extrabold leading-snug motion-safe:animate-pop">{q.question}</h3>
      <div className="grid gap-3 sm:grid-cols-1">
        {order.map((optionIndex, pos) => {
          const isAnswer = optionIndex === q.answer;
          const isPicked = optionIndex === picked;
          let cls = `${TILE_COLOURS[pos % TILE_COLOURS.length]} text-white`;
          if (picked !== null) {
            if (isAnswer) cls = 'bg-emerald-500 text-white ring-4 ring-emerald-200';
            else if (isPicked) cls = 'bg-rose-500 text-white motion-safe:animate-shake';
            else cls = 'bg-slate-200 text-slate-500';
          }
          return (
            <button
              key={optionIndex}
              type="button"
              disabled={picked !== null}
              onClick={() => choose(optionIndex)}
              className={`w-full text-left rounded-2xl px-5 py-4 text-lg font-bold shadow-md transition-transform active:scale-95 ${cls}`}
            >
              <span className="inline-flex items-center gap-3">
                {picked !== null && isAnswer && <Check className="h-6 w-6 shrink-0" />}
                {picked !== null && isPicked && !isAnswer && <X className="h-6 w-6 shrink-0" />}
                {q.options[optionIndex]}
              </span>
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className={`rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 motion-safe:animate-pop ${correct ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
          <p className="text-lg font-bold">
            {correct ? `${cheer(score)} +10 XP` : `Not quite. The answer is: ${q.options[q.answer]}`}
          </p>
          <Button size="lg" className="rounded-full" onClick={next}>
            {index + 1 < questions.length ? 'Next question' : 'See my stars'} <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Order game: tap the steps in the right order
// ---------------------------------------------------------------------------

function OrderGame({ game, round, onEnd }: { game: Extract<Game, { kind: 'order' }>; round: number; onEnd: (stars: number, mistakes: number) => void }) {
  const tiles = useMemo(() => shuffled(game.items, `${game.id}:${round}`), [game, round]);
  const [placed, setPlaced] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);

  const tap = (item: string) => {
    if (placed.includes(item)) return;
    if (item === game.items[placed.length]) {
      const next = [...placed, item];
      setPlaced(next);
      setWrong(null);
      if (next.length === game.items.length) {
        setBurst((b) => b + 1);
        onEnd(mistakeStars(mistakes), mistakes);
      }
    } else {
      setMistakes((m) => m + 1);
      setWrong(item);
    }
  };

  const photoOf = (item: string) => game.photos?.[game.items.indexOf(item)];
  const mark = <p role="status" className="min-h-[1.5rem] text-rose-700 font-semibold">{wrong && 'Not that one yet. Think about what comes next.'}</p>;
  if (game.photos) {
    return (
      <div className="space-y-5">
        <Confetti burst={burst} />
        <ol className="flex justify-center gap-1.5 sm:gap-3">
          {game.items.map((_, i) => (
            <li key={i} className={`relative aspect-[5/7] max-w-[6.5rem] flex-1 rounded-xl border-[3px] ${placed[i] ? 'border-amber-400' : 'border-dashed border-slate-300 bg-slate-50'}`}>
              {placed[i] && <img src={photoOf(placed[i])} alt={placed[i]} className="h-full w-full rounded-lg object-cover motion-safe:animate-pop" />}
              <span className={`absolute -top-3 left-1/2 grid h-7 w-7 -translate-x-1/2 place-items-center rounded-full text-sm font-extrabold ${placed[i] ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-700'}`}>{i + 1}</span>
            </li>
          ))}
        </ol>
        <p className="text-center font-bold text-emerald-900">{placed.length < game.items.length ? `Which one is number ${placed.length + 1}?` : 'All in order!'}</p>
        <div className="mx-auto flex max-w-xl flex-wrap justify-center gap-3">
          {tiles.map((item) => placed.includes(item) ? null : (
            <button key={item} type="button" onClick={() => tap(item)} className={`flex w-[calc(33.3%-.5rem)] flex-col overflow-hidden rounded-2xl border-[3px] bg-white shadow-md transition active:scale-95 ${wrong === item ? 'border-rose-500 motion-safe:animate-shake' : 'border-amber-300 hover:border-emerald-600'}`}>
              <img src={photoOf(item)} alt="" className="aspect-[5/6] w-full object-cover" />
              <span className="grid w-full flex-1 place-items-center px-1.5 py-2 text-sm font-extrabold leading-tight text-emerald-950 sm:text-base">{item}</span>
            </button>
          ))}
        </div>
        <div className="text-center">{mark}</div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Confetti burst={burst} />
      <ol className="space-y-2">
        {game.items.map((_, i) => (
          <li
            key={i}
            className={`flex items-center gap-3 rounded-2xl border-2 border-dashed px-4 py-3 min-h-[3.25rem] ${placed[i] ? 'border-emerald-400 bg-emerald-50' : 'border-slate-300'}`}
          >
            <span className={`h-8 w-8 shrink-0 rounded-full grid place-items-center font-extrabold ${placed[i] ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}>{i + 1}</span>
            {placed[i] && <span className="font-bold text-lg motion-safe:animate-pop">{placed[i]}</span>}
          </li>
        ))}
      </ol>
      <p className="font-semibold text-muted-foreground">Tap step {Math.min(placed.length + 1, game.items.length)}:</p>
      <div className="flex flex-wrap gap-3">
        {tiles.map((item, i) =>
          placed.includes(item) ? null : (
            <button
              key={item}
              type="button"
              onClick={() => tap(item)}
              className={`rounded-2xl px-4 py-3 text-lg font-bold text-white shadow-md active:scale-95 ${wrong === item ? 'bg-rose-500 motion-safe:animate-shake' : TILE_COLOURS[i % TILE_COLOURS.length]}`}
            >
              {item}
            </button>
          ),
        )}
      </div>
      {mark}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Match game: tap a word, then its meaning
// ---------------------------------------------------------------------------

function MatchGame({ game, round, onEnd }: { game: Extract<Game, { kind: 'match' }>; round: number; onEnd: (stars: number, mistakes: number) => void }) {
  const lefts = useMemo(() => shuffled(game.pairs.map((p) => p.left), `${game.id}:L:${round}`), [game, round]);
  const rights = useMemo(() => shuffled(game.pairs.map((p) => p.right), `${game.id}:R:${round}`), [game, round]);
  const [selected, setSelected] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);

  const rightFor = (left: string) => game.pairs.find((p) => p.left === left)?.right;

  const tapRight = (right: string) => {
    if (!selected) return;
    if (rightFor(selected) === right) {
      const next = [...matched, selected];
      setMatched(next);
      setSelected(null);
      setWrong(null);
      if (next.length === game.pairs.length) {
        setBurst((b) => b + 1);
        onEnd(mistakeStars(mistakes), mistakes);
      }
    } else {
      setMistakes((m) => m + 1);
      setWrong(right);
    }
  };

  const matchedRights = matched.map(rightFor);

  return (
    <div className="grid grid-cols-2 gap-3 md:gap-6">
      <Confetti burst={burst} />
      <div className="space-y-3">
        {lefts.map((left) => {
          const done = matched.includes(left);
          return (
            <button
              key={left}
              type="button"
              disabled={done}
              onClick={() => {
                setSelected(left);
                setWrong(null);
              }}
              dir={isArabic(left) ? 'rtl' : undefined}
              lang={isArabic(left) ? 'ar' : undefined}
              className={`w-full rounded-2xl px-3 shadow-md transition active:scale-95 ${isArabic(left) ? 'font-arabic text-xl md:text-2xl leading-[1.9] md:leading-[1.9] py-2' : 'text-base md:text-lg font-extrabold py-4'} ${
                done ? 'bg-emerald-600 text-white' : selected === left ? 'bg-emerald-800 text-white ring-4 ring-amber-300' : 'bg-white border-2 border-emerald-300 text-emerald-900'
              }`}
            >
              {done && <Check className="inline h-5 w-5 mr-1" />}
              {left}
            </button>
          );
        })}
      </div>
      <div className="space-y-3">
        {rights.map((right) => {
          const done = matchedRights.includes(right);
          return (
            <button
              key={right}
              type="button"
              disabled={done || !selected}
              onClick={() => tapRight(right)}
              className={`w-full rounded-2xl px-3 py-4 text-sm md:text-base font-bold shadow-md text-left transition active:scale-95 ${
                done ? 'bg-emerald-100 text-emerald-800' : wrong === right ? 'bg-rose-500 text-white motion-safe:animate-shake' : 'bg-amber-50 border-2 border-amber-300 text-amber-950'
              }`}
            >
              {right}
            </button>
          );
        })}
      </div>
      <p className="col-span-2 text-center font-semibold text-muted-foreground">
        {selected ? (isArabic(selected) ? 'Now tap what it goes with.' : `Now tap what “${selected}” goes with.`) : 'Tap one on the left first.'}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sort game: put each card in the right basket
// ---------------------------------------------------------------------------

function SortGame({ game, round, onEnd }: { game: Extract<Game, { kind: 'sort' }>; round: number; onEnd: (stars: number, mistakes: number) => void }) {
  const cards = useMemo(() => shuffled(game.items, `${game.id}:${round}`), [game, round]);
  const [index, setIndex] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<'right' | 'wrong' | null>(null);
  const [piles, setPiles] = useState<[string[], string[]]>([[], []]);
  const [burst, setBurst] = useState(0);

  const card = cards[index];

  const drop = (bucket: 0 | 1) => {
    if (!card || feedback === 'wrong') return;
    if (bucket === card.bucket) {
      const nextPiles: [string[], string[]] = [[...piles[0]], [...piles[1]]];
      nextPiles[bucket].push(card.text);
      setPiles(nextPiles);
      setFeedback('right');
      if (index + 1 === cards.length) {
        setBurst((b) => b + 1);
        onEnd(mistakeStars(mistakes), mistakes);
      } else {
        setIndex(index + 1);
      }
    } else {
      setMistakes((m) => m + 1);
      setFeedback('wrong');
      window.setTimeout(() => setFeedback(null), 900);
    }
  };

  return (
    <div className="space-y-5">
      <Confetti burst={burst} />
      <p className="font-semibold text-muted-foreground">
        Card {Math.min(index + 1, cards.length)} of {cards.length}
      </p>
      {card && (
        <div
          key={card.text}
          className={`mx-auto max-w-md rounded-3xl px-6 py-8 text-center text-2xl font-extrabold shadow-lg motion-safe:animate-pop ${
            feedback === 'wrong' ? 'bg-rose-100 text-rose-800 motion-safe:animate-shake' : 'bg-white border-2 border-sky-300 text-sky-900'
          }`}
        >
          {card.text}
        </div>
      )}
      {feedback === 'wrong' && card && <p className="text-center text-rose-700 font-semibold">That goes in “{game.buckets[card.bucket]}”.</p>}
      <div className="grid grid-cols-2 gap-3 md:gap-6">
        {game.buckets.map((name, b) => (
          <button
            key={name}
            type="button"
            onClick={() => drop(b as 0 | 1)}
            className={`rounded-3xl p-4 min-h-[9rem] text-left text-white shadow-lg active:scale-95 ${b === 0 ? 'bg-gradient-to-br from-emerald-500 to-teal-600' : 'bg-gradient-to-br from-violet-500 to-indigo-600'}`}
          >
            <span className="block text-xl font-extrabold mb-2">{name}</span>
            <span className="flex flex-wrap gap-1">
              {piles[b].map((t) => (
                <span key={t} className="rounded-full bg-white/25 px-2 py-0.5 text-xs font-semibold">
                  {t}
                </span>
              ))}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Speed round: true or false against the clock
// ---------------------------------------------------------------------------

function SpeedRound({ game, round, onEnd }: { game: Extract<Game, { kind: 'speed' }>; round: number; onEnd: (score: number) => void }) {
  const deck = useMemo(() => shuffled(game.statements, `${game.id}:${round}:${Date.now()}`), [game, round]);
  const [started, setStarted] = useState(false);
  const [left, setLeft] = useState(game.seconds);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [flash, setFlash] = useState<'right' | 'wrong' | null>(null);
  const ended = useRef(false);
  const scoreRef = useRef(0);

  const finish = () => {
    if (ended.current) return;
    ended.current = true;
    onEnd(scoreRef.current);
  };

  useEffect(() => {
    if (!started) return;
    const t = window.setInterval(() => setLeft((s) => s - 1), 1000);
    return () => window.clearInterval(t);
  }, [started]);

  useEffect(() => {
    if (started && left <= 0) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, started]);

  const answer = (value: boolean) => {
    if (ended.current) return;
    const s = deck[index];
    if (s.isTrue === value) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
      setFlash('right');
    } else {
      setFlash('wrong');
    }
    window.setTimeout(() => setFlash(null), 350);
    if (index + 1 >= deck.length) finish();
    else setIndex(index + 1);
  };

  if (!started) {
    return (
      <div className="text-center space-y-4 py-6">
        <Timer className="h-14 w-14 mx-auto text-rose-500" />
        <p className="text-lg">You have {game.seconds} seconds. Tap True or False as fast as you can.</p>
        <Button size="lg" className="rounded-full text-lg px-8 bg-rose-500 hover:bg-rose-600" onClick={() => setStarted(true)}>
          Start!
        </Button>
      </div>
    );
  }

  const s = deck[index];
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between font-extrabold text-xl">
        <span className={`inline-flex items-center gap-2 ${left <= 10 ? 'text-rose-600' : ''}`}>
          <Timer className="h-6 w-6" /> {Math.max(left, 0)}s
        </span>
        <span className="inline-flex items-center gap-2 text-amber-600">
          <Zap className="h-6 w-6" /> {score}
        </span>
      </div>
      <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-rose-400 to-amber-400 transition-all" style={{ width: `${(Math.max(left, 0) / game.seconds) * 100}%` }} />
      </div>
      <div
        key={index}
        className={`rounded-3xl px-6 py-10 text-center text-2xl md:text-3xl font-extrabold shadow-lg motion-safe:animate-pop ${
          flash === 'right' ? 'bg-emerald-100' : flash === 'wrong' ? 'bg-rose-100' : 'bg-white border-2 border-slate-200'
        }`}
      >
        {s?.text}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <button type="button" onClick={() => answer(true)} className="rounded-3xl py-6 text-2xl font-extrabold text-white bg-emerald-500 hover:bg-emerald-600 shadow-lg active:scale-95">
          <Check className="inline h-7 w-7 mr-1" /> True
        </button>
        <button type="button" onClick={() => answer(false)} className="rounded-3xl py-6 text-2xl font-extrabold text-white bg-rose-500 hover:bg-rose-600 shadow-lg active:scale-95">
          <X className="inline h-7 w-7 mr-1" /> False
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Memory flip: find the matching pairs
// ---------------------------------------------------------------------------

function MemoryGame({ game, round, onEnd }: { game: Extract<Game, { kind: 'memory' }>; round: number; onEnd: (stars: number, mistakes: number) => void }) {
  const cards = useMemo(() => {
    const seed = `${game.id}:${round}:${Date.now()}`;
    const pairs = shuffled(game.pairs, seed).slice(0, game.show);
    const deck = pairs.flatMap((p, i) => [
      { key: `${i}a`, pair: i, text: p.left, arabic: true },
      { key: `${i}b`, pair: i, text: p.right, arabic: false },
    ]);
    return shuffled(deck, `${seed}:deck`);
  }, [game, round]);
  const [open, setOpen] = useState<string[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);
  const [burst, setBurst] = useState(0);
  const busy = open.length === 2;

  const flip = (key: string) => {
    if (busy || open.includes(key)) return;
    const card = cards.find((c) => c.key === key)!;
    if (found.includes(card.pair)) return;
    const next = [...open, key];
    setOpen(next);
    if (next.length < 2) return;
    const [a, b] = next.map((k) => cards.find((c) => c.key === k)!);
    if (a.pair === b.pair) {
      const nowFound = [...found, a.pair];
      window.setTimeout(() => {
        setFound(nowFound);
        setOpen([]);
        if (nowFound.length === game.show) {
          setBurst((x) => x + 1);
          const stars = misses <= 3 ? 3 : misses <= 7 ? 2 : 1;
          onEnd(stars, misses);
        }
      }, 450);
    } else {
      setMisses((m) => m + 1);
      window.setTimeout(() => setOpen([]), 1100);
    }
  };

  return (
    <div className="space-y-4">
      <Confetti burst={burst} />
      <div className="flex justify-between text-sm font-semibold text-muted-foreground">
        <span>Pairs found: {found.length} of {game.show}</span>
        <span>Misses: {misses}</span>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {cards.map((c) => {
          const isFound = found.includes(c.pair);
          const isOpen = isFound || open.includes(c.key);
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => flip(c.key)}
              aria-label={isOpen ? c.text : 'Hidden card'}
              className={`aspect-[4/5] rounded-2xl p-2 text-sm md:text-base font-bold shadow-md grid place-items-center text-center transition active:scale-95 ${
                isFound ? 'bg-emerald-100 text-emerald-800 ring-2 ring-emerald-300' : isOpen ? (c.arabic ? 'bg-emerald-700 text-white' : 'bg-amber-100 text-amber-900') : 'bg-gradient-to-br from-emerald-950 to-emerald-700 text-amber-200'
              }`}
            >
              {isOpen ? <span className="motion-safe:animate-pop">{c.text}</span> : <Sparkles className="h-8 w-8 opacity-80" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Fill the gap: pick the missing word
// ---------------------------------------------------------------------------

function BlanksGame({ game, round, onEnd }: { game: Extract<Game, { kind: 'blanks' }>; round: number; onEnd: (stars: number, mistakes: number) => void }) {
  const items = useMemo(() => shuffled(game.items, `${game.id}:${round}`), [game, round]);
  const [index, setIndex] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [burst, setBurst] = useState(0);
  const item = items[index];
  const options = useMemo(() => shuffled(item.options, `${game.id}:${round}:${index}`), [item, game.id, round, index]);
  const [before, after] = item.text.split('___');

  const pick = (option: string) => {
    if (solved) return;
    if (option === item.answer) {
      setSolved(true);
      setWrong(null);
      window.setTimeout(() => {
        if (index + 1 === items.length) {
          setBurst((b) => b + 1);
          onEnd(mistakeStars(mistakes), mistakes);
        } else {
          setIndex(index + 1);
          setSolved(false);
        }
      }, 800);
    } else {
      setMistakes((m) => m + 1);
      setWrong(option);
    }
  };

  return (
    <div className="space-y-6">
      <Confetti burst={burst} />
      <p className="font-semibold text-muted-foreground">{index + 1} of {items.length}</p>
      <p
        key={index}
        dir={isArabic(item.text) ? 'rtl' : 'ltr'}
        lang={isArabic(item.text) ? 'ar' : undefined}
        className={`font-extrabold text-center motion-safe:animate-pop ${isArabic(item.text) ? 'font-arabic text-3xl md:text-4xl leading-[2.2] md:leading-[2.2]' : 'text-2xl md:text-3xl leading-relaxed'}`}
      >
        {before}
        <span className={`inline-block min-w-[5rem] mx-1 px-3 rounded-xl border-b-4 ${solved ? 'bg-emerald-100 border-emerald-500 text-emerald-800' : 'bg-slate-100 border-slate-400 text-slate-400'}`}>
          {solved ? item.answer : '?'}
        </span>
        {after}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        {options.map((o, i) => (
          <button
            key={o}
            type="button"
            onClick={() => pick(o)}
            disabled={solved}
            dir={isArabic(o) ? 'rtl' : undefined}
            className={`rounded-2xl px-6 py-3 font-extrabold text-white shadow-md active:scale-95 ${isArabic(o) ? 'font-arabic text-2xl' : 'text-xl'} ${wrong === o ? wrongTile(isArabic(o)) : TILE_COLOURS[i % TILE_COLOURS.length]}`}
          >
            {o}
          </button>
        ))}
      </div>
      {wrong && !solved && <p className="text-center text-rose-700 font-semibold">Not that one. Try again!</p>}
      {solved && <p className="text-center text-emerald-700 font-bold">{cheer(index)}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Big challenge: mixed questions from every lesson
// ---------------------------------------------------------------------------

function ChallengeGame({ game, round, onEnd }: { game: Extract<Game, { kind: 'challenge' }>; round: number; onEnd: (score: number) => void }) {
  const questions = useMemo(() => {
    const pool = COURSE.flatMap((m) => m.lessons.flatMap((l) => l.quiz.map((q, i) => ({ q, key: `${l.id}:${i}` }))));
    return shuffled(pool, `${game.id}:${round}:${Date.now()}`).slice(0, game.count);
  }, [game, round]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const current = questions[index];
  const order = useMemo(() => shuffled(current.q.options.map((_, i) => i), `${current.key}:${round}:c`), [current, round]);

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === current.q.answer) setScore((s) => s + 1);
  };
  const next = () => {
    if (index + 1 === questions.length) {
      onEnd(score);
      return;
    }
    setIndex(index + 1);
    setPicked(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between font-extrabold">
        <span className="inline-flex items-center gap-2"><Medal className="h-5 w-5 text-amber-500" /> {index + 1} / {questions.length}</span>
        <span className="inline-flex items-center gap-2 text-amber-600"><Zap className="h-5 w-5" /> {score}</span>
      </div>
      <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all" style={{ width: `${(index / questions.length) * 100}%` }} />
      </div>
      <h3 key={index} className="text-2xl md:text-3xl font-extrabold leading-snug motion-safe:animate-pop">{current.q.question}</h3>
      <div className="grid gap-3">
        {order.map((oi, pos) => {
          const isAnswer = oi === current.q.answer;
          let cls = `${TILE_COLOURS[pos % TILE_COLOURS.length]} text-white`;
          if (picked !== null) cls = isAnswer ? 'bg-emerald-500 text-white' : oi === picked ? 'bg-rose-500 text-white' : 'bg-slate-200 text-slate-500';
          return (
            <button key={oi} type="button" disabled={picked !== null} onClick={() => choose(oi)} className={`w-full text-left rounded-2xl px-5 py-4 text-lg font-bold shadow-md active:scale-95 ${cls}`}>
              {current.q.options[oi]}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="flex justify-end">
          <Button size="lg" className="rounded-full" onClick={next}>
            {index + 1 === questions.length ? 'See my score' : 'Next'} <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Build the text: tap the words in order (works right-to-left for Arabic)
// ---------------------------------------------------------------------------

function BuildGame({ game, round, onEnd }: { game: Extract<Game, { kind: 'build' }>; round: number; onEnd: (stars: number, mistakes: number) => void }) {
  const tiles = useMemo(() => shuffled(game.words.map((w, i) => ({ w, i })), `${game.id}:${round}`), [game, round]);
  const [used, setUsed] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [burst, setBurst] = useState(0);
  const rtl = isArabic(game.words.join(' '));
  const placed = used.length;

  const tap = (i: number) => {
    if (used.includes(i)) return;
    // Accept any tile with the expected word, in case a word appears twice.
    if (game.words[i] === game.words[placed]) {
      const next = [...used, i];
      setUsed(next);
      setWrong(null);
      if (next.length === game.words.length) {
        setBurst((b) => b + 1);
        onEnd(mistakeStars(mistakes), mistakes);
      }
    } else {
      setMistakes((m) => m + 1);
      setWrong(i);
    }
  };

  return (
    <div className="space-y-5">
      <Confetti burst={burst} />
      <div
        dir={rtl ? 'rtl' : 'ltr'}
        lang={rtl ? 'ar' : undefined}
        className={`min-h-[5rem] rounded-3xl border-4 border-dashed border-emerald-300 bg-emerald-50/60 p-4 flex flex-wrap gap-2 items-center justify-center ${rtl ? 'font-arabic text-3xl md:text-4xl leading-[2] md:leading-[2]' : 'text-xl font-bold'}`}
      >
        {placed === 0 && <span className="text-base font-sans text-muted-foreground" dir="ltr">Tap the first word…</span>}
        {game.words.slice(0, placed).map((w, i) => (
          <span key={i} className="rounded-xl bg-white px-2 shadow-sm motion-safe:animate-pop">{w}</span>
        ))}
      </div>
      <div dir={rtl ? 'rtl' : 'ltr'} className="flex flex-wrap gap-3 justify-center">
        {tiles.map(({ w, i }, pos) =>
          used.includes(i) ? null : (
            <button
              key={i}
              type="button"
              onClick={() => tap(i)}
              lang={rtl ? 'ar' : undefined}
              className={`rounded-2xl px-4 py-2 text-white shadow-md active:scale-95 ${rtl ? 'font-arabic text-2xl md:text-3xl leading-[1.8] md:leading-[1.8]' : 'text-lg font-bold'} ${wrong === i ? wrongTile(rtl) : TILE_COLOURS[pos % TILE_COLOURS.length]}`}
            >
              {w}
            </button>
          ),
        )}
      </div>
      {wrong !== null && <p className="text-center text-rose-700 font-semibold">Not that word yet. Which word comes next?</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Pick: tap every one that is right
// ---------------------------------------------------------------------------

type Picture = (id: string) => ReactNode;

function PickGame({ game, round, picture, onEnd }: { game: Extract<Game, { kind: 'pick' }>; round: number; picture?: Picture; onEnd: (stars: number, mistakes: number) => void }) {
  const items = useMemo(() => shuffled(game.items, `${game.id}:${round}`), [game, round]);
  const all = items.filter((i) => i.right).length;
  const [found, setFound] = useState<string[]>([]);
  const [tried, setTried] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);

  const tap = ({ text, right }: { text: string; right: boolean }) => {
    if (found.includes(text) || tried.includes(text)) return;
    if (!right) {
      setTried([...tried, text]);
      return setWrong(text);
    }
    const next = [...found, text];
    setFound(next);
    setWrong(null);
    if (next.length === all) {
      setBurst((b) => b + 1);
      onEnd(mistakeStars(tried.length), tried.length);
    }
  };

  return (
    <div className="space-y-4">
      <Confetti burst={burst} />
      <p className="text-center font-bold text-emerald-900">{found.length} of {all} found</p>
      <div className={`grid gap-3 ${items.some((i) => i.art) ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {items.map((item) => {
          const isFound = found.includes(item.text);
          const isOut = tried.includes(item.text);
          return (
            <button
              key={item.text}
              type="button"
              onClick={() => tap(item)}
              aria-pressed={isFound}
              disabled={isOut}
              className={`relative flex flex-col overflow-hidden rounded-2xl border-[3px] text-center font-extrabold leading-tight shadow-md transition active:scale-95 ${isFound ? 'border-emerald-600 bg-emerald-700 text-white' : isOut ? `border-slate-300 bg-slate-100 text-slate-600 ${wrong === item.text ? 'motion-safe:animate-shake' : ''}` : 'border-amber-300 bg-white text-slate-900 hover:-translate-y-0.5'}`}
            >
              {item.art && <span className={`block aspect-[4/3] w-full ${isOut ? 'opacity-40' : ''}`}>{picture?.(item.art)}</span>}
              <span className={`grid w-full flex-1 place-items-center px-2 ${item.art ? 'min-h-[2.9rem] py-1.5 text-sm sm:text-base' : 'min-h-[5rem] py-3 text-base sm:text-lg'}`}>{item.text}</span>
              {isFound && <span aria-hidden className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-amber-400 text-emerald-950 shadow"><Check className="h-4 w-4" strokeWidth={4} /></span>}
            </button>
          );
        })}
      </div>
      <p role="status" className="min-h-[1.5rem] text-center font-semibold text-slate-700">{wrong ? `“${wrong}” is not one of them. Keep looking!` : ''}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Spots: find every dry spot and wash it
// ---------------------------------------------------------------------------

function SpotsGame({ game, picture, onEnd }: { game: Extract<Game, { kind: 'spots' }>; picture?: Picture; onEnd: (stars: number, mistakes: number) => void }) {
  const [at, setAt] = useState(0);
  const [washed, setWashed] = useState<string[]>([]);
  const [missed, setMissed] = useState(false);
  const [burst, setBurst] = useState(0);
  const { art, title, spots } = game.pictures[at];
  const last = at === game.pictures.length - 1;
  const clean = washed.length === spots.length;

  const wash = (text: string) => {
    if (washed.includes(text)) return;
    const next = [...washed, text];
    setWashed(next);
    setMissed(false);
    if (next.length < spots.length) return;
    setBurst((b) => b + 1);
    if (last) onEnd(3, 0);
  };

  return (
    <div className="space-y-4 text-center">
      <Confetti burst={burst} />
      <p className="font-bold text-emerald-900">{title}: {washed.length} of {spots.length} dry spots washed</p>
      <div className="relative mx-auto aspect-[4/3] max-w-xl overflow-hidden rounded-3xl border-[3px] border-amber-300 shadow-lg" onClick={() => setMissed(!clean)}>
        {picture?.(art)}
        {spots.map((s, i) => {
          const wet = washed.includes(s.text);
          return (
            <button
              key={s.text}
              type="button"
              aria-label={wet ? `${s.text}: washed` : `Dry spot ${i + 1}`}
              onClick={(e) => { e.stopPropagation(); wash(s.text); }}
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
              className={`absolute grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition md:h-[4.5rem] md:w-[4.5rem] ${wet ? 'bg-sky-500/90 text-white ring-4 ring-white motion-safe:animate-pop' : 'motion-safe:animate-pulse'}`}
            >
              {wet ? <Droplet className="h-7 w-7 fill-current" /> : (
                <svg aria-hidden viewBox="0 0 60 60" className="h-full w-full"><path d="M30 8 Q50 7 53 27 Q56 50 33 53 Q9 55 7 33 Q6 10 30 8 Z" fill="#f6e2c8" stroke="#7c2d12" strokeWidth="2.5" strokeDasharray="5 5" /><path d="M22 18 L28 27 L22 35 L30 44 M28 27 L41 24 M30 44 L43 41 M22 35 L13 36" stroke="#a16207" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              )}
            </button>
          );
        })}
      </div>
      <ul className="flex min-h-[2.5rem] flex-wrap justify-center gap-2">
        {washed.map((t) => <li key={t} className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3.5 py-1.5 font-bold text-sky-950 motion-safe:animate-pop"><Droplet aria-hidden className="h-4 w-4 fill-sky-500 text-sky-500" />{t}</li>)}
      </ul>
      {clean && !last
        ? <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={() => { setAt(at + 1); setWashed([]); }}>No dry spots! Next picture<ArrowRight className="ml-2 h-5 w-5" /></Button>
        : <p role="status" className="min-h-[1.5rem] font-semibold text-slate-700">{missed ? 'That part is wet already. Look for a dry spot.' : ''}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Game wrapper
// ---------------------------------------------------------------------------

export function GamePlayer({ game, picture, onResult, onBack, backLabel = 'More games', onAgain }: { game: Game; picture?: Picture; onResult: (best: number) => void; onBack: () => void; backLabel?: string; onAgain?: () => void }) {
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<{ stars: number; detail: string } | null>(null);

  const again = () => {
    onAgain?.();
    setResult(null);
    setRound((r) => r + 1);
  };

  const endWithMistakes = (stars: number, mistakes: number) => {
    onResult(stars);
    window.setTimeout(
      () => setResult({ stars, detail: mistakes === 0 ? 'No mistakes at all!' : `You finished with ${mistakes} mistake${mistakes === 1 ? '' : 's'}.` }),
      700,
    );
  };

  const endScore = (score: number) => {
    onResult(score);
    setResult({ stars: scoreStars(game.id, score), detail: `You got ${score} right. Each one is worth 3 XP.` });
  };

  if (result) {
    return (
      <ResultScreen
        stars={result.stars}
        title={result.stars === 3 ? 'Amazing!' : result.stars > 0 ? cheer(round) : 'Good try!'}
        detail={result.detail}
        onAgain={again}
        onBack={onBack}
        backLabel={backLabel}
      />
    );
  }

  switch (game.kind) {
    case 'order':
      return <OrderGame key={round} game={game} round={round} onEnd={endWithMistakes} />;
    case 'match':
      return <MatchGame key={round} game={game} round={round} onEnd={endWithMistakes} />;
    case 'sort':
      return <SortGame key={round} game={game} round={round} onEnd={endWithMistakes} />;
    case 'speed':
      return <SpeedRound key={round} game={game} round={round} onEnd={endScore} />;
    case 'memory':
      return <MemoryGame key={round} game={game} round={round} onEnd={endWithMistakes} />;
    case 'blanks':
      return <BlanksGame key={round} game={game} round={round} onEnd={endWithMistakes} />;
    case 'challenge':
      return <ChallengeGame key={round} game={game} round={round} onEnd={endScore} />;
    case 'build':
      return <BuildGame key={round} game={game} round={round} onEnd={endWithMistakes} />;
    case 'pick':
      return <PickGame key={round} game={game} round={round} picture={picture} onEnd={endWithMistakes} />;
    case 'spots':
      return <SpotsGame key={round} game={game} picture={picture} onEnd={endWithMistakes} />;
  }
}
