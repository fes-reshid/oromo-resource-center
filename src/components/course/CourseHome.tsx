import { BookHeart, BookOpen, Compass, Crown, GraduationCap, Lamp, Leaf, Moon, Sparkles, Sprout, Star, Sun, type LucideIcon } from 'lucide-react';
import { PASSAGES, SALAH_LINES } from '@/content/course-passages';
import { PARTS } from '@/content/course-plan';
import { TOPICS } from '@/content/course-topics';
import { PRAYERS } from '@/content/salah-walk';
import { HangingLantern, HeroScene, PrayerSky, SKY } from './CourseArt';
import type { HomeProps } from './CourseFrame';
import { ArabicTag, ByHeartBand, FinalCard, Go, HomeHero, PartSection, PictureCard, StarsAndBadges, TopicCard, type Stat, type Task } from './HomeParts';
import { salahBadges } from './salahBadges';
import { Horizon, SCENES } from './TopicScenery';
import { FINAL_KEY, SALAH_LESSONS, lessonDone, nextStop } from './topicProgress';
import { levelFor, totalStars, totalXp, type GameProgress } from './useCourseProgress';
import { isDue, type Memory } from './useMemory';

const LEVEL_ICONS: LucideIcon[] = [Sprout, Leaf, BookOpen, Compass, GraduationCap, Star, Sparkles, Crown, Lamp, Moon, Sun, Star]; // one for each level

const statsOf = (progress: GameProgress, memory: Memory): Stat[] => {
  const level = levelFor(totalXp(progress));
  return [
    { icon: Star, value: `${totalStars(progress)}`, label: 'stars' },
    { icon: LEVEL_ICONS[level.index] ?? Star, value: level.current.name, label: 'my level' },
    { icon: BookOpen, value: `${SALAH_LESSONS.filter((l) => lessonDone(l, progress)).length}/${SALAH_LESSONS.length}`, label: 'lessons' },
    { icon: BookHeart, value: `${SALAH_LINES.filter((i) => memory[i.id]).length}/${SALAH_LINES.length}`, label: 'lines by heart' },
  ];
};

const tasksOf = (progress: GameProgress, memory: Memory): Task[] => {
  const stop = nextStop(progress);
  const due = PASSAGES.flatMap((p) => p.items).filter((i) => isDue(memory[i.id])).length;
  const fresh = PASSAGES.find((p) => p.items.some((i) => !memory[i.id]));
  const prayer = PRAYERS.find((p) => (progress.games[`pray-${p.id}`] ?? 0) < 3) ?? PRAYERS[0];
  return [
    { id: 'lesson', title: 'Learn', text: stop ? `${stop.title} (${stop.topic.title})` : 'You finished every lesson. Try the final challenge.', to: stop ? { topic: stop.topic.id, part: stop.part } : { part: 'final' } },
    {
      id: 'lines',
      title: 'Remember',
      text: due ? `Say ${due === 1 ? 'one line' : `${due} lines`} again from your heart` : fresh ? `Learn a new line of “${fresh.title}”` : 'Say any text you like',
      to: due ? { part: 'memorise', play: 'review' } : fresh ? { part: 'memorise', text: fresh.id, play: 'steps' } : { part: 'memorise' },
    },
    { id: 'salah', title: 'Practise', text: `Practise ${prayer.name} from start to end`, to: { part: 'pray' } },
  ];
};

const PrayCard = ({ progress, onOpen }: { progress: GameProgress; onOpen: () => void }) => (
  <PictureCard
    sky=""
    picture={<span aria-hidden className="grid h-full grid-cols-5">{PRAYERS.map((p) => <span key={p.id} className={`relative overflow-hidden bg-gradient-to-b ${SKY[p.id].sky}`}><PrayerSky prayer={p.id} /></span>)}</span>}
    title="Practise my whole salah"
    text="All five prayers, every position and every word."
    foot={<span className="text-sm font-semibold text-slate-700">{PRAYERS.filter((p) => `pray-${p.id}` in progress.games).length} of 5 practised</span>}
    action={<Go>Practise</Go>}
    onOpen={onOpen}
  />
);

/** The way from “Get ready” to the course that is all about wudu. */
const WuduCard = ({ onOpen }: { onOpen: () => void }) => (
  <PictureCard
    sky={`bg-gradient-to-b ${SCENES.fountain.sky}`}
    picture={<><Horizon scene="fountain" /><ArabicTag>الْوُضُوء</ArabicTag></>}
    title="The Wudu Course"
    text="Make a beautiful wudu, and say the du‘a after it with our teacher."
    foot={<span className="text-sm font-semibold text-slate-700">With a video</span>}
    action={<Go>Open</Go>}
    onOpen={onOpen}
  />
);

/** The way to the course about the ten things. */
const IslamCard = ({ onOpen }: { onOpen: () => void }) => (
  <PictureCard
    shape="wide"
    sky={`bg-gradient-to-b ${SCENES.tree.sky}`}
    picture={<><Horizon scene="tree" /><ArabicTag>نَوَاقِضُ الْإِسْلَام</ArabicTag></>}
    title="Keep My Islam Safe"
    text="The ten things that break Islam, and what keeps you safe from each one."
    foot={<span className="text-sm font-semibold text-slate-700">With a living poster</span>}
    action={<Go>Open</Go>}
    onOpen={onOpen}
  />
);

const CourseHome = ({ greetingName, isAdmin, progress, memory, today, onOpen, onBackToPortal, onSignOut }: HomeProps) => {
  const stats = statsOf(progress, memory);
  const finalOpen = isAdmin || SALAH_LESSONS.every((l) => lessonDone(l, progress));
  return (
    <div className="space-y-7 md:space-y-10">
      <HomeHero
        title="The Salah Course"
        line="January Workshop 2027"
        art={(
          <>
            <HeroScene />
            <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-emerald-950/50 to-transparent to-70%" />
            <HangingLantern drop={34} className="left-[46%] hidden xl:block" />
          </>
        )}
        stats={stats}
        tasks={tasksOf(progress, memory)}
        {...{ greetingName, isAdmin, today, onOpen, onBackToPortal, onSignOut }}
      />

      {PARTS.map((part) => {
        const more = part.number === 1 ? [<WuduCard key="wudu" onOpen={() => onOpen({ course: 'wudu' })} />] : [];
        const three = part.topics.length + more.length === 3;
        return (
          <PartSection
            key={part.number}
            part={part}
            cards={part.topics.length
              ? [...part.topics.map((id, i) => <TopicCard key={id} shape={three && i === 0 ? 'wideOnTablet' : 'tall'} topic={TOPICS.find((t) => t.id === id)!} progress={progress} onOpen={() => onOpen({ topic: id })} />), ...more]
              : [
                <PrayCard key="pray" progress={progress} onOpen={() => onOpen({ part: 'pray' })} />,
                <FinalCard key="final" best={progress.quizBest[FINAL_KEY] ?? 0} open={finalOpen} questions={15} onOpen={() => onOpen({ part: 'final' })} />,
              ]}
          />
        );
      })}

      <ByHeartBand
        icon={BookHeart}
        text="Golden beads, missing words, what comes next, and more ways to learn every line."
        known={SALAH_LINES.filter((i) => memory[i.id]).length}
        total={SALAH_LINES.length}
        onOpen={() => onOpen({ part: 'memorise' })}
      />

      <section aria-label="Another course"><IslamCard onOpen={() => onOpen({ course: 'islam' })} /></section>

      <StarsAndBadges stats={stats} badges={salahBadges(progress, memory)} />
    </div>
  );
};

export default CourseHome;
