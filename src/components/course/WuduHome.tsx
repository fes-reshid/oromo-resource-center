import { ArrowRight, BookHeart, BookOpen, Droplet, Droplets, Play, Star } from 'lucide-react';
import { DUA, DUA_TITLE, DUA_VIDEO, WUDU_PARTS, WUDU_TOPICS } from '@/content/wudu-course';
import type { Closed, HomeProps } from './CourseFrame';
import { lessonsOf, linesOf } from './courseBook';
import { ArabicTag, ByHeartBand, FinalCard, Go, HomeHero, PartSection, PictureCard, StarsAndBadges, TopicCard, type Stat, type Task } from './HomeParts';
import { HangingLantern } from './CourseArt';
import { Stars } from './games';
import { lessonDone, nextStop } from './topicProgress';
import { levelFor, totalStars, totalXp, type GameProgress } from './useCourseProgress';
import { isDue, type Memory } from './useMemory';
import { LAMPS, WALK, WATCHED, WUDU, WUDU_LEVELS, wuduBadges } from './wuduBook';
import { WuduPhoto } from './WuduPhoto';
import { LampArch, WuduHero } from './WuduScenes';

const LESSONS = lessonsOf(WUDU);
const LINES = linesOf(WUDU);

const statsOf = (progress: GameProgress, memory: Memory): Stat[] => [
  { icon: Star, value: `${totalStars(progress)}`, label: 'stars' },
  { icon: Droplet, value: levelFor(totalXp(progress), WUDU_LEVELS).current.name, label: 'my level' },
  { icon: BookOpen, value: `${LESSONS.filter((l) => lessonDone(l, progress)).length}/${LESSONS.length}`, label: 'lessons' },
  { icon: BookHeart, value: `${LINES.filter((i) => memory[i.id]).length}/${LINES.length}`, label: 'lines by heart' },
];

/** The du‘a comes first: with the teacher, then with the lamps. After that, the other texts. */
const rememberTask = (progress: GameProgress, memory: Memory, closed: Closed): Omit<Task, 'id' | 'title'> => {
  if (!(WATCHED in progress.games)) return { text: 'Say the du‘a after wudu with our teacher', to: { part: 'dua' } };
  if ((progress.games[LAMPS] ?? 0) < 3) return { text: 'Say the du‘a and light the eight lamps', to: { part: 'lamps' } };
  const due = LINES.filter((i) => isDue(memory[i.id])).length;
  if (due) return { text: `Say ${due === 1 ? 'one line' : `${due} lines`} again from your heart`, to: { part: 'memorise', play: 'review' } };
  const fresh = WUDU.passages.find((p) => !closed.text(p) && p.items.some((i) => !memory[i.id]));
  return fresh ? { text: `Learn “${fresh.title}”`, to: { part: 'memorise', text: fresh.id, play: 'steps' } } : { text: 'Say any text you like', to: { part: 'memorise' } };
};

const tasksOf = (progress: GameProgress, memory: Memory, closed: Closed): Task[] => {
  const stop = nextStop(progress, WUDU_TOPICS);
  return [
    { id: 'lesson', title: 'Learn', text: stop ? `${stop.title} (${stop.topic.title})` : 'You finished every lesson. Try the final challenge.', to: stop ? { topic: stop.topic.id, part: stop.part } : { part: 'final' } },
    { id: 'lines', title: 'Remember', ...rememberTask(progress, memory, closed) },
    { id: 'wudu', title: 'Practise', text: 'Make a whole wudu, step by step', to: { part: 'wudu' } },
  ];
};

