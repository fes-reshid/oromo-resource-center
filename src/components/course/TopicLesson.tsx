import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Brain, Check, Clapperboard, Gamepad2, Info, Layers, Lightbulb, Lock, Puzzle, Repeat, ScrollText, Volume2, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { heartOf } from '@/content/ayat';
import type { Game } from '@/content/course-january-2027';
import type { MatnLine, TopicLesson as Lesson } from '@/content/course-topics';
import { ArabicLine, AyahHint, HeartSwitch, Words } from './Ayah';
import { Confetti, GamePlayer } from './games';
import { HiddenLine } from './HiddenLine';
import { LinePhoto, PhotoLines } from './LinePhoto';
import { Listen, ListenAll, Reading, Watch } from './Listen';
import { LEVELS, readsFor, wordsOf } from './memoriseLevels';
import { FollowAlong, PicturePoints, PictureSteps, Proof } from './PictureLesson';
import { lessonDone } from './topicProgress';
import type { GameProgress } from './useCourseProgress';

type StepKey = 'watch' | 'read' | 'learn' | 'cards' | 'memorise' | 'build' | 'play';
const STEP_INFO: Record<StepKey, { label: string; icon: LucideIcon }> = {
  watch: { label: 'Watch', icon: Clapperboard },
  read: { label: 'Read', icon: Volume2 },
  learn: { label: 'Learn', icon: BookOpen },
  cards: { label: 'Cards', icon: Layers },
  memorise: { label: 'Memorise', icon: Brain },
  build: { label: 'Build', icon: Puzzle },
  play: { label: 'Play', icon: Gamepad2 },
};

/**
 * Lessons differ: some start with a video, cards need a few lines, and Build needs a line of a playable length.
 * A lesson with nothing to learn by heart is only learned and played.
 */
function stepsFor(lesson: Lesson): { steps: StepKey[]; buildLine?: MatnLine } {
  if (!lesson.lines.length) return { steps: ['learn', 'play'] };
  const buildLine = lesson.activity.kind === 'build' ? undefined : lesson.lines.map(heartOf).find((l) => wordsOf(l).length >= 3 && wordsOf(l).length <= 8);
  const steps: StepKey[] = lesson.video ? ['watch'] : [];
  if (!mustSee(lesson)) steps.push('read');
  steps.push('learn');
  if (lesson.lines.length >= 3) steps.push('cards');
  steps.push('memorise');
  if (buildLine) steps.push('build');
  steps.push('play');
  return { steps, buildLine };
}

/** Pictures and a text to follow show the lines themselves, so there is no Read step, and all of it is seen before going on. */
const mustSee = (lesson: Lesson) => Boolean(lesson.pictures || lesson.follow);

const Dots = ({ count, at }: { count: number; at: number }) => (
  <div role="img" className="flex justify-center gap-1.5" aria-label={`${at + 1} of ${count}`}>
    {Array.from({ length: count }, (_, i) => <span key={i} className={`h-2.5 rounded-full transition-all ${i === at ? 'w-7 bg-emerald-600' : i < at ? 'w-2.5 bg-emerald-400' : 'w-2.5 bg-slate-300'}`} />)}
  </div>
);

interface StepProps { lesson: Lesson; onDone: () => void }

const ReadStep = ({ lesson, onDone }: StepProps) => {
  const [at, setAt] = useState(0);
  const [reps, setReps] = useState(0);
  const line = lesson.lines[at];
  const need = lesson.lines.length > 3 ? 1 : readsFor(line);
  const last = at === lesson.lines.length - 1;
  const readIt = () => {
    const n = reps + 1;
    setReps(n);
    if (n >= need && last) onDone();
  };
  return (
    <div className="space-y-5 text-center">
      <Dots count={lesson.lines.length} at={at} />
      <div key={at} className={`motion-safe:animate-pop ${line.photo ? 'space-y-3 sm:flex sm:items-center sm:gap-7 sm:space-y-0' : ''}`}>
        <LinePhoto line={line} className="mx-auto w-40 shrink-0 sm:w-60" medal="h-14 w-14 text-xl" />
        <div className={line.photo ? 'flex-1 space-y-2.5' : 'space-y-3'}>
          {line.label && <p className={`text-sm font-bold text-amber-700 ${line.photo ? 'sr-only sm:not-sr-only' : ''}`}>{line.label}</p>}
          <ArabicLine line={line} tap />
          <Listen line={line} />
          <p className="italic text-slate-600"><Words line={line} of="tr" /></p>
          <p className={line.how ? 'text-xl font-bold text-emerald-950' : 'text-lg text-slate-800'}><Words line={line} of="en" /></p>
          <AyahHint line={line} />
          {line.how && <p className="mx-auto max-w-sm text-lg leading-relaxed text-slate-800">{line.how}</p>}
          {!line.photo && <p className="text-xs text-slate-500 inline-flex items-center gap-1"><ScrollText className="h-3.5 w-3.5" />{line.source}</p>}
        </div>
      </div>
      {reps < need ? (
        <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={readIt}>
          <Repeat className="h-5 w-5 mr-2" />I read it aloud{need > 1 ? ` (${reps} of ${need})` : ''}
        </Button>
      ) : !last ? (
        <Button size="lg" className="rounded-full bg-amber-500 hover:bg-amber-600 text-white" onClick={() => { setAt(at + 1); setReps(0); }}>
          Next line<ArrowRight className="h-5 w-5 ml-2" />
        </Button>
      ) : (
        <p className="font-bold text-emerald-700">You read every line.</p>
      )}
      {at > 0 && <button type="button" className="block mx-auto text-sm font-semibold text-slate-500 underline" onClick={() => { setAt(at - 1); setReps(3); }}>Go back a line</button>}
    </div>
  );
};

