import { useMemo, useState, type ReactNode } from 'react';
import { ArrowRight, Check, Ear, Hand, RotateCcw, Smartphone, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Passage, PassageItem } from '@/content/course-passages';
import type { Posture } from '@/content/salah-walk';
import { ArabicLine, Words } from './Ayah';
import { PostureMark } from './CourseArt';
import { Confetti, ResultScreen, Stars, TILE_COLOURS, mistakeStars, shuffled, wrongTile } from './games';
import { meaningPicks, nextOptions, orderSets } from './heartActivities';
import { Arabic, CoveredWord, HiddenLine } from './HiddenLine';
import { Listen } from './Listen';
import { arabicSize, canHide, placesOf } from './memoriseLevels';
import { Sound } from './Sounds';

// The memorising activities. None of them are timed, and Arabic text never shakes or turns red.

const GREEN = 'rounded-full bg-emerald-700 hover:bg-emerald-800';

/** The lines of a text as numbers to choose from. A finished line shows a gold tick. */
export const LinePicker = ({ items, at, isDone, onPick }: { items: PassageItem[]; at: number; isDone: (i: PassageItem) => boolean; onPick: (n: number) => void }) => items.length > 1 && (
  <nav aria-label="Choose a line" className="flex flex-wrap justify-center gap-2">
    {items.map((item, n) => (
      <button
        key={item.id}
        type="button"
        aria-label={`${item.name}${isDone(item) ? ', finished' : ''}`}
        aria-current={n === at ? 'true' : undefined}
        onClick={() => onPick(n)}
        className={`grid h-10 w-10 place-items-center rounded-full border-2 font-bold ${isDone(item) ? 'border-amber-500 bg-amber-400 text-amber-950' : 'border-emerald-200 bg-white text-emerald-900'} ${n === at ? 'ring-4 ring-emerald-300' : ''}`}
      >
        {isDone(item) ? <Check className="h-5 w-5" strokeWidth={3} /> : n + 1}
      </button>
    ))}
  </nav>
);

// ---------------------------------------------------------------------------
// Golden beads: say a line ten times
// ---------------------------------------------------------------------------

const BEADS = 10;

const Beads = ({ gold }: { gold: number }) => (
  <svg role="img" aria-label={`${gold} of ${BEADS} beads are gold`} viewBox="0 0 340 96" className="mx-auto w-full max-w-md">
    <defs><radialGradient id="bead" cx=".35" cy=".3"><stop offset="0" stopColor="#fff7d6" /><stop offset=".45" stopColor="#fbbf24" /><stop offset="1" stopColor="#b45309" /></radialGradient></defs>
    <path d="M4 12 Q170 118 336 12" fill="none" stroke="#b7791f" strokeWidth="2.5" />
    {Array.from({ length: BEADS }, (_, i) => {
      const t = 0.07 + (i * 0.86) / (BEADS - 1);
      const x = 4 * (1 - t) ** 2 + 340 * t * (1 - t) + 336 * t ** 2;
      const y = 12 * (1 - t) ** 2 + 236 * t * (1 - t) + 12 * t ** 2;
      return <circle key={i} cx={x} cy={y} r="13.5" fill={i < gold ? 'url(#bead)' : '#fffbeb'} stroke={i < gold ? '#b45309' : '#d9c58f'} strokeWidth="2" className="transition-all duration-300" />;
    })}
  </svg>
);

