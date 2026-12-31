import { ArrowRight, BookHeart, BookOpen, ShieldCheck, Sprout, Star } from 'lucide-react';
import { ISLAM_PARTS, ISLAM_TOPICS, NOTE, POSTER, TEN } from '@/content/islam-course';
import { HangingLantern } from './CourseArt';
import type { Closed, HomeProps } from './CourseFrame';
import { lessonsOf, linesOf } from './courseBook';
import { Stars } from './games';
import { ArabicTag, ByHeartBand, FinalCard, Go, HomeHero, PartSection, PictureCard, StarsAndBadges, TopicCard, type Stat, type Task } from './HomeParts';
import { IslamPicture } from './IslamArt';
import { CHOICES, ISLAM, ISLAM_LEVELS, POSTER_READ, SHIELDS, islamBadges } from './islamBook';
import { GoldShield, IslamHero } from './IslamScenes';
import { lessonDone, nextStop } from './topicProgress';
import { levelFor, totalStars, totalXp, type GameProgress } from './useCourseProgress';
import { isDue, type Memory } from './useMemory';

const LESSONS = lessonsOf(ISLAM);
const LINES = linesOf(ISLAM);

const statsOf = (progress: GameProgress, memory: Memory): Stat[] => [
  { icon: Star, value: `${totalStars(progress)}`, label: 'stars' },
  { icon: Sprout, value: levelFor(totalXp(progress), ISLAM_LEVELS).current.name, label: 'my level' },
  { icon: BookOpen, value: `${LESSONS.filter((l) => lessonDone(l, progress)).length}/${LESSONS.length}`, label: 'lessons' },
  { icon: BookHeart, value: `${LINES.filter((i) => memory[i.id]).length}/${LINES.length}`, label: 'lines by heart' },
];

/** The poster comes first, then its shields. After that, the texts. */
const rememberTask = (progress: GameProgress, memory: Memory, closed: Closed): Omit<Task, 'id' | 'title'> => {
  if (!(POSTER_READ in progress.games)) return { text: 'Open all ten numbers of the living poster', to: { part: 'poster' } };
  if ((progress.games[SHIELDS] ?? 0) < 3) return { text: 'Say the ten things and win the ten shields', to: { part: 'shields' } };
  const due = LINES.filter((i) => isDue(memory[i.id])).length;
  if (due) return { text: `Say ${due === 1 ? 'one line' : `${due} lines`} again from your heart`, to: { part: 'memorise', play: 'review' } };
  const fresh = ISLAM.passages.find((p) => !closed.text(p) && p.items.some((i) => !memory[i.id]));
  return fresh ? { text: `Learn “${fresh.title}”`, to: { part: 'memorise', text: fresh.id, play: 'steps' } } : { text: 'Say any text you like', to: { part: 'memorise' } };
};

const tasksOf = (progress: GameProgress, memory: Memory, closed: Closed): Task[] => {
  const stop = nextStop(progress, ISLAM_TOPICS);
  return [
    { id: 'lesson', title: 'Learn', text: stop ? `${stop.title} (${stop.topic.title})` : 'You finished every lesson. Try the final challenge.', to: stop ? { topic: stop.topic.id, part: stop.part } : { part: 'final' } },
    { id: 'lines', title: 'Remember', ...rememberTask(progress, memory, closed) },
    { id: 'stories', title: 'Think', text: 'Ten little stories: what would I do?', to: { part: 'stories' } },
  ];
};