/** The homework: the du‘a, with our teacher’s video. */
const DuaBand = ({ watched, onOpen }: { watched: boolean; onOpen: () => void }) => (
  <section aria-label="The du‘a after wudu">
    <button type="button" onClick={onOpen} className="group flex w-full flex-col overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-gradient-to-br from-[#ff9d1f] to-[#f57c00] text-left shadow-lg transition hover:-translate-y-0.5 hover:shadow-2xl sm:flex-row">
      <span className="relative block h-52 w-full shrink-0 overflow-hidden bg-emerald-950 sm:h-auto sm:min-h-[15rem] sm:w-64">
        <img src={DUA_VIDEO.poster} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_32%]" />
        <span className="absolute bottom-4 right-4 grid h-16 w-16 place-items-center rounded-full bg-amber-400 text-emerald-950 shadow-xl ring-4 ring-white/80 transition group-hover:scale-110"><Play aria-hidden className="ml-1 h-8 w-8 fill-current" /></span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col p-5 text-stone-950 md:p-6">
        <span className="flex items-start justify-between gap-3">
          <span className="rounded-full bg-emerald-900 px-3 py-1 text-sm font-bold text-white">Homework</span>
          <img src="/posters/dua-after-wudu-0.svg" alt="" className="h-14 w-auto sm:h-16" />
        </span>
        <span className="mt-1 block font-marcellus text-3xl leading-tight">The du‘a after wudu</span>
        <span className="block font-semibold">Say it after our teacher, with every word in English under the video.</span>
        <span aria-hidden className="mt-3 flex flex-1 items-center justify-center border-y border-[#7c2d12]/50 py-2"><img src="/posters/dua-after-wudu-1.svg" alt="" className="h-16 w-auto max-w-full sm:h-20" /></span>
        <span className="mt-4 flex items-center justify-between gap-3"><span className="font-bold">{watched ? 'You watched it. Say it again!' : 'Eight short parts'}</span><span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-900 px-5 py-2.5 font-bold text-white">{watched ? 'Open' : 'Watch and say'}<ArrowRight aria-hidden className="h-4 w-4" /></span></span>
      </span>
      <span className="sr-only" lang="ar">{DUA_TITLE}</span>
    </button>
  </section>
);

const WuduHome = ({ greetingName, isAdmin, progress, memory, today, closed, onOpen, onBackToPortal, onSignOut }: HomeProps) => {
  const stats = statsOf(progress, memory);
  return (
    <div className="space-y-7 md:space-y-10">
      <HomeHero
        title="The Wudu Course"
        line="The key to your salah"
        art={(
          <>
            <WuduHero />
            <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-emerald-950/50 to-transparent to-70%" />
            <HangingLantern drop={34} className="left-[46%] hidden xl:block" />
          </>
        )}
        stats={stats}
        tasks={tasksOf(progress, memory, closed)}
        {...{ greetingName, isAdmin, today, onOpen, onBackToPortal, onSignOut }}
      />

      <DuaBand watched={WATCHED in progress.games} onOpen={() => onOpen({ part: 'dua' })} />

      {WUDU_PARTS.map((part) => (
        <PartSection
          key={part.number}
          part={part}
          cards={part.topics.length
            ? WUDU_TOPICS.filter((t) => part.topics.includes(t.id)).map((t) => <TopicCard key={t.id} topic={t} after={closed.topic(t)} progress={progress} onOpen={() => onOpen({ topic: t.id })} />)
            : [
              <PictureCard
                key="wudu"
                shape="wideOnTablet"
                sky="bg-cyan-50"
                picture={<><WuduPhoto id="hands" sizes="(min-width: 1024px) 24rem, 92vw" /><ArabicTag>أَتَوَضَّأ</ArabicTag></>}
                title="Make wudu with me"
                text="All eleven steps, from the intention to the du‘a."
                foot={<Stars count={progress.games[WALK] ?? 0} />}
                action={<Go>Practise</Go>}
                onOpen={() => onOpen({ part: 'wudu' })}
              />,
              <PictureCard
                key="lamps"
                sky="bg-gradient-to-b from-teal-950 to-teal-800"
                picture={<span aria-hidden className="flex h-full items-end justify-center gap-1.5 px-3 pb-0 pt-5">{DUA.slice(0, 5).map((d, i) => <span key={d.tr} className="w-[17%]"><LampArch lit={i < 3} /></span>)}</span>}
                title="Light the eight lamps"
                text="Say the du‘a and light one lamp for every part."
                foot={<Stars count={progress.games[LAMPS] ?? 0} />}
                action={<Go>Light them</Go>}
                onOpen={() => onOpen({ part: 'lamps' })}
              />,
              <FinalCard key="final" best={progress.quizBest[WUDU.final.key] ?? 0} after={closed.final} questions={WUDU.final.count} onOpen={() => onOpen({ part: 'final' })} />,
            ]}
        />
      ))}

      <ByHeartBand
        icon={Droplets}
        text="The du‘a, the ayah of wudu and short hadiths, with games to help you remember."
        known={LINES.filter((i) => memory[i.id]).length}
        total={LINES.length}
        onOpen={() => onOpen({ part: 'memorise' })}
      />

      <StarsAndBadges stats={stats} isAdmin={isAdmin} badges={wuduBadges(progress, memory)} />
    </div>
  );
};

export default WuduHome;
