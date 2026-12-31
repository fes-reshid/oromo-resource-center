import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, HeartHandshake, LogOut, Star, Trophy, UserRound, type LucideIcon } from 'lucide-react';
import type { CoursePart } from '@/content/course-plan';
import type { Topic } from '@/content/course-topics';
import type { CourseId } from '@/lib/course/record';
import { ClosedNote, ClosedPicture } from './Closed';
import { StarMedal } from './CourseArt';
import { Stars } from './games';
import { SaveNote, SaveText } from './SaveNote';
import { Horizon, SCENES } from './TopicScenery';
import { challengeDone, lessonDone, topicDone } from './topicProgress';
import type { GameProgress } from './useCourseProgress';
import type { DailyTask } from './useToday';

// The pieces that every course home is made of. Each course brings its own artwork and words.

export interface Place { course?: CourseId; topic?: string; part?: string; text?: string; play?: string } // course: only to go from one course to another
export interface Stat { icon: LucideIcon; value: string; label: string }
export interface Task { id: DailyTask; title: string; text: string; to: Place }
export interface Badge { title: string; how: string; icon: LucideIcon; won: boolean }

const PILL = 'inline-flex items-center gap-1.5 rounded-full bg-[#fffdf6] px-3.5 py-2 text-sm font-bold text-emerald-900 shadow transition hover:shadow-lg';

