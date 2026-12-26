import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, BookOpen, Brain, Medal, PenLine, Shapes, CalendarDays, Check, Clock, Compass, Crown, Footprints, Gamepad2,
  GraduationCap, Layers, Leaf, Lightbulb, ListOrdered, Lock, LogOut, MapPin, Moon, Puzzle, ScrollText,
  Sparkles, Sprout, Star, Target, Timer, Trophy, Zap, type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Minimisable from '@/components/Minimisable';
import {
  ALL_LESSON_IDS, COURSE, GAMES, WORKSHOP,
  type CourseModule, type Game, type Lesson, type Quote,
} from '@/content/course-january-2027';
import { Confetti, GamePlayer, QuizRun, Stars } from './games';
import StepLesson, { STEP_LESSON_IDS } from './StepLesson';
import DayView, { dayProgress } from './DayView';
import { DAYS, todaysDay } from '@/content/week1-day1';
import {
  XP, badgesFor, isScoreGame, levelFor, scoreStars, totalStars, totalXp, useCourseProgress,
  type BadgeInfo, type GameProgress,
} from './useCourseProgress';

interface Props {
  // Used only to keep each student's progress apart on a shared device.
  progressKey: string;
  greetingName: string;
  isAdmin: boolean;
  onSignOut: () => void;
  onBackToPortal: () => void;
}

// ---------------------------------------------------------------------------
// Look and feel
// ---------------------------------------------------------------------------

const THEME: Record<string, { grad: string; soft: string; text: string; node: string; ring: string }> = {
  maratib: { grad: 'from-emerald-500 to-teal-600', soft: 'bg-emerald-50', text: 'text-emerald-700', node: 'bg-emerald-500', ring: 'ring-emerald-200' },
  'sifat-salah': { grad: 'from-amber-500 to-orange-600', soft: 'bg-amber-50', text: 'text-amber-700', node: 'bg-amber-500', ring: 'ring-amber-200' },
  all: { grad: 'from-rose-500 to-fuchsia-600', soft: 'bg-rose-50', text: 'text-rose-700', node: 'bg-rose-500', ring: 'ring-rose-200' },
  aqeedah: { grad: 'from-indigo-500 to-violet-600', soft: 'bg-indigo-50', text: 'text-indigo-700', node: 'bg-indigo-500', ring: 'ring-indigo-200' },
  worship: { grad: 'from-cyan-500 to-blue-600', soft: 'bg-cyan-50', text: 'text-cyan-700', node: 'bg-cyan-500', ring: 'ring-cyan-200' },
  'tajweed-foundations': { grad: 'from-emerald-500 to-green-600', soft: 'bg-emerald-50', text: 'text-emerald-700', node: 'bg-emerald-500', ring: 'ring-emerald-200' },
  'tajweed-noon': { grad: 'from-violet-500 to-purple-600', soft: 'bg-violet-50', text: 'text-violet-700', node: 'bg-violet-500', ring: 'ring-violet-200' },
  'tajweed-meem': { grad: 'from-fuchsia-500 to-pink-600', soft: 'bg-fuchsia-50', text: 'text-fuchsia-700', node: 'bg-fuchsia-500', ring: 'ring-fuchsia-200' },
  'tajweed-madd': { grad: 'from-sky-500 to-cyan-600', soft: 'bg-sky-50', text: 'text-sky-700', node: 'bg-sky-500', ring: 'ring-sky-200' },
  seerah: { grad: 'from-amber-500 to-orange-600', soft: 'bg-amber-50', text: 'text-amber-700', node: 'bg-amber-500', ring: 'ring-amber-200' },
  akhlaq: { grad: 'from-rose-500 to-pink-600', soft: 'bg-rose-50', text: 'text-rose-700', node: 'bg-rose-500', ring: 'ring-rose-200' },
};

const LEVEL_ICONS: LucideIcon[] = [Sprout, Leaf, BookOpen, Compass, GraduationCap, Star, Sparkles, Crown];

const BADGE_ICONS: Record<string, LucideIcon> = {
  'first-step': Footprints,
  jibril: ScrollText,
  'salah-star': Moon,
  'quiz-whiz': Zap,
  perfect: Target,
  gamer: Gamepad2,
  speedy: Timer,
  memory: Brain,
  challenger: Medal,
  complete: Trophy,
};