const Points = ({ id, points }: { id: string; points: { ar?: string; en: string }[] }) => (
  <>
    <ListenAll id={id} lines={points.flatMap(({ ar }) => (ar ? [{ ar, name: true }] : []))} />
    <ol className="grid sm:grid-cols-2 gap-3">
      {points.map(({ ar = '', en }, i) => (
        <li key={en}>
          <Reading line={{ ar }} idle="bg-emerald-50" className="flex h-full items-center gap-3 p-3">
            <span className="h-9 w-9 shrink-0 rounded-full bg-emerald-700 text-white font-extrabold grid place-items-center">{i + 1}</span>
            <span className="min-w-0 flex-1">
              {ar && <span dir="rtl" lang="ar" className="block font-arabic text-2xl leading-[1.8] text-emerald-900">{ar}</span>}
              <span className="font-semibold">{en}</span>
            </span>
            {ar && <Listen small line={{ ar, name: true }} />}
          </Reading>
        </li>
      ))}
    </ol>
  </>
);

const LearnStep = ({ lesson, picture, onDone }: StepProps & { picture?: (id: string) => ReactNode }) => {
  const points = lesson.points?.map((p) => (typeof p === 'string' ? { en: p } : p)) ?? [];
  const drawn = points.flatMap(({ en, art }) => (art ? [{ en, art }] : []));
  const photos = lesson.lines.filter((l) => l.photo);
  return (
    <div className="space-y-5">
      <p className="text-xl leading-relaxed text-center">{lesson.intro}</p>
      {photos.length > 0 && <PhotoLines lines={photos} />}
      {lesson.pictures && <PictureSteps points={lesson.pictures} picture={picture} onSeen={onDone} />}
      {lesson.follow && <FollowAlong line={lesson.lines[0]} pictures={lesson.follow} picture={picture} onDone={onDone} />}
      {drawn.length ? <PicturePoints points={drawn} picture={picture} /> : points.length ? <Points id={`${lesson.id}-learn`} points={points} /> : !mustSee(lesson) && (
        <ul className="space-y-2">
          {lesson.lines.filter((l) => !l.photo).map((l) => (
            <li key={l.ar} className="rounded-2xl bg-emerald-50 px-4 py-3"><span className="font-bold text-emerald-800">{l.label ? `${l.label}: ` : ''}</span><Words line={l} of="en" /></li>
          ))}
        </ul>
      )}
      {lesson.proof && <Proof line={lesson.proof} />}
      {lesson.note && (
        <div className="rounded-2xl bg-amber-100 p-4 flex gap-3"><Lightbulb className="h-6 w-6 text-amber-600 shrink-0" /><p>{lesson.note}</p></div>
      )}
    </div>
  );
};

const CardsStep = ({ lesson, onDone }: StepProps) => {
  const [at, setAt] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const line = lesson.lines[at];
  const last = at === lesson.lines.length - 1;
  const flip = () => {
    setFlipped((f) => !f);
    if (last) onDone();
  };
  return (
    <div className="space-y-5 text-center">
      <Dots count={lesson.lines.length} at={at} />
      <button
        key={`${at}-${flipped}`}
        type="button"
        onClick={flip}
        className={`w-full min-h-[14rem] rounded-3xl border-4 p-6 grid place-items-center shadow-lg motion-safe:animate-pop ${flipped ? 'bg-emerald-700 border-emerald-500 text-white' : 'bg-white border-amber-300'}`}
      >
        {flipped ? <span className={`font-bold ${line.parts ? 'text-lg md:text-xl' : 'text-xl md:text-2xl'}`}><LinePhoto line={line} className="mx-auto mb-4 w-36" /><Words line={line} of="en" dark /></span> : <ArabicLine line={line} />}
      </button>
      <Listen line={line} />
      <p className="text-slate-600">{flipped ? 'Did you get it right?' : 'What does it mean? Say it, then tap the card to check.'}</p>
      {flipped && !last && (
        <Button size="lg" className="rounded-full bg-amber-500 hover:bg-amber-600 text-white" onClick={() => { setAt(at + 1); setFlipped(false); }}>Next card<ArrowRight className="h-5 w-5 ml-2" /></Button>
      )}
    </div>
  );
};

