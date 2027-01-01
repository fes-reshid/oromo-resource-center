import { BookHeart, BookOpen, Compass, Crown, GraduationCap, Lamp, Leaf, Moon, Sparkles, Sprout, Star, Sun, type LucideIcon } from 'lucide-react';
import { PASSAGES, SALAH_LINES } from '@/content/course-passages';
import { PARTS } from '@/content/course-plan';
import { TOPICS, type Topic } from '@/content/course-topics';
import { EXAM_PARTS, RAKAH_TOTAL, WRITTEN_MARKS } from '@/content/salah-exam';
import { PRAYERS } from '@/content/salah-walk';
import { sumOf } from '@/lib/course/record';
import { ClosedNote, ClosedPicture } from './Closed';
import { HangingLantern, HeroScene, PrayerSky, SKY } from './CourseArt';
import { SALAH, textsOf } from './courseBook';
import type { Closed, HomeProps } from './CourseFrame';
import { LanternGarden } from './DuaArt';
import { lanternsOf } from './duaProgress';
import { ExamMasjid } from './ExamArt';
import { ArabicTag, ByHeartBand, Go, HomeHero, PartSection, PictureCard, StarsAndBadges, TopicCard, type Stat, type Task } from './HomeParts';
import { BoardBand } from './LeaderBoard';
import { salahBadges } from './salahBadges';
import { Horizon, SCENES } from './TopicScenery';
import { SALAH_LESSONS, lessonDone, nextStop } from './topicProgress';
import { levelFor, totalStars, totalXp, type GameProgress } from './useCourseProgress';
import { useExam, type ExamStage } from './useExam';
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

/** What to learn today when every lesson is finished. */
const LAST_TASKS: Record<ExamStage, Omit<Task, 'id' | 'title'>> = {
  new: { text: 'Take the final examination', to: { part: 'final' } },
  writing: { text: 'Carry on with the final examination', to: { part: 'final' } },
  film: { text: 'Film your two rak‘ahs for your teacher', to: { part: 'final', play: 'film' } },
  sent: { text: 'Go over any lesson you like', to: { topic: TOPICS[0].id } },
};

const tasksOf = (progress: GameProgress, memory: Memory, closed: Closed, exam: ExamStage): Task[] => {
  const stop = nextStop(progress);
  const due = textsOf(SALAH).flatMap((p) => p.items).filter((i) => isDue(memory[i.id])).length;
  const fresh = PASSAGES.find((p) => !closed.text(p) && p.items.some((i) => !memory[i.id]));
  const prayer = PRAYERS.find((p) => (progress.games[`pray-${p.id}`] ?? 0) < 3) ?? PRAYERS[0];
  return [
    { id: 'lesson', title: 'Learn', ...(stop ? { text: `${stop.title} (${stop.topic.title})`, to: { topic: stop.topic.id, part: stop.part } } : LAST_TASKS[exam]) },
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

/** All the du‘as of the salah: a garden at night, with a lantern for every du‘a that the student has said. */
const DuasCard = ({ lit, after, onOpen }: { lit: boolean[]; after?: Topic; onOpen: () => void }) => (
  <PictureCard
    shape="wide"
    sky="bg-emerald-950"
    picture={<><LanternGarden lit={lit} />{after && <ClosedPicture />}</>}
    title="All the du‘as of the salah"
    text="More that the Prophet ﷺ taught us to say, from the opening takbir until after the salam. Every du‘a lights a lantern."
    onOpen={onOpen}
    foot={after ? <ClosedNote after={after} /> : <span className="text-sm font-semibold text-slate-700">{lit.filter(Boolean).length} of {lit.length} lanterns</span>}
    action={after ? null : <Go>Open</Go>}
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

/** The final examination: a masjid at night, with a light in the window for every part that is finished. */
const ExamCard = ({ stage, marks, lit, after, onOpen }: { stage: ExamStage; marks: number; lit: number; after?: Topic; onOpen: () => void }) => (
  <PictureCard
    sky="bg-emerald-950"
    picture={<><ExamMasjid lit={lit} open={stage === 'sent'} />{after && <ClosedPicture />}</>}
    title="The final examination"
    text={{
      new: `Six parts to answer, then your own two rak‘ahs on film. ${WRITTEN_MARKS + RAKAH_TOTAL} marks.`,
      writing: `You have lit ${lit} of ${EXAM_PARTS.length} windows. Your answers are waiting for you.`,
      film: 'You finished the questions. Now film your two rak‘ahs for your teacher.',
      sent: 'Your two rak‘ahs are with your teacher.',
    }[stage]}
    onOpen={onOpen}
    foot={after ? <ClosedNote after={after} /> : <span className="text-sm font-semibold text-slate-700">{marks ? `Questions: ${marks} of ${WRITTEN_MARKS}` : 'For the whole course'}</span>}
    action={after ? null : <Go>{stage === 'new' ? 'Begin' : stage === 'sent' ? 'Open' : 'Carry on'}</Go>}
  />
);

const CourseHome = ({ progress, memory, today, closed, onOpen, ...person }: HomeProps) => {
  const { progressKey, greetingName, isAdmin, onBackToPortal, onSignOut } = person;
  const stats = statsOf(progress, memory);
  const { result, stage, lit } = useExam(progressKey);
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
        tasks={tasksOf(progress, memory, closed, stage)}
        {...{ greetingName, isAdmin, today, onOpen, onBackToPortal, onSignOut }}
      />

      <BoardBand {...person} progress={progress} onOpen={onOpen} />

      {PARTS.map((part) => {
        const more = part.number === 1 ? [<WuduCard key="wudu" onOpen={() => onOpen({ course: 'wudu' })} />] : [];
        const three = part.topics.length + more.length === 3;
        const sunan = part.topics.includes('sunan') ? TOPICS.find((t) => t.id === 'sunan') : undefined;
        return (
          <PartSection
            key={part.number}
            part={part}
            below={sunan && <DuasCard lit={lanternsOf(progress)} after={closed.topic(sunan)} onOpen={() => onOpen({ topic: 'sunan', part: 'duas' })} />}
            cards={part.topics.length
              ? [...TOPICS.filter((t) => part.topics.includes(t.id)).map((t, i) => <TopicCard key={t.id} shape={three && i === 0 ? 'wideOnTablet' : 'tall'} topic={t} after={closed.topic(t)} progress={progress} onOpen={() => onOpen({ topic: t.id })} />), ...more]
              : [
                <PrayCard key="pray" progress={progress} onOpen={() => onOpen({ part: 'pray' })} />,
                <ExamCard key="final" stage={stage} marks={sumOf(result.marks)} lit={lit.filter(Boolean).length} after={closed.final} onOpen={() => onOpen({ part: 'final' })} />,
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

      <StarsAndBadges stats={stats} isAdmin={isAdmin} badges={salahBadges(progress, memory, result)} />
    </div>
  );
};

export default CourseHome;