const GAME_ICONS: Record<Game['kind'], LucideIcon> = { order: ListOrdered, match: Puzzle, sort: Layers, speed: Timer, memory: Brain, blanks: PenLine, challenge: Medal, build: Shapes };
const GAME_GRADS = ['from-sky-500 to-indigo-600', 'from-violet-500 to-purple-700', 'from-pink-500 to-rose-600', 'from-cyan-500 to-sky-700', 'from-lime-500 to-emerald-600', 'from-orange-500 to-amber-600', 'from-rose-500 to-fuchsia-600', 'from-teal-500 to-cyan-700', 'from-indigo-500 to-blue-700', 'from-amber-500 to-red-500'];

const moduleOf = (lessonId: string) => COURSE.find((m) => m.lessons.some((l) => l.id === lessonId));

// Background shapes for the coloured banners.
const Sky = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
    <Moon className="absolute -right-4 -top-4 h-28 w-28 text-white/15" />
    <Star className="absolute left-6 top-4 h-4 w-4 fill-white/40 text-white/40" />
    <Star className="absolute left-1/3 bottom-5 h-3 w-3 fill-white/30 text-white/30" />
    <Star className="absolute right-1/4 top-8 h-5 w-5 fill-white/30 text-white/30" />
    <Sparkles className="absolute right-10 bottom-4 h-6 w-6 text-white/30" />
  </div>
);

// ---------------------------------------------------------------------------
// Small pieces
// ---------------------------------------------------------------------------

const QuoteCard = ({ quote }: { quote: Quote }) => (
  <figure className="rounded-3xl border-2 border-sky-100 bg-sky-50/60 p-5 md:p-6 space-y-3">
    {quote.arabic && (
      <p dir="rtl" lang="ar" className="font-arabic text-2xl md:text-3xl leading-[2.2] text-foreground text-right">
        {quote.arabic}
      </p>
    )}
    <blockquote className="text-foreground/90 leading-relaxed text-lg">“{quote.english}”</blockquote>
    <figcaption className="text-xs font-semibold text-sky-700 flex items-center gap-1.5">
      <ScrollText className="h-3.5 w-3.5 shrink-0" />
      {quote.source}
    </figcaption>
  </figure>
);

const SectionTitle = ({ icon: Icon, children, colour = 'text-violet-600' }: { icon: LucideIcon; children: React.ReactNode; colour?: string }) => (
  <h3 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2">
    <Icon className={`h-7 w-7 ${colour}`} />
    {children}
  </h3>
);