const MemoriseStep = ({ lesson, onDone, onMemorised }: StepProps & { onMemorised: () => void }) => {
  const [level, setLevel] = useState(0);
  const [all, setAll] = useState(false);
  const heard = lesson.lines.map((l) => (all ? { ...l, golden: undefined } : heartOf(l)));
  const finished = level === LEVELS.length;
  const shown = Math.min(level, LEVELS.length - 1);
  const pass = () => {
    setLevel(level + 1);
    if (level + 1 === LEVELS.length) {
      onMemorised();
      onDone();
    }
  };
  return (
    <div className="space-y-5">
      <ol className="grid grid-cols-3 gap-2 text-center text-sm font-bold">
        {LEVELS.map((l, i) => (
          <li key={l.name} className={`rounded-2xl px-2 py-2 ${i < level ? 'bg-emerald-600 text-white' : i === level ? 'bg-amber-400 text-amber-950' : 'bg-slate-100 text-slate-500'}`}>{l.name}</li>
        ))}
      </ol>
      {finished ? (
        <p className="py-8 text-center text-2xl font-extrabold text-emerald-700">Masha’Allah! You know it by heart.</p>
      ) : (
        <>
          <p className="text-center text-slate-600">{LEVELS[shown].help} Tap a word to peek.</p>
          {lesson.lines.some((l) => l.golden) && <HeartSwitch all={all} onChange={setAll} />}
          <ListenAll id={`${lesson.id}-memorise`} lines={heard} />
          <div className="divide-y divide-amber-200">
            {lesson.lines.map((l, i) => (
              <Reading key={`${l.ar}-${shown}-${all}`} line={l} className="flex items-center gap-2 py-3">
                <Listen small line={heard[i]} />
                <div className="min-w-0 flex-1"><HiddenLine line={l} level={shown} all={all} /></div>
              </Reading>
            ))}
          </div>
          <div className="text-center">
            <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={pass}><Check className="h-5 w-5 mr-2" />I can say it</Button>
          </div>
        </>
      )}
    </div>
  );
};

