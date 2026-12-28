import {
  ArrowRight, BookHeart, BookOpen, Check, Compass, Crown, GraduationCap, Lamp, Leaf, Lock, LogOut, Moon, Sparkles, Sprout, Star, Sun, Trophy, UserRound, type LucideIcon,
} from 'lucide-react';
import { PASSAGES, SALAH_LINES } from '@/content/course-passages';
import { PARTS } from '@/content/course-plan';
import { TOPICS, type Topic } from '@/content/course-topics';
import { PRAYERS } from '@/content/salah-walk';
import { HangingLantern, HeroScene, PrayerSky, SKY, StarMedal } from './CourseArt';
import { Stars } from './games';
import { salahBadges } from './salahBadges';
import { Horizon, SCENES } from './TopicScenery';
import { FINAL_KEY, SALAH_LESSONS, challengeDone, lessonDone, nextStop, topicDone } from './topicProgress';
import { levelFor, totalStars, totalXp, type GameProgress } from './useCourseProgress';
import { isDue, type Memory } from './useMemory';
import type { DailyTask } from './useToday';

export interface Place { topic?: string; part?: string; text?: string; play?: string }

interface Props {
  greetingName: string;
  isAdmin: boolean;
  progress: GameProgress;
  memory: Memory;
  today: DailyTask[];
  onOpen: (to: Place) => void;
  onBackToPortal: () => void;
  onSignOut: () => void;
}

const LEVEL_ICONS: LucideIcon[] = [Sprout, Leaf, BookOpen, Compass, GraduationCap, Star, Sparkles, Crown, Lamp, Moon, Sun, Star]; // one for each level

interface Stat { icon: LucideIcon; value: string; label: string }

const statsOf = (progress: GameProgress, memory: Memory): Record<'stars' | 'level' | 'lessons' | 'lines', Stat> => {
  const level = levelFor(totalXp(progress));
  return {
    stars: { icon: Star, value: `${totalStars(progress)}`, label: 'stars' },
    level: { icon: LEVEL_ICONS[level.index] ?? Star, value: level.current.name, label: 'my level' },
    lessons: { icon: BookOpen, value: `${SALAH_LESSONS.filter((l) => lessonDone(l, progress)).length}/${SALAH_LESSONS.length}`, label: 'lessons' },
    lines: { icon: BookHeart, value: `${SALAH_LINES.filter((i) => memory[i.id]).length}/${SALAH_LINES.length}`, label: 'lines by heart' },
  };
};

const PILL = 'inline-flex items-center gap-1.5 rounded-full bg-[#fffdf6] px-3.5 py-2 text-sm font-bold text-emerald-900 shadow transition hover:shadow-lg';