const PlayerCard = ({ progress, greetingName, isAdmin, onBackToPortal, onSignOut }: {
  progress: GameProgress; greetingName: string; isAdmin: boolean; onBackToPortal: () => void; onSignOut: () => void;
}) => {
  const xp = totalXp(progress);
  const lvl = levelFor(xp);
  const LevelIcon = LEVEL_ICONS[lvl.index] ?? Sprout;
  const badges = badgesFor(progress).filter((b) => b.earned).length;
  const done = ALL_LESSON_IDS.filter((id) => progress.done.includes(id)).length;
  return (
    <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-2xl p-6 md:p-8">
      <Sky />
      <div className="relative flex flex-col lg:flex-row lg:items-center gap-6">
        <div className="flex items-center gap-4 flex-1">
          <div className="h-20 w-20 md:h-24 md:w-24 shrink-0 rounded-full bg-white/20 ring-4 ring-white/40 grid place-items-center motion-safe:animate-soft-bounce">
            <LevelIcon className="h-10 w-10 md:h-12 md:w-12" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-white/85">Assalamu alaikum{greetingName ? `, ${greetingName}` : ''}!</p>
            <h2 className="text-3xl md:text-4xl font-extrabold leading-tight">Level {lvl.index + 1}: {lvl.current.name}</h2>
            <div className="mt-2 h-4 w-full max-w-md rounded-full bg-white/25 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 transition-all" style={{ width: `${lvl.pct}%` }} />
            </div>
            <p className="text-sm text-white/85 mt-1">
              {lvl.next ? `${lvl.next.min - xp} XP to ${lvl.next.name}` : 'Top level reached. Masha’Allah!'}
            </p>
            {isAdmin && <span className="inline-block mt-2 rounded-full bg-white/20 px-3 py-0.5 text-xs font-semibold">Admin preview: this is what students see</span>}
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2 md:gap-3">
          {[
            { icon: Zap, value: xp, label: 'XP' },
            { icon: Star, value: totalStars(progress), label: 'Stars' },
            { icon: Trophy, value: badges, label: 'Badges' },
            { icon: Check, value: `${done}/${ALL_LESSON_IDS.length}`, label: 'Lessons' },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="rounded-2xl bg-white/15 px-2 py-3 text-center min-w-[4.25rem]">
              <Icon className="h-5 w-5 mx-auto text-amber-200" />
              <p className="text-xl md:text-2xl font-extrabold">{value}</p>
              <p className="text-[11px] uppercase tracking-wide text-white/80">{label}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="relative mt-5 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" className="rounded-full" onClick={onBackToPortal}>My portal</Button>
        <Button size="sm" variant="ghost" className="rounded-full text-white hover:bg-white/15 hover:text-white" onClick={onSignOut}>
          <LogOut className="h-4 w-4 mr-1.5" /> Sign out
        </Button>
      </div>
    </section>
  );
};

// A winding path of lesson stops for one topic.
const JourneyMap = ({ module, progress, onOpen }: { module: CourseModule; progress: GameProgress; onOpen: (id: string) => void }) => {
  const theme = THEME[module.id] ?? THEME.all;
  const doneSet = new Set(progress.done);
  const nextId = module.lessons.find((l) => !doneSet.has(l.id))?.id;
  const finished = module.lessons.filter((l) => doneSet.has(l.id)).length;
  const offsets = ['sm:ml-0', 'sm:ml-10', 'sm:ml-20', 'sm:ml-10'];
  return (
    <div className="rounded-[2rem] bg-white shadow-xl overflow-hidden">
      <div className={`relative bg-gradient-to-br ${theme.grad} text-white p-6 md:p-7`}>
        <Sky />
        <div className="relative">
          <p dir="rtl" lang="ar" className="font-arabic text-3xl md:text-4xl leading-relaxed text-right">{module.arabicTitle}</p>
          <h3 className="text-2xl md:text-3xl font-extrabold">{module.title}</h3>
          <p className="text-white/90">{module.subtitle}</p>
          <div className="mt-3 flex items-center gap-3">
            <div className="h-3 flex-1 rounded-full bg-white/25 overflow-hidden">
              <div className="h-full bg-white rounded-full transition-all" style={{ width: `${(finished / module.lessons.length) * 100}%` }} />
            </div>
            <span className="text-sm font-bold">{finished}/{module.lessons.length}</span>
          </div>
        </div>
      </div>
      <div className="p-5 md:p-7 space-y-5">
        <p className="text-muted-foreground leading-relaxed">{module.intro}</p>
        <ol className="relative space-y-4">
          {module.lessons.map((lesson, i) => {
            const isDone = doneSet.has(lesson.id);
            const isNext = lesson.id === nextId;
            const stars = progress.quizBest[lesson.id] ?? 0;
            return (
              <li key={lesson.id} className={offsets[i % offsets.length]}>
                <button
                  type="button"
                  onClick={() => onOpen(lesson.id)}
                  className={`group w-full sm:w-[85%] flex items-center gap-4 rounded-3xl p-3 pr-4 text-left transition hover:-translate-y-0.5 hover:shadow-lg ${isNext ? `${theme.soft} ring-4 ${theme.ring}` : 'bg-slate-50'}`}
                >
                  <span
                    className={`h-16 w-16 shrink-0 rounded-full grid place-items-center text-2xl font-extrabold text-white shadow-md ${
                      isDone ? 'bg-gradient-to-br from-amber-400 to-yellow-500' : isNext ? `${theme.node} motion-safe:animate-soft-bounce` : 'bg-slate-300'
                    }`}
                  >
                    {isDone ? <Star className="h-8 w-8 fill-white" /> : i + 1}
                  </span>
                  <span className="flex-1 min-w-0">
                    {isNext && <span className={`text-xs font-extrabold uppercase tracking-wide ${theme.text}`}>{finished === 0 ? 'Start here' : 'Up next'}</span>}
                    {STEP_LESSON_IDS.includes(lesson.id) && (
                      <span className="block text-xs font-bold uppercase tracking-wide text-amber-600">
                        Week {COURSE.findIndex((m) => m.id === module.id) + 1} · Day {i + 1}
                      </span>
                    )}
                    <span className="block font-extrabold text-lg leading-snug">{lesson.title}</span>
                    <Stars count={stars} size="h-4 w-4" />
                  </span>
                  <ArrowRight className="h-5 w-5 text-slate-400 group-hover:translate-x-1 transition" />
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
};

const GameCard = ({ game, index, best, onPlay }: { game: Game; index: number; best: number | undefined; onPlay: () => void }) => {
  const Icon = GAME_ICONS[game.kind];
  const played = best !== undefined;
  return (
    <button
      type="button"
      onClick={onPlay}
      className={`relative overflow-hidden text-left rounded-3xl p-5 text-white shadow-lg bg-gradient-to-br ${GAME_GRADS[index % GAME_GRADS.length]} transition hover:-translate-y-1 hover:shadow-2xl active:scale-95`}
    >
      <Icon className="absolute -right-3 -bottom-3 h-24 w-24 text-white/15" />
      <Icon className="h-8 w-8 mb-2" />
      <p className="text-xl font-extrabold leading-tight">{game.title}</p>
      <p className="text-sm text-white/85 mt-1 line-clamp-2">{game.intro}</p>
      <div className="mt-3 flex items-center justify-between">
        {isScoreGame(game.id) ? (
          <span className="text-sm font-bold">{played ? `Best: ${best} right` : 'New!'}</span>
        ) : played ? (
          <span className="rounded-full bg-white/90 px-2 py-0.5"><Stars count={best ?? 0} size="h-4 w-4" /></span>
        ) : (
          <span className="rounded-full bg-white/25 px-2 py-0.5 text-xs font-bold">New!</span>
        )}
        <span className="rounded-full bg-white text-slate-800 px-3 py-1 text-sm font-extrabold">Play</span>
      </div>
    </button>
  );
};

const BadgeTile = ({ badge }: { badge: BadgeInfo }) => {
  const Icon = BADGE_ICONS[badge.id] ?? Trophy;
  return (
    <div className={`rounded-3xl p-4 text-center transition ${badge.earned ? 'bg-gradient-to-br from-amber-100 to-yellow-50 ring-2 ring-amber-300 shadow-md' : 'bg-slate-100'}`}>
      <div className={`mx-auto h-14 w-14 rounded-full grid place-items-center mb-2 ${badge.earned ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow' : 'bg-slate-200 text-slate-400'}`}>
        {badge.earned ? <Icon className="h-7 w-7" /> : <Lock className="h-6 w-6" />}
      </div>
      <p className={`font-extrabold leading-tight ${badge.earned ? '' : 'text-slate-500'}`}>{badge.title}</p>
      <p className="text-xs text-muted-foreground mt-1">{badge.how}</p>
    </div>
  );
};

const WorkshopInfo = () => (
  <div className="rounded-[2rem] bg-white shadow-md p-5 md:p-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
    {[
      { icon: CalendarDays, label: 'Dates', value: WORKSHOP.dates, colour: 'bg-sky-100 text-sky-700' },
      { icon: Clock, label: 'When', value: WORKSHOP.schedule, colour: 'bg-violet-100 text-violet-700' },
      { icon: GraduationCap, label: 'Teacher', value: `${WORKSHOP.teacher} (${WORKSHOP.teacherNote})`, colour: 'bg-emerald-100 text-emerald-700' },
      { icon: MapPin, label: 'Where', value: WORKSHOP.location, colour: 'bg-amber-100 text-amber-700' },
    ].map(({ icon: Icon, label, value, colour }) => (
      <div key={label} className="flex gap-3">
        <span className={`h-10 w-10 shrink-0 rounded-2xl grid place-items-center ${colour}`}><Icon className="h-5 w-5" /></span>
        <div><p className="text-muted-foreground">{label}</p><p className="font-semibold">{value}</p></div>
      </div>
    ))}
  </div>
);

// ---------------------------------------------------------------------------
// Lesson page
// ---------------------------------------------------------------------------

const LessonView = ({
  module, lesson, progress, quizOpen, onStartQuiz, onCloseQuiz, onCorrect, onQuizDone, onSetDone, onOpen, onHome,
}: {
  module: CourseModule; lesson: Lesson; progress: GameProgress; quizOpen: boolean;
  onStartQuiz: () => void; onCloseQuiz: () => void; onCorrect: (i: number) => void; onQuizDone: (stars: number) => void;
  onSetDone: (v: boolean) => void; onOpen: (id: string) => void; onHome: () => void;
}) => {
  const theme = THEME[module.id] ?? THEME.all;
  const order = ALL_LESSON_IDS.indexOf(lesson.id);
  const prevId = order > 0 ? ALL_LESSON_IDS[order - 1] : null;
  const nextId = order < ALL_LESSON_IDS.length - 1 ? ALL_LESSON_IDS[order + 1] : null;
  const indexInModule = module.lessons.indexOf(lesson);
  const isDone = progress.done.includes(lesson.id);
  const stars = progress.quizBest[lesson.id] ?? 0;
  const [burst, setBurst] = useState(0);
  const quizRef = useRef<HTMLDivElement>(null);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [lesson.id]);
  useEffect(() => { if (quizOpen) quizRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [quizOpen]);

  const finish = () => {
    if (!isDone) setBurst((b) => b + 1);
    onSetDone(!isDone);
  };

  return (
    <article className="max-w-3xl mx-auto space-y-8">
      <Confetti burst={burst} />
      <button type="button" onClick={onHome} className="inline-flex items-center gap-2 rounded-full bg-white shadow px-4 py-2 text-sm font-bold text-violet-700 hover:shadow-md">
        <ArrowLeft className="h-4 w-4" /> Back to my map
      </button>

      <header className={`relative overflow-hidden rounded-[2rem] bg-gradient-to-br ${theme.grad} text-white p-6 md:p-8 shadow-xl`}>
        <Sky />
        <div className="relative space-y-2">
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-full bg-white/25 px-3 py-1">{module.title}</span>
            <span className="rounded-full bg-white/25 px-3 py-1">Stop {indexInModule + 1} of {module.lessons.length}</span>
            {isDone && <span className="rounded-full bg-white text-emerald-700 px-3 py-1 inline-flex items-center gap-1"><Check className="h-3 w-3" /> Finished</span>}
          </div>
          {lesson.arabicTitle && <p dir="rtl" lang="ar" className="font-arabic text-3xl md:text-4xl text-right leading-relaxed">{lesson.arabicTitle}</p>}
          <h2 className="text-3xl md:text-4xl font-extrabold">{lesson.title}</h2>
          <p className="text-lg text-white/90">{lesson.summary}</p>
        </div>
      </header>

      <section className="rounded-[2rem] bg-white shadow-md p-6 space-y-4">
        <SectionTitle icon={BookOpen} colour={theme.text}>What we learn</SectionTitle>
        <ul className="space-y-3">
          {lesson.points.map((p) => (
            <li key={p} className="flex gap-3 leading-relaxed text-lg">
              <Star className="h-5 w-5 text-amber-400 fill-amber-400 mt-1 shrink-0" /><span>{p}</span>
            </li>
          ))}
        </ul>
      </section>

      {lesson.steps && (
        <section className="space-y-4">
          <SectionTitle icon={Footprints} colour="text-sky-600">Step by step</SectionTitle>
          <ol className="grid sm:grid-cols-2 gap-3">
            {lesson.steps.map((s, i) => (
              <li key={s.title} className="flex gap-3 rounded-3xl bg-white shadow p-4">
                <span className={`w-10 h-10 rounded-full ${theme.node} text-white text-lg font-extrabold grid place-items-center shrink-0`}>{i + 1}</span>
                <span><span className="font-extrabold block">{s.title}</span><span className="text-sm text-muted-foreground">{s.text}</span></span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="space-y-4">
        <SectionTitle icon={ScrollText} colour="text-sky-600">From the Qur’an and Sunnah</SectionTitle>
        <div className="space-y-4">{lesson.quotes.map((q) => <QuoteCard key={q.source + q.english} quote={q} />)}</div>
      </section>

      <div className="rounded-[2rem] bg-gradient-to-br from-yellow-200 to-amber-200 p-6 flex gap-4 shadow-md">
        <span className="h-12 w-12 rounded-full bg-white grid place-items-center shrink-0"><Lightbulb className="h-7 w-7 text-amber-500" /></span>
        <div><p className="text-xl font-extrabold">Remember!</p><p className="text-lg">{lesson.remember}</p></div>
      </div>

      <div ref={quizRef} className="scroll-mt-24 rounded-[2rem] bg-white shadow-xl p-6 md:p-8 border-4 border-violet-200">
        {quizOpen ? (
          <QuizRun
            key={lesson.id}
            lessonId={lesson.id}
            questions={lesson.quiz}
            onCorrect={onCorrect}
            onFinish={onQuizDone}
            onBack={onCloseQuiz}
          />
        ) : (
          <div className="flex flex-col md:flex-row md:items-center gap-5">
            <span className="h-20 w-20 rounded-3xl bg-gradient-to-br from-violet-500 to-fuchsia-500 grid place-items-center shrink-0 shadow-lg motion-safe:animate-soft-bounce">
              <Zap className="h-10 w-10 text-white" />
            </span>
            <div className="flex-1">
              <p className="text-2xl font-extrabold">Quiz time!</p>
              <p className="text-muted-foreground">{lesson.quiz.length} questions. Win up to 3 stars, and {XP.correct} XP for each right answer.</p>
              <div className="mt-1"><Stars count={stars} /></div>
            </div>
            <Button size="lg" className="rounded-full text-lg px-8 bg-violet-600 hover:bg-violet-700" onClick={onStartQuiz}>
              {stars > 0 ? 'Play again' : 'Start the quiz'}
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <Button
          size="lg"
          onClick={finish}
          className={`rounded-full text-lg px-6 ${isDone ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' : 'bg-emerald-500 hover:bg-emerald-600 text-white'}`}
        >
          <Check className="h-5 w-5 mr-2" />
          {isDone ? 'Finished!' : `I finished this lesson (+${XP.lessonDone} XP)`}
        </Button>
        <div className="flex gap-2">
          {prevId && <Button variant="outline" className="rounded-full" onClick={() => onOpen(prevId)}><ArrowLeft className="h-4 w-4 mr-1" />Back</Button>}
          {nextId
            ? <Button className="rounded-full" onClick={() => onOpen(nextId)}>Next stop<ArrowRight className="h-4 w-4 ml-1" /></Button>
            : <Button className="rounded-full" onClick={onHome}>Back to my map<ArrowRight className="h-4 w-4 ml-1" /></Button>}
        </div>
      </div>
    </article>
  );
};

// ---------------------------------------------------------------------------
// Game page
// ---------------------------------------------------------------------------

const GameView = ({ game, best, onResult, onBack }: { game: Game; best: number | undefined; onResult: (b: number) => void; onBack: () => void }) => {
  const index = GAMES.indexOf(game);
  const Icon = GAME_ICONS[game.kind];
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [game.id]);
  return (
    <article className="max-w-3xl mx-auto space-y-6">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 rounded-full bg-white shadow px-4 py-2 text-sm font-bold text-violet-700 hover:shadow-md">
        <ArrowLeft className="h-4 w-4" /> All games
      </button>
      <header className={`relative overflow-hidden rounded-[2rem] bg-gradient-to-br ${GAME_GRADS[index % GAME_GRADS.length]} text-white p-6 md:p-8 shadow-xl`}>
        <Sky />
        <div className="relative flex items-center gap-4">
          <span className="h-16 w-16 rounded-2xl bg-white/20 grid place-items-center shrink-0"><Icon className="h-9 w-9" /></span>
          <div>
            <h2 className="text-3xl font-extrabold">{game.title}</h2>
            <p className="text-white/90">{game.intro}</p>
            {best !== undefined && (
              <p className="text-sm font-bold mt-1 flex items-center gap-2">
                Your best:{' '}
                {isScoreGame(game.id) ? `${best} right (${scoreStars(game.id, best)} stars)` : <span className="rounded-full bg-white/90 px-2 py-0.5"><Stars count={best} size="h-4 w-4" /></span>}
              </p>
            )}
          </div>
        </div>
      </header>
      <div className="rounded-[2rem] bg-white shadow-xl p-5 md:p-8">
        <GamePlayer game={game} onResult={onResult} onBack={onBack} />
      </div>
    </article>
  );
};

// ---------------------------------------------------------------------------
// Course home
// ---------------------------------------------------------------------------

const CourseView = ({ progressKey, greetingName, isAdmin, onSignOut, onBackToPortal }: Props) => {
  const [params, setParams] = useSearchParams();
  const { progress, markCorrect, setDone, recordQuiz, recordGame } = useCourseProgress(progressKey);
  const lessonId = params.get('lesson');
  const gameId = params.get('game');
  const dayId = params.get('day');
  const dayPart = Number(params.get('part') ?? 0) || 0;
  const quizOpen = params.get('quiz') === '1';

  // Celebrate when the child moves up a level.
  const xp = totalXp(progress);
  const { index: levelIndex, current: { name: levelName } } = levelFor(xp);
  const lastLevel = useRef(levelIndex);
  const [levelUp, setLevelUp] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  useEffect(() => {
    if (levelIndex > lastLevel.current) {
      setLevelUp(levelName);
      setBurst((b) => b + 1);
    }
    lastLevel.current = levelIndex;
  }, [levelIndex, levelName]);
  useEffect(() => {
    if (!levelUp) return;
    const t = window.setTimeout(() => setLevelUp(null), 3500);
    return () => window.clearTimeout(t);
  }, [levelUp]);

  const found = useMemo(() => {
    const module = lessonId ? moduleOf(lessonId) : undefined;
    const lesson = module?.lessons.find((l) => l.id === lessonId);
    return module && lesson ? { module, lesson } : null;
  }, [lessonId]);
  const game = GAMES.find((g) => g.id === gameId);
  const day = DAYS.find((d) => d.id === dayId);

  const openLesson = (id: string) => setParams({ lesson: id });
  const openGame = (id: string) => setParams({ game: id });
  const home = (section?: string) => {
    setParams({});
    if (section) window.setTimeout(() => document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  // Students see only today's lesson (by the date in Melbourne).
  if (!isAdmin) {
    const today = todaysDay();
    return (
      <>
        <Confetti burst={burst} />
        {levelUp && (
          <div role="status" className="fixed inset-x-0 top-24 z-50 flex justify-center px-4 pointer-events-none">
            <div className="rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white px-6 py-3 text-lg font-extrabold shadow-2xl motion-safe:animate-pop flex items-center gap-2">
              <Crown className="h-6 w-6" /> Level up! You reached {levelUp}
            </div>
          </div>
        )}
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2rem] bg-white shadow-md px-5 py-4">
            <div>
              <p className="font-extrabold text-lg">Assalamu alaikum{greetingName ? `, ${greetingName}` : ''}!</p>
              <p className="text-sm text-muted-foreground inline-flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-amber-500" /> {xp} XP · Level {levelIndex + 1}: {levelName}
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="rounded-full" onClick={onBackToPortal}>My portal</Button>
              <Button size="sm" variant="ghost" className="rounded-full" onClick={onSignOut}><LogOut className="h-4 w-4 mr-1.5" /> Sign out</Button>
            </div>
          </div>
          {today ? (
            <DayView
              day={today}
              part={Math.max(0, Math.min(dayPart, today.parts.length))}
              progress={progress}
              showHome={false}
              onPart={(n) => setParams({ part: String(Math.max(0, Math.min(n, today.parts.length))) })}
              onHome={() => setParams({ part: '0' })}
              onMemorised={(key) => recordGame(key, 3)}
              onActivity={(id, best) => recordGame(id, best)}
              onCorrect={(i) => markCorrect(`${today.id}-review`, i)}
              onReview={(stars) => recordQuiz(`${today.id}-review`, stars)}
            />
          ) : (
            <div className="rounded-[2rem] bg-white shadow-xl p-8 text-center space-y-3">
              <CalendarDays className="h-12 w-12 mx-auto text-emerald-600" />
              <h2 className="text-2xl font-extrabold">No lesson for today yet</h2>
              <p className="text-muted-foreground">Today’s lesson will appear here when your teacher sets it. Please check again later.</p>
            </div>
          )}
        </div>
      </>
    );
  }

  let page: React.ReactNode;
  if (day) {
    page = (
      <DayView
        day={day}
        part={Math.max(0, Math.min(dayPart, day.parts.length))}
        progress={progress}
        onPart={(n) => setParams({ day: day.id, part: String(Math.max(0, Math.min(n, day.parts.length))) })}
        onHome={() => home()}
        onMemorised={(key) => recordGame(key, 3)}
        onActivity={(id, best) => recordGame(id, best)}
        onCorrect={(i) => markCorrect(`${day.id}-review`, i)}
        onReview={(stars) => recordQuiz(`${day.id}-review`, stars)}
      />
    );
  } else if (found && STEP_LESSON_IDS.includes(found.lesson.id)) {
    // Week/Day pilot: the lesson taught through seven short steps.
    page = (
      <StepLesson
        module={found.module}
        lesson={found.lesson}
        progress={progress}
        onCorrect={(i) => markCorrect(found.lesson.id, i)}
        onQuizDone={(stars) => recordQuiz(found.lesson.id, stars)}
        onSetDone={(v) => setDone(found.lesson.id, v)}
        onHome={() => home('journey')}
      />
    );
  } else if (found) {
    page = (
      <LessonView
        module={found.module}
        lesson={found.lesson}
        progress={progress}
        quizOpen={quizOpen}
        onStartQuiz={() => setParams({ lesson: found.lesson.id, quiz: '1' })}
        onCloseQuiz={() => setParams({ lesson: found.lesson.id })}
        onCorrect={(i) => markCorrect(found.lesson.id, i)}
        onQuizDone={(stars) => recordQuiz(found.lesson.id, stars)}
        onSetDone={(v) => setDone(found.lesson.id, v)}
        onOpen={openLesson}
        onHome={() => home('journey')}
      />
    );
  } else if (game) {
    page = <GameView game={game} best={progress.games[game.id]} onResult={(b) => recordGame(game.id, b)} onBack={() => home('games')} />;
  } else {
    const badges = badgesFor(progress);
    page = (
      <div className="space-y-12">
        <PlayerCard progress={progress} greetingName={greetingName} isAdmin={isAdmin} onBackToPortal={onBackToPortal} onSignOut={onSignOut} />

        <Minimisable id="course-today" title="Today’s lesson">
        <section aria-label="Daily lessons" className="space-y-4">
          <p className="text-sm text-muted-foreground">Admin view: students who sign in see only the lesson set for today’s date (Melbourne time), not the map, games or badges.</p>
          {DAYS.map((d) => {
            const { done, total } = dayProgress(d, progress);
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setParams({ day: d.id, part: '0' })}
                className="relative w-full overflow-hidden text-left rounded-[2rem] bg-gradient-to-br from-emerald-700 to-emerald-900 text-white shadow-xl p-6 md:p-7 transition hover:-translate-y-0.5 hover:shadow-2xl"
              >
                <Sky />
                <div className="relative flex flex-col md:flex-row md:items-center gap-4">
                  <span className="h-16 w-16 shrink-0 rounded-2xl bg-amber-400 text-emerald-950 grid place-items-center shadow motion-safe:animate-soft-bounce">
                    <ScrollText className="h-8 w-8" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-extrabold uppercase tracking-wider text-amber-200">{todaysDay()?.id === d.id ? 'Today’s lesson' : d.date} · Week {d.week}, Day {d.day}</span>
                    <span className="block text-2xl md:text-3xl font-extrabold">{d.title}</span>
                    <span className="block text-white/85">{d.parts.length} short texts to memorise, each with its own activity, then a review quiz.</span>
                    <span className="mt-2 flex items-center gap-3">
                      <span className="h-3 w-40 rounded-full bg-white/20 overflow-hidden"><span className="block h-full bg-amber-300" style={{ width: `${(done / total) * 100}%` }} /></span>
                      <span className="text-sm font-bold">{done}/{total}</span>
                    </span>
                  </span>
                  <span className="rounded-full bg-white text-emerald-900 px-5 py-2 font-extrabold self-start md:self-center">{done === 0 ? 'Start' : done === total ? 'Review' : 'Carry on'}</span>
                </div>
              </button>
            );
          })}
        </section>
        </Minimisable>

        <nav className="flex flex-wrap justify-center gap-3" aria-label="Course sections">
          {[
            { id: 'journey', label: 'My map', icon: Compass, cls: 'bg-emerald-500' },
            { id: 'games', label: 'Games', icon: Gamepad2, cls: 'bg-sky-500' },
            { id: 'badges', label: 'Badges', icon: Trophy, cls: 'bg-amber-500' },
          ].map(({ id, label, icon: Icon, cls }) => (
            <button
              key={id}
              type="button"
              onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })}
              className={`${cls} text-white rounded-full px-5 py-2.5 font-extrabold shadow-md inline-flex items-center gap-2 hover:brightness-110`}
            >
              <Icon className="h-5 w-5" /> {label}
            </button>
          ))}
        </nav>

        <Minimisable id="course-map" title="My learning map" className="scroll-mt-24">
        <section id="journey" className="scroll-mt-24 space-y-6">
          <SectionTitle icon={Compass} colour="text-emerald-600">My learning map</SectionTitle>
          <div className="grid lg:grid-cols-2 gap-8 items-start">
            {COURSE.map((m) => <JourneyMap key={m.id} module={m} progress={progress} onOpen={openLesson} />)}
          </div>
        </section>
        </Minimisable>

        <Minimisable id="course-games" title="Game zone">
        <section id="games" className="scroll-mt-24 space-y-6">
          <SectionTitle icon={Gamepad2} colour="text-sky-600">Game zone</SectionTitle>
          <p className="text-muted-foreground -mt-3">Play to practise what you learned. Every star gives you {XP.perStar} XP.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {GAMES.map((g, i) => <GameCard key={g.id} game={g} index={i} best={progress.games[g.id]} onPlay={() => openGame(g.id)} />)}
          </div>
        </section>
        </Minimisable>

        <Minimisable id="course-badges" title="My badges">
        <section id="badges" className="scroll-mt-24 space-y-6">
          <SectionTitle icon={Trophy} colour="text-amber-500">My badges</SectionTitle>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {badges.map((b) => <BadgeTile key={b.id} badge={b} />)}
          </div>
        </section>
        </Minimisable>

        <WorkshopInfo />
        <p className="text-center text-sm text-muted-foreground">
          Your points, stars and badges are saved on this device only, and other students can't see them. Your teacher’s explanation in class always comes first.
        </p>
      </div>
    );
  }

  return (
    <>
      <Confetti burst={burst} />
      {levelUp && (
        <div role="status" className="fixed inset-x-0 top-24 z-50 flex justify-center px-4 pointer-events-none">
          <div className="rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white px-6 py-3 text-lg font-extrabold shadow-2xl motion-safe:animate-pop flex items-center gap-2">
            <Crown className="h-6 w-6" /> Level up! You reached {levelUp}
          </div>
        </div>
      )}
      {page}
    </>
  );
};

export default CourseView;