const TopicLesson = ({ lesson, number, total, topicTitle, important, progress, unlockAll, picture, onMemorised, onGame, onHome, onFinish }: {
  lesson: Lesson; number: number; total: number; topicTitle: string; important?: string; progress: GameProgress; unlockAll: boolean; picture?: (id: string) => ReactNode;
  onMemorised: () => void; onGame: (id: string, stars: number) => void; onHome: () => void; onFinish: () => void;
}) => {
  const { steps, buildLine } = useMemo(() => stepsFor(lesson), [lesson]);
  const buildGame = useMemo<Game | null>(() => buildLine ? {
    id: `${lesson.memo}-build`, kind: 'build', module: 'topics', title: 'Build the line', intro: 'Tap the words in the right order.', words: wordsOf(buildLine),
  } : null, [lesson.memo, buildLine]);
  const [step, setStep] = useState<StepKey>(steps[0]);
  const [done, setDone] = useState<Set<StepKey>>(() => {
    if (lessonDone(lesson, progress)) return new Set(steps);
    // Someone who already memorised this lesson carries on from there.
    return new Set(lesson.memo in progress.games ? steps.slice(0, steps.indexOf('memorise') + 1) : []);
  });
  const [burst, setBurst] = useState(0);
  const at = steps.indexOf(step);
  const finish = useCallback((key: StepKey) => {
    setDone((d) => (d.has(key) ? d : new Set(d).add(key)));
    setBurst((b) => b + 1);
  }, []);
  const go = (key: StepKey) => {
    setStep(key);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const open = (i: number) => unlockAll || i === 0 || done.has(steps[i]) || steps.slice(0, i).every((s) => done.has(s));
  const canNext = unlockAll || done.has(step) || (step === 'learn' && !mustSee(lesson));
  const next = () => {
    if (step === 'learn') setDone((d) => new Set(d).add('learn'));
    go(steps[at + 1]);
  };

  return (
    <article className="max-w-3xl mx-auto space-y-5">
      <Confetti burst={burst} />
      <button type="button" onClick={onHome} className="inline-flex items-center gap-2 rounded-full bg-white shadow px-4 py-2 text-sm font-bold text-emerald-800 hover:shadow-md">
        <ArrowLeft className="h-4 w-4" /> Back to the lessons
      </button>

      <div className="rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] overflow-hidden shadow-xl">
        <header className="relative bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 text-white text-center px-4 py-5">
          <span aria-hidden className="orc-pattern absolute inset-0" />
          <div className="relative">
            <p className="text-sm text-amber-200">{topicTitle}{topicTitle.endsWith('?') ? ' Lesson' : ', lesson'} {number} of {total}</p>
            <p dir="rtl" lang="ar" className="font-arabic text-3xl leading-[1.7] text-amber-200">{lesson.arabicTitle}</p>
            <h2 className="font-marcellus text-2xl md:text-3xl">{lesson.title}</h2>
          </div>
        </header>

        <nav aria-label="Steps of this lesson" className={`flex justify-center border-b-2 border-amber-200 bg-amber-50 py-3 sm:gap-3 sm:px-2 ${steps.length > 6 ? 'gap-0.5' : 'gap-1 px-2 max-[359px]:gap-0.5 max-[359px]:px-1'}`}>
          {steps.map((s, i) => {
            const { label, icon: Icon } = STEP_INFO[s];
            const isOpen = open(i);
            return (
              <button key={s} type="button" disabled={!isOpen} aria-current={s === step ? 'step' : undefined} onClick={() => go(s)} className="flex-1 max-w-[5.5rem] text-center disabled:cursor-not-allowed">
                <span className={`mx-auto rounded-full grid place-items-center shadow sm:h-11 sm:w-11 ${steps.length > 6 ? 'h-9 w-9' : steps.length > 5 ? 'h-11 w-11 max-[359px]:h-9 max-[359px]:w-9' : 'h-11 w-11'} ${s === step ? 'bg-amber-500 text-white ring-4 ring-amber-200' : done.has(s) ? 'bg-emerald-600 text-white' : isOpen ? 'bg-white text-emerald-800' : 'bg-slate-200 text-slate-500 shadow-none'}`}>
                  {s !== step && done.has(s) ? <Check className="h-5 w-5" /> : !isOpen ? <Lock className="h-4 w-4" /> : <Icon className="h-5 w-5" />}
                </span>
                <span className={`mt-1 block text-[11px] sm:text-sm font-bold ${isOpen ? 'text-slate-800' : 'text-slate-500'}`}>{label}</span>
              </button>
            );
          })}
        </nav>

        {important && (
          <p className="flex gap-2 bg-sky-50 border-b-2 border-sky-100 px-5 py-3 text-sm text-sky-950"><Info className="h-5 w-5 shrink-0 text-sky-700" /><span><b>Important note:</b> {important}</span></p>
        )}

        <div key={step} className="p-5 md:p-8">
          {step === 'watch' && lesson.video && (
            <div className="space-y-4">
              <p className="text-center text-xl leading-relaxed">Watch the video to the end, and say each name out loud with it.</p>
              <Watch video={lesson.video} onWatched={() => finish('watch')} />
            </div>
          )}
          {step === 'read' && <ReadStep lesson={lesson} onDone={() => finish('read')} />}
          {step === 'learn' && <LearnStep lesson={lesson} picture={picture} onDone={() => finish('learn')} />}
          {step === 'cards' && <CardsStep lesson={lesson} onDone={() => finish('cards')} />}
          {step === 'memorise' && <MemoriseStep lesson={lesson} onDone={() => finish('memorise')} onMemorised={onMemorised} />}
          {step === 'build' && buildGame && (
            <GamePlayer game={buildGame} onResult={(n) => { onGame(buildGame.id, n); finish('build'); }} onBack={next} backLabel="Next step" />
          )}
          {step === 'play' && (
            <div className="space-y-5">
              <div className="text-center"><h3 className="text-2xl font-extrabold">{lesson.activity.title}</h3><p className="text-muted-foreground">{lesson.activity.intro}</p></div>
              <GamePlayer game={lesson.activity} picture={picture} onResult={(n) => { onGame(lesson.activity.id, n); finish('play'); }} onBack={onFinish} backLabel="Finish lesson" />
            </div>
          )}
        </div>

        <footer className="flex items-center justify-between gap-3 border-t-2 border-amber-200 bg-amber-50 px-5 py-4">
          {at > 0 ? <Button variant="outline" className="rounded-full" onClick={() => go(steps[at - 1])}><ArrowLeft className="h-4 w-4 mr-1" />Back</Button> : <span />}
          {at < steps.length - 1 ? (
            <Button className="rounded-full" disabled={!canNext} onClick={next}>{canNext ? 'Next step' : 'Finish this step first'}{canNext && <ArrowRight className="h-4 w-4 ml-1" />}</Button>
          ) : (
            <Button className="rounded-full" disabled={!canNext} onClick={onFinish}>{canNext ? 'Back to the lessons' : 'Finish the game first'}</Button>
          )}
        </footer>
      </div>
      <p className="text-center text-sm text-muted-foreground">Your teacher’s explanation in class always comes first.</p>
    </article>
  );
};

export default TopicLesson;