/** The poster, on the wall of the garden. */
const PosterBand = ({ known, onOpen }: { known: number; onOpen: () => void }) => (
  <section aria-label="The living poster">
    <button type="button" onClick={onOpen} className="group flex w-full flex-col overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-[#f8f5ea] text-left shadow-lg transition hover:-translate-y-0.5 hover:shadow-2xl sm:flex-row">
      <span className="relative block h-60 w-full shrink-0 overflow-hidden bg-gradient-to-b from-[#15123f] via-[#3a1c5f] to-[#8c2f62] sm:h-auto sm:min-h-[19rem] sm:w-72">
        <span aria-hidden className="absolute left-1/2 top-6 h-72 w-72 -translate-x-1/2 rounded-full bg-amber-200/30 blur-2xl" />
        <img src={POSTER.src} alt="" width={1192} height={1718} className="absolute left-1/2 top-6 h-auto w-44 -translate-x-1/2 -rotate-2 rounded shadow-2xl ring-1 ring-amber-200/60 transition duration-300 group-hover:rotate-0 sm:top-7 sm:w-[11.5rem]" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col p-5 text-slate-900 md:p-7">
        <span className="w-fit rounded-full bg-[#1f3b33] px-3 py-1 text-sm font-bold text-amber-200">Our poster</span>
        <span dir="rtl" lang="ar" className="mt-2 block text-left font-arabic text-3xl font-bold leading-[1.8] text-[#1f3b33] md:text-4xl md:leading-[1.8]">{POSTER.arabic}</span>
        <span className="block font-marcellus text-3xl leading-tight text-emerald-950">The living poster</span>
        <span className="mt-1 block text-lg">Tap a number to open it, and see what keeps you safe.</span>
        <span className="mt-3 block rounded-2xl border border-[#cbb27a] bg-[#ebe0cc] px-4 py-2.5 text-sm font-semibold">{NOTE.en}</span>
        <span className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4"><span className="font-bold text-emerald-900">{known} of {TEN.length} by heart</span><span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-800 px-5 py-2.5 font-bold text-white">Open the poster<ArrowRight aria-hidden className="h-4 w-4" /></span></span>
      </span>
    </button>
  </section>
);

const IslamHome = ({ greetingName, isAdmin, progress, memory, today, closed, onOpen, onBackToPortal, onSignOut }: HomeProps) => {
  const stats = statsOf(progress, memory);
  return (
    <div className="space-y-7 md:space-y-10">
      <HomeHero
        title={ISLAM.title}
        line={POSTER.title}
        art={(
          <>
            <IslamHero />
            <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#15123f]/95 via-[#15123f]/55 to-transparent to-70%" />
            <HangingLantern drop={34} className="left-[46%] hidden xl:block" />
          </>
        )}
        stats={stats}
        tasks={tasksOf(progress, memory, closed)}
        {...{ greetingName, isAdmin, today, onOpen, onBackToPortal, onSignOut }}
      />

      <PosterBand known={TEN.filter((t) => memory[t.memory]).length} onOpen={() => onOpen({ part: 'poster' })} />

      {ISLAM_PARTS.map((part) => (
        <PartSection
          key={part.number}
          part={part}
          cards={part.topics.length
            ? ISLAM_TOPICS.filter((t) => part.topics.includes(t.id)).map((t) => <TopicCard key={t.id} topic={t} after={closed.topic(t)} progress={progress} onOpen={() => onOpen({ topic: t.id })} />)
            : [
              <PictureCard
                key="shields"
                shape="wideOnTablet"
                sky="bg-gradient-to-b from-[#15123f] via-[#3a1c5f] to-[#8c2f62]"
                picture={<span aria-hidden className="flex h-full items-center justify-center gap-2 px-4">{[1, 2, 3, 4].map((n) => <span key={n} className="w-[20%] max-w-[4.6rem]"><GoldShield won={n < 4}>{n}</GoldShield></span>)}</span>}
                title="Win the ten shields"
                text="Say each number of the poster, and win its golden shield."
                foot={<Stars count={progress.games[SHIELDS] ?? 0} />}
                action={<Go>Win them</Go>}
                onOpen={() => onOpen({ part: 'shields' })}
              />,
              <PictureCard
                key="stories"
                sky="bg-cyan-50"
                picture={<><IslamPicture id="choose" className="h-full" /><ArabicTag>مَاذَا أَفْعَل؟</ArabicTag></>}
                title="What would I do?"
                text="Ten little stories. Think, and make a wise choice."
                foot={<Stars count={progress.games[CHOICES] ?? 0} />}
                action={<Go>Read</Go>}
                onOpen={() => onOpen({ part: 'stories' })}
              />,
              <FinalCard key="final" best={progress.quizBest[ISLAM.final.key] ?? 0} after={closed.final} questions={ISLAM.final.count} onOpen={() => onOpen({ part: 'final' })} />,
            ]}
        />
      ))}

      <ByHeartBand
        icon={ShieldCheck}
        text="The ten things, beautiful ayat, hadiths and du‘as, with games to help you remember."
        known={LINES.filter((i) => memory[i.id]).length}
        total={LINES.length}
        onOpen={() => onOpen({ part: 'memorise' })}
      />

      <StarsAndBadges stats={stats} isAdmin={isAdmin} badges={islamBadges(progress, memory)} />
    </div>
  );
};

export default IslamHome;
