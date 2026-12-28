import {
  ArrowRight, BookHeart, BookOpen, Check, Compass, Crown, GraduationCap, Lamp, Leaf, Lock, LogOut, Moon, Sparkles, Sprout, Star, Sun, Trophy, type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PASSAGES, SALAH_LINES } from '@/content/course-passages';
import { PARTS } from '@/content/course-plan';
import { TOPICS, type Topic } from '@/content/course-topics';
import { PRAYERS } from '@/content/salah-walk';
import { HangingLantern, HeroScene, PrayerSky, SKY, StarMedal } from './CourseArt';
import { BackButton } from './CoursePanel';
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

const Hero = ({ greetingName, isAdmin, progress, memory }: Pick<Props, 'greetingName' | 'isAdmin' | 'progress' | 'memory'>) => {
  const finished = SALAH_LESSONS.filter((l) => lessonDone(l, progress)).length;
  const known = SALAH_LINES.filter((i) => memory[i.id]).length;
  const level = levelFor(totalXp(progress));
  const stats: { icon: LucideIcon; value: string; label: string }[] = [
    { icon: Star, value: `${totalStars(progress)}`, label: 'stars' },
    { icon: BookOpen, value: `${finished}/${SALAH_LESSONS.length}`, label: 'lessons' },
    { icon: BookHeart, value: `${known}/${SALAH_LINES.length}`, label: 'lines by heart' },
    { icon: LEVEL_ICONS[level.index] ?? Star, value: level.current.name, label: 'my level' },
  ];
  return (
    <header className="overflow-hidden rounded-[2rem] border-[3px] border-amber-300 bg-emerald-950 text-white shadow-2xl">
      <div className="relative h-[31rem] overflow-hidden lg:h-[26rem]">
        <HeroScene />
        <span aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-emerald-950/80 via-emerald-950/45 to-transparent to-60% lg:block" />
        <HangingLantern drop={46} className="left-[5%] lg:left-[3%]" />
        <HangingLantern drop={92} className="left-[43%] hidden lg:block" delay={1.5} />
        <HangingLantern drop={64} className="right-[5%] lg:right-[4%]" delay={3} />
        <div className="relative px-16 pt-6 text-center lg:flex lg:h-full lg:w-1/2 lg:flex-col lg:justify-center lg:pb-16 lg:pl-24 lg:pr-0 lg:pt-0 lg:text-left">
          <p className="font-semibold text-amber-200 lg:text-lg">{isAdmin ? 'Teacher view' : `Assalamu alaikum${greetingName ? `, ${greetingName}` : ''}!`}</p>
          <h1 className="font-marcellus text-4xl leading-tight lg:text-6xl">The Salah Course</h1>
          <p className="mt-1 font-bold text-amber-200">January Workshop 2027</p>
          <p className="mt-3 hidden text-lg text-white lg:block">From wudu to the final salam, one step at a time.</p>
        </div>
      </div>
      <dl className="orc-pattern grid grid-cols-4 divide-x divide-amber-300/30 border-t-[3px] border-amber-300 bg-emerald-950">
        {stats.map(({ icon: Icon, value, label }) => (
          <div key={label} className="flex flex-col items-center justify-start px-1 py-3 text-center">
            <Icon aria-hidden className="h-5 w-5 text-amber-300" />
            <dd className="mt-0.5 text-base font-extrabold leading-tight sm:text-xl">{value}</dd>
            <dt className="text-[11px] leading-tight text-emerald-100 sm:text-sm">{label}</dt>
          </div>
        ))}
      </dl>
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
    <section aria-label="Do these three today" className="rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] p-5 shadow-xl md:p-6">
      <h2 className="text-center font-marcellus text-2xl text-emerald-950 md:text-3xl">{all ? 'Masha’Allah! All three are done today.' : 'Do these three today'}</h2>
      <ol className="mt-4 grid gap-3 md:grid-cols-3">
        {tasks.map(({ id, title, text, to }, i) => {
          const done = today.includes(id);
          return (
            <li key={id}>
              <button type="button" onClick={() => onOpen(to)} className={`flex h-full w-full items-center gap-4 rounded-3xl border-2 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md md:flex-col md:text-center ${done ? 'border-emerald-300 bg-emerald-50' : 'border-amber-200 bg-white'}`}>
                <StarMedal>{done ? <Check className="h-6 w-6" strokeWidth={4} aria-label="Done" /> : <b className="text-xl">{i + 1}</b>}</StarMedal>
                <span className="min-w-0 flex-1">
                  <span className="block font-marcellus text-xl text-emerald-950">{title}</span>
                  <span className="block text-slate-800">{text}</span>
                </span>
                <span className={`inline-flex shrink-0 items-center gap-1 rounded-full p-3 text-sm font-bold md:px-4 md:py-2 ${done ? 'bg-white text-emerald-800' : 'bg-emerald-700 text-white'}`}><span className="sr-only md:not-sr-only">{done ? 'More' : 'Start'}</span><ArrowRight aria-hidden className="h-5 w-5 md:h-4 md:w-4" /></span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

const TopicCard = ({ topic, progress, onOpen, wide }: { topic: Topic; progress: GameProgress; onOpen: () => void; wide?: boolean }) => {
  const done = topic.lessons.filter((l) => lessonDone(l, progress)).length;
  const finished = topicDone(topic, progress);
  return (
    <button type="button" onClick={onOpen} className={`flex h-full w-full flex-col overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] text-left shadow-lg transition hover:-translate-y-1 hover:shadow-2xl ${wide ? 'sm:flex-row' : ''}`}>
      <span className={`relative block h-40 w-full shrink-0 overflow-hidden bg-gradient-to-b ${wide ? 'sm:h-44 sm:w-1/2' : ''} ${SCENES[topic.scene].sky}`}>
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

const CourseHome = ({ greetingName, isAdmin, progress, memory, today, onOpen, onBackToPortal, onSignOut }: Props) => {
  const known = SALAH_LINES.filter((i) => memory[i.id]).length;
  const finalOpen = isAdmin || SALAH_LESSONS.every((l) => lessonDone(l, progress));
  const badges = salahBadges(progress, memory);
  const won = badges.filter((b) => b.won).length;
  return (
    <div className="space-y-8 md:space-y-10">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <BackButton onClick={onBackToPortal}>My portal</BackButton>
          <Button size="sm" variant="ghost" className="rounded-full" onClick={onSignOut}><LogOut className="mr-1.5 h-4 w-4" />Sign out</Button>
        </div>
        <Hero greetingName={greetingName} isAdmin={isAdmin} progress={progress} memory={memory} />
      </div>

      <Today progress={progress} memory={memory} today={today} onOpen={onOpen} />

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
          <div className="grid gap-4 sm:grid-cols-2">
            {part.topics.map((id) => <TopicCard key={id} topic={TOPICS.find((t) => t.id === id)!} progress={progress} onOpen={() => onOpen({ topic: id })} />)}
            {!part.topics.length && (
              <>
                <PrayCard progress={progress} onOpen={() => onOpen({ part: 'pray' })} />
                <FinalCard progress={progress} open={finalOpen} onOpen={() => onOpen({ part: 'final' })} />
              </>
            )}
          </div>
        </section>
      ))}

      {TOPICS.filter((t) => t.extra).map((t) => (
        <section key={t.id} aria-label="Extra topic"><TopicCard wide topic={t} progress={progress} onOpen={() => onOpen({ topic: t.id })} /></section>
      ))}

      <section aria-label="My badges" className="rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] p-5 shadow-xl md:p-7">
        <h2 className="text-center font-marcellus text-2xl text-emerald-950 md:text-3xl">My badges</h2>
        <p className="text-center font-semibold text-slate-700">{won} of {badges.length} won</p>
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