/** The top of the course: who is learning, and three small things to do today. It is short, so the lessons show straight away. */
const Hero = ({ greetingName, isAdmin, progress, memory, today, onOpen, onBackToPortal, onSignOut }: Props) => {
  const { stars, level, lessons, lines } = statsOf(progress, memory);
  return (
    <header className="overflow-hidden rounded-[2rem] border-[3px] border-amber-300 bg-emerald-950 text-white shadow-2xl">
      <div className="relative overflow-hidden">
        <HeroScene />
        <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-emerald-950/50 to-transparent to-70%" />
        <HangingLantern drop={34} className="left-[46%] hidden xl:block" />
        <div className="relative flex min-h-[12.5rem] flex-col justify-between gap-3 p-4 sm:p-5 lg:min-h-[11.5rem] lg:flex-row-reverse lg:items-start lg:px-8">
          <div className="flex shrink-0 justify-between gap-2">
            <button type="button" className={PILL} onClick={onBackToPortal}><UserRound aria-hidden className="h-4 w-4" />My portal</button>
            <button type="button" className={PILL} onClick={onSignOut}><LogOut aria-hidden className="h-4 w-4" />Sign out</button>
          </div>
          <div className="max-w-[60%] sm:max-w-[55%] lg:self-center">
            <p className="font-semibold leading-snug text-amber-200 md:text-lg">{isAdmin ? 'Teacher view' : `Assalamu alaikum${greetingName ? `, ${greetingName}` : ''}!`}</p>
            <h1 className="font-marcellus text-[1.75rem] leading-[1.12] sm:text-4xl lg:text-5xl">The Salah Course</h1>
            <p className="mt-0.5 hidden font-bold text-amber-200 sm:block">January Workshop 2027</p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold">
              {[stars, level, lessons, lines].map(({ icon: Icon, value, label }, i) => (
                <li key={label} className={`items-center gap-1.5 ${i > 1 ? 'hidden lg:inline-flex' : 'inline-flex'}`}><Icon aria-hidden className="h-4 w-4 shrink-0 text-amber-300" /><span>{value}{label === 'my level' ? <span className="sr-only"> is my level</span> : ` ${label}`}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <Today progress={progress} memory={memory} today={today} onOpen={onOpen} />
    </header>
  );
};

const Today = ({ progress, memory, today, onOpen }: Pick<Props, 'progress' | 'memory' | 'today' | 'onOpen'>) => {
  const stop = nextStop(progress);
  const due = PASSAGES.flatMap((p) => p.items).filter((i) => isDue(memory[i.id])).length;
  const fresh = PASSAGES.find((p) => p.items.some((i) => !memory[i.id]));
  const prayer = PRAYERS.find((p) => (progress.games[`pray-${p.id}`] ?? 0) < 3) ?? PRAYERS[0];
  const tasks: { id: DailyTask; title: string; text: string; to: Place }[] = [
    { id: 'lesson', title: 'Learn', text: stop ? `${stop.title} (${stop.topic.title})` : 'You finished every lesson. Try the final challenge.', to: stop ? { topic: stop.topic.id, part: stop.part } : { part: 'final' } },
    {
      id: 'lines',
      title: 'Remember',
      text: due ? `Say ${due === 1 ? 'one line' : `${due} lines`} again from your heart` : fresh ? `Learn a new line of “${fresh.title}”` : 'Say any text you like',
      to: due ? { part: 'memorise', play: 'review' } : fresh ? { part: 'memorise', text: fresh.id, play: 'steps' } : { part: 'memorise' },
    },
    { id: 'salah', title: 'Practise', text: `Practise ${prayer.name} from start to end`, to: { part: 'pray' } },
  ];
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

// A card has its picture above the words, or beside them where it fills the whole row.
const CARD_SHAPES = {
  tall: { card: '', picture: '' },
  wide: { card: 'sm:flex-row', picture: 'sm:h-44 sm:w-1/2' },
  wideOnTablet: { card: 'sm:flex-row lg:flex-col', picture: 'sm:h-44 sm:w-1/2 lg:h-40 lg:w-full' },
};

const TopicCard = ({ topic, progress, onOpen, shape = 'tall' }: { topic: Topic; progress: GameProgress; onOpen: () => void; shape?: keyof typeof CARD_SHAPES }) => {
  const done = topic.lessons.filter((l) => lessonDone(l, progress)).length;
  const finished = topicDone(topic, progress);
  return (
    <button type="button" onClick={onOpen} className={`flex h-full w-full flex-col overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] text-left shadow-lg transition hover:-translate-y-1 hover:shadow-2xl ${CARD_SHAPES[shape].card}`}>
      <span className={`relative block h-40 w-full shrink-0 overflow-hidden bg-gradient-to-b ${CARD_SHAPES[shape].picture} ${SCENES[topic.scene].sky}`}>
        <Horizon scene={topic.scene} />
        <span dir="rtl" lang="ar" className="absolute bottom-2.5 right-3 rounded-2xl border-2 border-amber-300 bg-[#fffdf6]/95 px-3 font-arabic text-xl leading-[1.9] text-amber-800 shadow">{topic.arabicTitle}</span>
      </span>
      <span className="flex w-full flex-1 flex-col p-4">
        {topic.extra && <span className="mb-1 w-fit rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-950">Extra topic</span>}
        <span className="block font-marcellus text-2xl leading-tight text-emerald-950">{topic.title}</span>
        <span className="block text-slate-700">{topic.blurb}</span>
        <span className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span>
            <span aria-hidden className="flex gap-1.5">
              {topic.lessons.map((l) => <span key={l.id} className={`h-3 w-3 rounded-full ${lessonDone(l, progress) ? 'bg-amber-500' : 'bg-emerald-100 ring-1 ring-emerald-200'}`} />)}
              <Trophy className={`-mt-0.5 h-4 w-4 ${challengeDone(topic, progress) ? 'text-amber-500' : 'text-emerald-300'}`} />
            </span>
            <span className="mt-1 block text-sm font-semibold text-slate-700">{done} of {topic.lessons.length} lessons</span>
          </span>
          <span className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-bold ${finished ? 'bg-amber-400 text-amber-950' : 'bg-emerald-700 text-white'}`}>
            {finished ? <><Star aria-hidden className="h-4 w-4 fill-current" />Finished</> : <>{done ? 'Continue' : 'Start'}<ArrowRight aria-hidden className="h-4 w-4" /></>}
          </span>
        </span>
      </span>
    </button>
  );
};

const PrayCard = ({ progress, onOpen }: { progress: GameProgress; onOpen: () => void }) => (
  <button type="button" onClick={onOpen} className="flex h-full w-full flex-col overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] text-left shadow-lg transition hover:-translate-y-1 hover:shadow-2xl">
    <span aria-hidden className="grid h-40 w-full shrink-0 grid-cols-5">{PRAYERS.map((p) => <span key={p.id} className={`relative overflow-hidden bg-gradient-to-b ${SKY[p.id].sky}`}><PrayerSky prayer={p.id} /></span>)}</span>
    <span className="flex w-full flex-1 flex-col p-4">
      <span className="block font-marcellus text-2xl leading-tight text-emerald-950">Practise my whole salah</span>
      <span className="block text-slate-700">All five prayers, every position and every word.</span>
      <span className="mt-auto flex items-center justify-between gap-3 pt-4">
        <span className="text-sm font-semibold text-slate-700">{PRAYERS.filter((p) => `pray-${p.id}` in progress.games).length} of 5 practised</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-4 py-2 text-sm font-bold text-white">Practise<ArrowRight aria-hidden className="h-4 w-4" /></span>
      </span>
    </span>
  </button>
);

const FinalCard = ({ progress, open, onOpen }: { progress: GameProgress; open: boolean; onOpen: () => void }) => {
  const best = progress.quizBest[FINAL_KEY] ?? 0;
  return (
    <button type="button" disabled={!open} onClick={onOpen} className="flex h-full w-full flex-col overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] text-left shadow-lg transition enabled:hover:-translate-y-1 enabled:hover:shadow-2xl disabled:cursor-not-allowed">
      <span aria-hidden className="relative grid h-40 w-full shrink-0 place-items-center overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700">
        <span className="orc-pattern absolute inset-0" />
        <StarMedal size="h-28 w-28" dim={!open}>{open ? <Trophy className="h-10 w-10" /> : <Lock className="h-9 w-9" />}</StarMedal>
      </span>
      <span className="flex w-full flex-1 flex-col p-4">
        <span className="block font-marcellus text-2xl leading-tight text-emerald-950">The final challenge</span>
        <span className="block text-slate-700">15 questions from the whole course.</span>
        <span className="mt-auto flex items-center justify-between gap-3 pt-4">
          <Stars count={best} />
          <span className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-bold ${open ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-700'}`}>{open ? <>Begin<ArrowRight aria-hidden className="h-4 w-4" /></> : 'Finish the lessons first'}</span>
        </span>
      </span>
    </button>
  );
};

const CourseHome = (props: Props) => {
  const { isAdmin, progress, memory, onOpen } = props;
  const known = SALAH_LINES.filter((i) => memory[i.id]).length;
  const finalOpen = isAdmin || SALAH_LESSONS.every((l) => lessonDone(l, progress));
  const badges = salahBadges(progress, memory);
  const won = badges.filter((b) => b.won).length;
  return (
    <div className="space-y-7 md:space-y-10">
      <Hero {...props} />

      {PARTS.map((part) => (
        <section key={part.number} aria-label={`Part ${part.number}: ${part.title}`} className="space-y-4">
          <header className="flex items-center gap-4">
            <StarMedal size="h-16 w-16"><b className="text-2xl">{part.number}</b></StarMedal>
            <div>
              <p className="text-sm font-bold text-amber-800">Part {part.number}</p>
              <h2 className="font-marcellus text-3xl leading-tight text-emerald-950">{part.title}</h2>
              <p className="text-slate-700">{part.blurb}</p>
            </div>
          </header>
          <div className={`grid gap-4 sm:grid-cols-2 ${part.topics.length === 3 ? 'lg:grid-cols-3' : ''}`}>
            {part.topics.map((id, i) => {
              const fillsRow = part.topics.length === 3 && i === 0; // two cards fit beside each other on a tablet, so the first of three has a row of its own
              return <div key={id} className={fillsRow ? 'sm:col-span-2 lg:col-span-1' : ''}><TopicCard shape={fillsRow ? 'wideOnTablet' : 'tall'} topic={TOPICS.find((t) => t.id === id)!} progress={progress} onOpen={() => onOpen({ topic: id })} /></div>;
            })}
            {!part.topics.length && (
              <>
                <PrayCard progress={progress} onOpen={() => onOpen({ part: 'pray' })} />
                <FinalCard progress={progress} open={finalOpen} onOpen={() => onOpen({ part: 'final' })} />
              </>
            )}
          </div>
        </section>
      ))}

      <button type="button" onClick={() => onOpen({ part: 'memorise' })} className="relative flex w-full flex-wrap items-center gap-4 overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-700 p-5 text-left text-white shadow-lg transition hover:-translate-y-0.5 md:flex-nowrap md:p-7">
        <span aria-hidden className="orc-pattern absolute inset-0" />
        <StarMedal size="h-20 w-20"><BookHeart className="h-7 w-7" /></StarMedal>
        <span className="relative min-w-0 flex-1 basis-52">
          <span className="block font-marcellus text-2xl md:text-3xl">Learn it by heart</span>
          <span className="block text-emerald-50">Golden beads, missing words, what comes next, and more ways to learn every line.</span>
          <span className="mt-3 block h-3 overflow-hidden rounded-full bg-white/25"><span className="block h-full rounded-full bg-amber-400" style={{ width: `${(known / SALAH_LINES.length) * 100}%` }} /></span>
          <span className="mt-1 block text-sm font-bold">{known} of {SALAH_LINES.length} lines by heart</span>
        </span>
        <span className="relative inline-flex w-full items-center justify-center gap-1 rounded-full bg-amber-400 px-5 py-2.5 font-bold text-amber-950 md:w-auto">Open<ArrowRight aria-hidden className="h-5 w-5" /></span>
      </button>

      {TOPICS.filter((t) => t.extra).map((t) => (
        <section key={t.id} aria-label="Extra topic"><TopicCard shape="wide" topic={t} progress={progress} onOpen={() => onOpen({ topic: t.id })} /></section>
      ))}

      <section aria-label="My stars and badges" className="rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] p-5 shadow-xl md:p-7">
        <h2 className="text-center font-marcellus text-2xl text-emerald-950 md:text-3xl">My stars and badges</h2>
        <dl className="mx-auto mt-4 grid max-w-2xl grid-cols-4 divide-x divide-amber-300 rounded-3xl border-2 border-amber-200 bg-white py-3">
          {Object.values(statsOf(progress, memory)).map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex flex-col items-center px-1 text-center">
              <Icon aria-hidden className="h-5 w-5 text-amber-600" />
              <dd className="mt-0.5 text-base font-extrabold leading-tight text-emerald-950 sm:text-xl">{value}</dd>
              <dt className="text-xs leading-tight text-slate-700 sm:text-sm">{label}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-center font-semibold text-slate-700">{won} of {badges.length} badges won</p>
        <ul className="mt-5 grid grid-cols-3 gap-x-2 gap-y-5 sm:grid-cols-4 lg:grid-cols-6">
          {badges.map(({ title, how, icon: Icon, won: has }) => (
            <li key={title} className="flex flex-col items-center text-center">
              <StarMedal size="h-20 w-20" dim={!has}><Icon className="h-7 w-7" /></StarMedal>
              <span className="mt-1 text-sm font-extrabold leading-tight text-slate-900">{title}<span className="sr-only">{has ? ' (won)' : ' (not won yet)'}</span></span>
              <span className="text-xs text-slate-700">{how}</span>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-center text-sm text-muted-foreground">Your stars and badges are saved on this device only. Your teacher’s explanation in class always comes first.</p>
    </div>
  );
};

export default CourseHome;