const Today = ({ tasks, today, onOpen }: { tasks: Task[]; today: DailyTask[]; onOpen: (to: Place) => void }) => {
  const all = tasks.every((t) => today.includes(t.id));
  return (
    <section aria-label="Do these three today" className="orc-pattern border-t-[3px] border-amber-300 bg-emerald-950 lg:flex">
      <h2 className="px-3 pt-2.5 text-center font-bold text-amber-200 lg:grid lg:w-40 lg:shrink-0 lg:place-items-center lg:py-2.5">{all ? 'Masha’Allah! All three are done today.' : 'Do these three today'}</h2>
      <ol className="grid flex-1 grid-cols-3 divide-x divide-amber-300/30 lg:border-l lg:border-amber-300/30">
        {tasks.map(({ id, title, text, to }, i) => {
          const done = today.includes(id);
          return (
            <li key={id}>
              <button type="button" onClick={() => onOpen(to)} className="group flex h-full w-full flex-col items-center gap-1 px-1.5 pb-3 pt-2 text-center transition hover:bg-white/10 lg:flex-row lg:gap-3 lg:px-4 lg:py-2.5 lg:text-left">
                <StarMedal size="h-12 w-12">{done ? <Check className="h-5 w-5" strokeWidth={4} aria-label="Done" /> : <b className="text-lg">{i + 1}</b>}</StarMedal>
                <span className="min-w-0 flex-1">
                  <span className="block font-marcellus text-lg leading-tight sm:text-xl">{title}</span>
                  <span className="sr-only sm:not-sr-only sm:block sm:text-sm sm:leading-snug sm:text-emerald-50">{text}</span>
                </span>
                <ArrowRight aria-hidden className="hidden h-5 w-5 shrink-0 text-amber-300 transition group-hover:translate-x-0.5 lg:block" />
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

/** The top of a course: who is learning, and three small things to do today. It is short, so the lessons show straight away. */
export const HomeHero = ({ title, line, art, greetingName, isAdmin, stats, tasks, today, onOpen, onBackToPortal, onSignOut }: {
  title: string; line: string; art: ReactNode; greetingName: string; isAdmin: boolean; stats: Stat[]; tasks: Task[]; today: DailyTask[];
  onOpen: (to: Place) => void; onBackToPortal: () => void; onSignOut: () => void;
}) => (
  <div>
    <header className="overflow-hidden rounded-[2rem] border-[3px] border-amber-300 bg-emerald-950 text-white shadow-2xl">
      <div className="relative overflow-hidden">
        {art}
        <div className="relative flex min-h-[12.5rem] flex-col justify-between gap-3 p-4 sm:p-5 lg:min-h-[11.5rem] lg:flex-row-reverse lg:items-start lg:px-8">
          <div className="flex shrink-0 justify-between gap-2">
            <button type="button" className={PILL} onClick={onBackToPortal}><UserRound aria-hidden className="h-4 w-4" />My portal</button>
            <button type="button" className={PILL} onClick={onSignOut}><LogOut aria-hidden className="h-4 w-4" />Sign out</button>
          </div>
          <div className="max-w-[60%] sm:max-w-[55%] lg:self-center">
            <p className="font-semibold leading-snug text-amber-200 md:text-lg">{isAdmin ? 'Teacher view' : `Assalamu alaikum${greetingName ? `, ${greetingName}` : ''}!`}</p>
            <h1 className="font-marcellus text-[1.75rem] leading-[1.12] sm:text-4xl lg:text-5xl">{title}</h1>
            <p className="mt-0.5 hidden font-bold text-amber-200 sm:block">{line}</p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold">
              {stats.map(({ icon: Icon, value, label }, i) => (
                <li key={label} className={`items-center gap-1.5 ${i > 1 ? 'hidden lg:inline-flex' : 'inline-flex'}`}><Icon aria-hidden className="h-4 w-4 shrink-0 text-amber-300" /><span>{value}{label === 'my level' ? <span className="sr-only"> is my level</span> : ` ${label}`}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <Today tasks={tasks} today={today} onOpen={onOpen} />
    </header>
    <SaveNote />
  </div>
);

/** One part of the course: its number, its name and its cards. */
export const PartSection = ({ part, cards, below }: { part: CoursePart; cards: ReactNode[]; below?: ReactNode }) => (
  <section aria-label={`Part ${part.number}: ${part.title}`} className="space-y-4">
    <header className="flex items-center gap-4">
      <StarMedal size="h-16 w-16"><b className="text-2xl">{part.number}</b></StarMedal>
      <div>
        <p className="text-sm font-bold text-amber-800">Part {part.number}</p>
        <h2 className="font-marcellus text-3xl leading-tight text-emerald-950">{part.title}</h2>
        <p className="text-slate-700">{part.blurb}</p>
      </div>
    </header>
    {/* Two cards fit beside each other on a tablet, so the first of three has a row of its own there. */}
    <div className={`grid gap-4 sm:grid-cols-2 ${cards.length === 3 ? 'lg:grid-cols-3' : ''}`}>
      {cards.map((card, i) => <div key={i} className={cards.length === 3 && i === 0 ? 'sm:col-span-2 lg:col-span-1' : ''}>{card}</div>)}
    </div>
    {below}
  </section>
);

// A card has its picture above the words, or beside them where it fills the whole row.
const CARD_SHAPES = {
  tall: { card: '', picture: '' },
  wide: { card: 'sm:flex-row', picture: 'sm:h-44 sm:w-1/2' },
  wideOnTablet: { card: 'sm:flex-row lg:flex-col', picture: 'sm:h-44 sm:w-1/2 lg:h-40 lg:w-full' },
};
export type CardShape = keyof typeof CARD_SHAPES;

const ACTION = 'inline-flex shrink-0 items-center gap-1 rounded-full px-4 py-2 text-sm font-bold';
export const Go = ({ children }: { children: ReactNode }) => <span className={`${ACTION} bg-emerald-700 text-white`}>{children}<ArrowRight aria-hidden className="h-4 w-4" /></span>;

/** A picture, a title, a line of text and what to do. ‘sky’ is the background of the picture. */
export const PictureCard = ({ picture, sky, tag, title, text, foot, action, shape = 'tall', onOpen }: {
  picture: ReactNode; sky: string; tag?: string; title: string; text: string; foot: ReactNode; action: ReactNode; shape?: CardShape; onOpen: () => void;
}) => (
  <button type="button" onClick={onOpen} className={`flex h-full w-full flex-col overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] text-left shadow-lg transition hover:-translate-y-1 hover:shadow-2xl ${CARD_SHAPES[shape].card}`}>
    <span className={`relative block h-40 w-full shrink-0 overflow-hidden ${CARD_SHAPES[shape].picture} ${sky}`}>{picture}</span>
    <span className="flex w-full flex-1 flex-col p-4">
      {tag && <span className="mb-1 w-fit rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-950">{tag}</span>}
      <span className="block font-marcellus text-2xl leading-tight text-emerald-950">{title}</span>
      <span className="block text-slate-700">{text}</span>
      <span className="mt-auto flex items-center justify-between gap-3 pt-4">{foot}{action}</span>
    </span>
  </button>
);

export const ArabicTag = ({ children }: { children: string }) => (
  <span dir="rtl" lang="ar" className="absolute bottom-2.5 right-3 rounded-2xl border-2 border-amber-300 bg-[#fffdf6]/95 px-3 font-arabic text-xl leading-[1.9] text-amber-800 shadow">{children}</span>
);

/** ‘after’ is the topic that has to be finished before this one opens. */
export const TopicCard = ({ topic, after, progress, onOpen, shape }: { topic: Topic; after?: Topic; progress: GameProgress; onOpen: () => void; shape?: CardShape }) => {
  const done = topic.lessons.filter((l) => lessonDone(l, progress)).length;
  return (
    <PictureCard
      shape={shape}
      sky={`bg-gradient-to-b ${SCENES[topic.scene].sky}`}
      picture={<><Horizon scene={topic.scene} />{after && <ClosedPicture />}<ArabicTag>{topic.arabicTitle}</ArabicTag></>}
      title={topic.title}
      text={topic.blurb}
      onOpen={onOpen}
      foot={after ? <ClosedNote after={after} /> : (
        <span>
          <span aria-hidden className="flex gap-1.5">
            {topic.lessons.map((l) => <span key={l.id} className={`h-3 w-3 rounded-full ${lessonDone(l, progress) ? 'bg-amber-500' : 'bg-emerald-100 ring-1 ring-emerald-200'}`} />)}
            <Trophy className={`-mt-0.5 h-4 w-4 ${challengeDone(topic, progress) ? 'text-amber-500' : 'text-emerald-300'}`} />
          </span>
          <span className="mt-1 block text-sm font-semibold text-slate-700">{done} of {topic.lessons.length} lessons</span>
        </span>
      )}
      action={after ? null : topicDone(topic, progress)
        ? <span className={`${ACTION} bg-amber-400 text-amber-950`}><Star aria-hidden className="h-4 w-4 fill-current" />Finished</span>
        : <Go>{done ? 'Continue' : 'Start'}</Go>}
    />
  );
};

export const FinalCard = ({ best, after, questions, onOpen }: { best: number; after?: Topic; questions: number; onOpen: () => void }) => (
  <PictureCard
    sky="bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700"
    picture={(
      <span aria-hidden className="grid h-full place-items-center">
        <span className="orc-pattern absolute inset-0" />
        {after ? <ClosedPicture /> : <StarMedal size="h-28 w-28"><Trophy className="h-10 w-10" /></StarMedal>}
      </span>
    )}
    title="The final challenge"
    text={`${questions} questions from the whole course.`}
    onOpen={onOpen}
    foot={after ? <ClosedNote after={after} /> : <Stars count={best} />}
    action={after ? null : <Go>Begin</Go>}
  />
);

/** The way to the texts, with how much is known by heart. */
export const ByHeartBand = ({ text, known, total, icon: Icon, onOpen }: { text: string; known: number; total: number; icon: LucideIcon; onOpen: () => void }) => (
  <button type="button" onClick={onOpen} className="relative flex w-full flex-wrap items-center gap-4 overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-700 p-5 text-left text-white shadow-lg transition hover:-translate-y-0.5 md:flex-nowrap md:p-7">
    <span aria-hidden className="orc-pattern absolute inset-0" />
    <StarMedal size="h-20 w-20"><Icon className="h-7 w-7" /></StarMedal>
    <span className="relative min-w-0 flex-1 basis-52">
      <span className="block font-marcellus text-2xl md:text-3xl">Learn it by heart</span>
      <span className="block text-emerald-50">{text}</span>
      <span className="mt-3 block h-3 overflow-hidden rounded-full bg-white/25"><span className="block h-full rounded-full bg-amber-400" style={{ width: `${(known / total) * 100}%` }} /></span>
      <span className="mt-1 block text-sm font-bold">{known} of {total} lines by heart</span>
    </span>
    <span className="relative inline-flex w-full items-center justify-center gap-1 rounded-full bg-amber-400 px-5 py-2.5 font-bold text-amber-950 md:w-auto">Open<ArrowRight aria-hidden className="h-5 w-5" /></span>
  </button>
);

export const StarsAndBadges = ({ stats, badges, isAdmin }: { stats: Stat[]; badges: Badge[]; isAdmin: boolean }) => (
  <>
    <section aria-label="My stars and badges" className="rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] p-5 shadow-xl md:p-7">
      <h2 className="text-center font-marcellus text-2xl text-emerald-950 md:text-3xl">My stars and badges</h2>
      <dl className="mx-auto mt-4 grid max-w-2xl grid-cols-4 divide-x divide-amber-300 rounded-3xl border-2 border-amber-200 bg-white py-3">
        {stats.map(({ icon: Icon, value, label }) => (
          <div key={label} className="flex flex-col items-center px-1 text-center">
            <Icon aria-hidden className="h-5 w-5 text-amber-600" />
            <dd className="mt-0.5 text-base font-extrabold leading-tight text-emerald-950 sm:text-xl">{value}</dd>
            <dt className="text-xs leading-tight text-slate-700 sm:text-sm">{label}</dt>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-center font-semibold text-slate-700">{badges.filter((b) => b.won).length} of {badges.length} badges won</p>
      <ul className="mt-5 flex flex-wrap justify-center gap-y-5">
        {badges.map(({ title, how, icon: Icon, won: has }) => (
          <li key={title} className="flex w-1/3 flex-col items-center px-1 text-center sm:w-1/4 lg:w-1/6">
            <StarMedal size="h-20 w-20" dim={!has}><Icon className="h-7 w-7" /></StarMedal>
            <span className="mt-1 text-sm font-extrabold leading-tight text-slate-900">{title}<span className="sr-only">{has ? ' (won)' : ' (not won yet)'}</span></span>
            <span className="text-xs text-slate-700">{how}</span>
          </li>
        ))}
      </ul>
      {!isAdmin && <Link to="/students?show=portal#family" className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-full bg-emerald-700 px-6 py-3 text-lg font-bold text-white shadow transition hover:bg-emerald-800"><HeartHandshake aria-hidden className="h-6 w-6 text-amber-200" />Show my family</Link>}
    </section>
    <p className="text-center text-sm text-muted-foreground"><SaveText /> Your teacher’s explanation in class always comes first.</p>
  </>
);