export const GoldenBeads = ({ passage, isGold, onGold, onBack }: { passage: Passage; isGold: (i: PassageItem) => boolean; onGold: (i: PassageItem) => void; onBack: () => void }) => {
  const { items } = passage;
  const [at, setAt] = useState(() => Math.max(0, items.findIndex((i) => !isGold(i))));
  const [count, setCount] = useState(0);
  const [burst, setBurst] = useState(0);
  const item = items[at];
  const phase = count < 4 || count === BEADS ? 0 : count < 7 ? 1 : 2;

  const open = (n: number) => { setAt(n); setCount(0); };
  const say = () => {
    setCount(count + 1);
    if (count + 1 === BEADS) {
      onGold(item);
      setBurst((b) => b + 1);
    }
  };

  return (
    <div className="space-y-5 text-center">
      <Confetti burst={burst} />
      <LinePicker items={items} at={at} isDone={isGold} onPick={open} />
      {items.length > 1 && <p className="font-bold text-amber-800">{item.name}</p>}
      <div className="min-h-[7rem]">
        {phase === 0 ? <ArabicLine line={item.whole} /> : <HiddenLine key={`${item.id}-${phase}`} line={item.whole} level={phase === 1 ? 0 : 2} />}
        {phase === 0 && <Sound><Words line={item.whole} of="tr" /></Sound>}
        <p className="mb-3 mt-1 text-lg text-slate-800"><Words line={item.whole} of="en" /></p>
        <Listen line={item.line} />
      </div>
      <Beads gold={count} />
      {count === BEADS ? (
        <div className="space-y-4">
          <p className="text-2xl font-extrabold text-emerald-800">Masha’Allah! All ten are gold.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" variant="outline" className="rounded-full" onClick={() => open(at)}><RotateCcw className="mr-2 h-5 w-5" />Say it ten more times</Button>
            {at + 1 < items.length
              ? <Button size="lg" className={GREEN} onClick={() => open(at + 1)}>Next line<ArrowRight className="ml-2 h-5 w-5" /></Button>
              : <Button size="lg" className={GREEN} onClick={onBack}>Finish</Button>}
          </div>
        </div>
      ) : (
        <>
          <p className="text-slate-700">{[`Say ${item.whole.golden ? 'the golden part' : 'it'} aloud, then tap. Each time, one bead turns gold.`, 'Some words are hiding now. Keep saying it! Tap a word to peek.', 'Now say it from your heart. Tap a word to peek.'][phase]}</p>
          <Button size="lg" className="h-14 rounded-full bg-amber-400 px-8 text-lg font-extrabold text-amber-950 hover:bg-amber-300" onClick={say}>I said it ({count} of {BEADS})</Button>
        </>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Rounds and picking an answer: used by the games below
// ---------------------------------------------------------------------------

/** Plays one round, shows the stars, and mixes everything up again for the next one. */
export const Rounds = ({ onStars, onBack, backLabel = 'More ways to practise', children }: { onStars: (stars: number) => void; onBack: () => void; backLabel?: string; children: (seed: string, end: (mistakes: number) => void) => ReactNode }) => {
  const [seed, setSeed] = useState(() => `${Date.now()}`);
  const [mistakes, setMistakes] = useState<number | null>(null);
  if (mistakes === null) return <>{children(seed, (m) => { onStars(mistakeStars(m)); setMistakes(m); })}</>;
  return (
    <>
      {mistakes === 0 && <Confetti burst={1} />}
      <ResultScreen
        stars={mistakeStars(mistakes)}
        title={mistakes === 0 ? 'Masha’Allah!' : 'Well done!'}
        detail={mistakes === 0 ? 'You did it all without one mistake.' : `You finished it with ${mistakes} mistake${mistakes === 1 ? '' : 's'}. Try again for more stars.`}
        onAgain={() => { setSeed(`${Date.now()}`); setMistakes(null); }}
        onBack={onBack}
        backLabel={backLabel}
      />
    </>
  );
};

interface Option { id: string; ar?: string; tr?: string; en?: string; mark?: Posture }
export interface Question { prompt: ReactNode; ask: string; options: Option[]; answer: string }

const Pieces = ({ ar, tr, en, mark }: Omit<Option, 'id'>) => (
  <>
    {mark && <PostureMark posture={mark} className="mx-auto mb-1 h-8 w-8" />}
    {ar && <span dir="rtl" lang="ar" className="block font-arabic text-2xl leading-[1.9] md:text-3xl md:leading-[1.8]">{ar}</span>}
    {tr && !en && <Sound className="text-sm text-white">{tr}</Sound>}
    {en && <span className={`block font-bold ${ar ? 'text-sm' : 'text-base'}`}>{en}</span>}
  </>
);

/** ‘hint’ is what is said after a wrong answer. */
export const PickGame = ({ questions, hint = 'Not that one. Say it from the start, then try again.', onEnd }: { questions: Question[]; hint?: string; onEnd: (mistakes: number) => void }) => {
  const [at, setAt] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  const q = questions[at];

  const pick = (id: string) => {
    if (right) return;
    if (id !== q.answer) {
      setMistakes(mistakes + 1);
      setWrong([...wrong, id]);
      return;
    }
    setRight(true);
    window.setTimeout(() => {
      if (at + 1 === questions.length) return onEnd(mistakes);
      setAt(at + 1);
      setWrong([]);
      setRight(false);
    }, 1000);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-emerald-100"><div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${((at + (right ? 1 : 0)) / questions.length) * 100}%` }} /></div>
        <span className="text-sm font-bold text-slate-700">{at + 1} of {questions.length}</span>
      </div>
      <div key={at} className="rounded-3xl bg-emerald-50 px-4 py-5 text-center motion-safe:animate-pop">{q.prompt}</div>
      <p className="text-center text-lg font-extrabold text-emerald-900">{q.ask}</p>
      <div className={`grid gap-3 ${q.options[0].mark ? 'grid-cols-2' : ''}`}>
        {q.options.map((o, i) => {
          const isRight = right && o.id === q.answer;
          const isWrong = wrong.includes(o.id);
          return (
            <button
              key={o.id}
              type="button"
              disabled={right || isWrong}
              onClick={() => pick(o.id)}
              className={`relative rounded-2xl px-4 py-3 text-center text-white shadow-md transition ${isRight ? 'bg-emerald-600 ring-4 ring-amber-300' : isWrong ? 'bg-slate-500 opacity-60' : `${TILE_COLOURS[(i + at) % TILE_COLOURS.length]} active:scale-[.98] ${right ? 'opacity-50' : ''}`}`}
            >
              {isRight && <Check className="absolute left-3 top-1/2 h-7 w-7 -translate-y-1/2" strokeWidth={3} />}
              <Pieces {...o} />
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="min-h-[1.75rem] text-center font-bold text-slate-700">{right ? 'Yes!' : wrong.length ? hint : ''}</p>
    </div>
  );
};

export const WhatNext = ({ passage, others, seed, onEnd }: { passage: Passage; others: Passage[]; seed: string; onEnd: (mistakes: number) => void }) => {
  const questions = useMemo<Question[]>(() => passage.chunks.slice(1).map((next, i) => {
    const now = passage.chunks[i];
    return {
      prompt: (
        <>
          {passage.list ? <p className="font-bold text-amber-800">Number {i + 1}</p> : i > 0 && <Arabic className="opacity-50">{passage.chunks[i - 1].ar}</Arabic>}
          <Arabic>{now.ar}</Arabic>
          <Sound>{now.tr}</Sound>
          {now.en && <p className="mt-1 text-slate-800">{now.en}</p>}
        </>
      ),
      ask: passage.list ? `What is number ${i + 2}?` : 'What comes next?',
      options: nextOptions(passage, others, i + 1, `${seed}:${i}`).map((c) => ({ id: c.ar, ...c })),
      answer: next.ar,
    };
  }), [passage, others, seed]);
  return <PickGame questions={questions} onEnd={onEnd} />;
};

export const MatchMeaning = ({ passage, seed, onEnd }: { passage: Passage; seed: string; onEnd: (mistakes: number) => void }) => {
  const questions = useMemo<Question[]>(() => meaningPicks(passage, seed).map(({ line, answer, options, arabic }) => ({
    prompt: arabic
      ? <p className={`text-slate-900 ${line.golden ? 'text-lg' : 'text-xl font-bold'}`}><Words line={line} of="en" /></p>
      : <><ArabicLine line={line} /><Sound><Words line={line} of="tr" /></Sound></>,
    ask: arabic ? `Which one says ${line.golden ? 'the golden part' : 'this'}?` : `What does ${line.golden ? 'the golden part' : 'it'} mean?`,
    options: options.map((o) => ({ id: o, [arabic ? 'ar' : 'en']: o })),
    answer,
  })), [passage, seed]);
  return <PickGame questions={questions} onEnd={onEnd} />;
};

// ---------------------------------------------------------------------------
// Put it in order
// ---------------------------------------------------------------------------

export const PutInOrder = ({ passage, seed, onEnd }: { passage: Passage; seed: string; onEnd: (mistakes: number) => void }) => {
  const sets = useMemo(() => orderSets(passage), [passage]);
  const [at, setAt] = useState(0);
  const [used, setUsed] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const set = sets[at];
  const tiles = useMemo(() => shuffled(set.map((_, i) => i), `${seed}:${at}`), [set, seed, at]);
  const before = sets.slice(0, at).reduce((n, s) => n + s.length, 0);
  const full = used.length === set.length;

  const tap = (i: number) => {
    // Compare the words, not the place: some parts of the salawat are said twice.
    if (set[i].ar !== set[used.length].ar) {
      setMistakes(mistakes + 1);
      setWrong(i);
      return;
    }
    const next = [...used, i];
    setUsed(next);
    setWrong(null);
    if (next.length < set.length) return;
    window.setTimeout(() => {
      if (at + 1 === sets.length) return onEnd(mistakes);
      setAt(at + 1);
      setUsed([]);
    }, 1400);
  };

  return (
    <div className="space-y-5">
      {sets.length > 1 && <p className="text-center text-sm font-bold text-slate-700">Part {at + 1} of {sets.length}</p>}
      {passage.list ? (
        <ol className="space-y-2">
          {set.map((_, i) => {
            const piece = set[used[i]];
            return (
              <li key={i} className={`flex min-h-[3.5rem] items-center gap-3 rounded-2xl border-2 px-3 py-1 ${piece ? 'border-emerald-300 bg-emerald-50' : 'border-dashed border-amber-300 bg-white'}`}>
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full font-extrabold ${piece ? 'bg-amber-400 text-amber-950' : 'bg-slate-100 text-slate-600'}`}>{before + i + 1}</span>
                {piece && (
                  <span className="min-w-0 flex-1 motion-safe:animate-pop">
                    <span dir="rtl" lang="ar" className="block text-right font-arabic text-xl leading-[1.8] md:leading-[1.8] md:text-2xl">{piece.ar}</span>
                    <span className="block text-sm text-slate-700">{piece.en}</span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      ) : (
        <div dir="rtl" lang="ar" className={`flex min-h-[7rem] flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-3xl border-[3px] p-4 font-arabic text-3xl leading-[1.9] md:text-4xl md:leading-[1.8] ${full ? 'border-emerald-400 bg-emerald-50' : 'border-dashed border-amber-300 bg-white'}`}>
          {used.length === 0 && <span dir="ltr" lang="en" className="font-sans text-base text-slate-600">Tap the part that comes first.</span>}
          {used.map((i) => <span key={i} className="motion-safe:animate-pop">{set[i].ar}</span>)}
        </div>
      )}
      <div className={`flex justify-center gap-3 ${passage.chunks.length >= 3 ? 'flex-col' : 'flex-wrap'}`} dir={passage.chunks.length >= 3 ? undefined : 'rtl'}>
        {tiles.filter((i) => !used.includes(i)).map((i) => (
          <button key={i} type="button" onClick={() => tap(i)} className={`rounded-2xl px-5 py-2 text-center text-white shadow-md transition active:scale-[.98] ${wrong === i ? wrongTile(true) : TILE_COLOURS[i % TILE_COLOURS.length]}`}>
            <Pieces {...set[i]} />
          </button>
        ))}
      </div>
      <p aria-live="polite" className="min-h-[1.75rem] text-center font-bold text-slate-700">{full ? 'Yes, that is the right order!' : wrong !== null ? 'Not that one yet. What do we say first?' : ''}</p>
    </div>
  );
};

/** Around the golden part of an ayah, the words stay on the screen. */
const GreyNote = () => <p className="text-sm text-slate-600">The grey words are the rest of the ayah. You do not have to know them by heart.</p>;

// ---------------------------------------------------------------------------
// Vanishing words
// ---------------------------------------------------------------------------

const ROUNDS = [
  { name: 'A few gone', help: 'A few words have gone. Say the whole text aloud.' },
  { name: 'Half gone', help: 'Half the words have gone now. Say it all again.' },
  { name: 'First letters', help: 'Only the start of each word is left. Take your time.' },
  { name: 'All gone', help: 'Now say it all from your heart.' },
];
const isGone = (round: number, n: number) => (round === 0 ? n % 3 === 2 : round === 1 ? n % 2 === 1 : true);

export const VanishingWords = ({ passage, onStars, onBack }: { passage: Passage; onStars: (stars: number) => void; onBack: () => void }) => {
  const [round, setRound] = useState(0);
  const [peeks, setPeeks] = useState<string[]>([]);
  const [stars, setStars] = useState<number | null>(null);
  const move = (to: number) => { setRound(to); setPeeks([]); };

  if (stars !== null) {
    return (
      <>
        <Confetti burst={1} />
        <ResultScreen
          stars={stars}
          title={stars === 3 ? 'Masha’Allah!' : 'Well done!'}
          detail={stars === 3 ? 'You said it all, and every word was hidden.' : `You needed ${peeks.length} peek${peeks.length === 1 ? '' : 's'} at the end. Say it a few more times, then try again.`}
          onAgain={() => { move(0); setStars(null); }}
          onBack={onBack}
          backLabel="More ways to practise"
        />
      </>
    );
  }

  const said = () => {
    if (round + 1 < ROUNDS.length) return move(round + 1);
    const won = peeks.length === 0 ? 3 : peeks.length <= 3 ? 2 : 1;
    onStars(won);
    setStars(won);
  };

  let n = -1; // counts the words across all the lines
  return (
    <div className="space-y-5 text-center">
      <ol className="grid grid-cols-4 gap-1.5 text-xs font-bold sm:text-sm">
        {ROUNDS.map((r, i) => (
          <li key={r.name} aria-current={i === round ? 'step' : undefined} className={`grid place-items-center rounded-xl px-1 py-2 ${i < round ? 'bg-emerald-700 text-white' : i === round ? 'bg-amber-400 text-amber-950' : 'bg-slate-100 text-slate-600'}`}>{r.name}</li>
        ))}
      </ol>
      <p className="text-slate-700">{ROUNDS[round].help} Tap a word to peek.</p>
      {passage.items.some((i) => i.whole.golden) && <GreyNote />}
      <ol className="space-y-2">
        {passage.items.map((item, row) => (
          <li key={item.id} className="flex items-center gap-2 rounded-2xl bg-white/70 px-2">
            {passage.list && <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-100 text-sm font-bold text-amber-950">{row + 1}</span>}
            <Arabic className={`flex-1 ${arabicSize(item.whole)}`}>
              {placesOf(item.whole).map(({ word: w, n: at }, i) => {
                if (at < 0) return <span key={i} className="text-slate-500">{w} </span>;
                n += 1;
                const id = `${item.id}|${at}`;
                return <span key={i}>{isGone(round, n) && canHide(w) && !peeks.includes(id) ? <CoveredWord word={w} letter={round === 2} onPeek={() => setPeeks((p) => [...p, id])} /> : w}{' '}</span>;
              })}
            </Arabic>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap justify-center gap-3">
        <Button size="lg" className={GREEN} onClick={said}><Check className="mr-2 h-5 w-5" />I said it all</Button>
        {round > 0 && <Button size="lg" variant="outline" className="rounded-full" onClick={() => move(round - 1)}><RotateCcw className="mr-2 h-5 w-5" />Go back a round</Button>}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Say it to someone
// ---------------------------------------------------------------------------

const HOW = [
  { icon: Smartphone, text: 'Give this screen to a parent, a teacher or an older child.' },
  { icon: Ear, text: 'Say the whole text from your heart while they follow the words.' },
  { icon: Hand, text: 'They tap every word you need help with.' },
];

export const SayToSomeone = ({ passage, onSaid, onPractise, onBack }: {
  passage: Passage;
  onSaid: (stars: number, needHelp: string[]) => void; // the ids of the lines that needed help
  onPractise: () => void;
  onBack: () => void;
}) => {
  const [stage, setStage] = useState<'ready' | 'listening' | 'done'>('ready');
  const [taps, setTaps] = useState<string[]>([]);
  const again = () => { setTaps([]); setStage('ready'); };
  const needHelp = passage.items.filter((i) => taps.some((t) => t.startsWith(`${i.id}|`)));
  const stars = taps.length === 0 ? 3 : taps.length <= 3 ? 2 : 1;

  if (stage === 'ready') {
    return (
      <div className="space-y-6 text-center">
        <ol className="mx-auto grid max-w-xl gap-3 text-left">
          {HOW.map(({ icon: Icon, text }, i) => (
            <li key={text} className="flex items-center gap-4 rounded-2xl bg-emerald-50 p-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-emerald-700 text-white"><Icon className="h-6 w-6" /></span>
              <span className="text-lg font-semibold text-slate-900">{i + 1}. {text}</span>
            </li>
          ))}
        </ol>
        <Button size="lg" className="h-14 rounded-full bg-amber-400 px-8 text-lg font-extrabold text-amber-950 hover:bg-amber-300" onClick={() => setStage('listening')}>We are ready</Button>
      </div>
    );
  }

  if (stage === 'done') {
    return (
      <div className="space-y-5 py-4 text-center motion-safe:animate-pop">
        {taps.length === 0 && <Confetti burst={1} />}
        <Stars count={stars} size="h-12 w-12" />
        <h3 className="text-3xl font-extrabold">{taps.length === 0 ? 'Masha’Allah! You know it by heart.' : 'Well done!'}</h3>
        {needHelp.length > 0 && (
          <div className="mx-auto max-w-xl space-y-2 rounded-3xl bg-amber-50 p-4">
            <p className="font-bold text-amber-950">Say {needHelp.length === 1 ? 'this line' : 'these lines'} a few more times:</p>
            {needHelp.map((i) => (
              <Arabic key={i.id} className="!text-2xl">
                {placesOf(i.whole).map(({ word, n }, k) => <span key={k} className={taps.includes(`${i.id}|${n}`) ? 'rounded-lg bg-amber-300 px-1' : n < 0 ? 'text-slate-500' : ''}>{word}{' '}</span>)}
              </Arabic>
            ))}
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-3">
          <Button size="lg" variant="outline" className="rounded-full" onClick={again}><RotateCcw className="mr-2 h-5 w-5" />Say it again</Button>
          {needHelp.length > 0
            ? <Button size="lg" className={GREEN} onClick={onPractise}>Golden beads<Sparkles className="ml-2 h-5 w-5" /></Button>
            : <Button size="lg" className={GREEN} onClick={onBack}>Finish</Button>}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 text-center">
      <p className="rounded-2xl bg-sky-50 px-4 py-3 font-semibold text-sky-950">For the listener: tap a word when they need help with it. Tap again to undo.</p>
      {passage.items.some((i) => i.whole.golden) && <GreyNote />}
      <ol className="space-y-3">
        {passage.items.map((item) => (
          <li key={item.id} className="rounded-2xl bg-white p-3 shadow-sm">
            <Arabic className={arabicSize(item.whole)}>
              {placesOf(item.whole).map(({ word: w, n }, k) => {
                if (n < 0) return <span key={k} className="text-slate-500">{w} </span>;
                const id = `${item.id}|${n}`;
                const on = taps.includes(id);
                return <span key={k}><button type="button" aria-pressed={on} onClick={() => setTaps(on ? taps.filter((t) => t !== id) : [...taps, id])} className={`rounded-lg px-1 transition ${on ? 'bg-amber-300' : 'hover:bg-amber-100'}`}>{w}</button>{' '}</span>;
              })}
            </Arabic>
            <Sound><Words line={item.whole} of="tr" /></Sound>
          </li>
        ))}
      </ol>
      <Button size="lg" className={GREEN} onClick={() => { onSaid(stars, needHelp.map((i) => i.id)); setStage('done'); }}><Check className="mr-2 h-5 w-5" />They have finished{taps.length ? ` (${taps.length} word${taps.length === 1 ? '' : 's'} with help)` : ''}</Button>
    </div>
  );
};
