import { useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookHeart, Download, Droplets, Footprints, Lock, Maximize2, MoonStar, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Topic } from '@/content/course-topics';
import { storeOf } from '@/lib/course/record';
import { StarMedal } from './CourseArt';
import { lessonsOf, type CourseBook } from './courseBook';
import { BackButton, CoursePanel } from './CoursePanel';
import { QuizRun, shuffled } from './games';
import type { Place } from './HomeParts';
import LearnByHeart from './LearnByHeart';
import Road from './Road';
import { SoundsProvider } from './Sounds';
import TopicLesson from './TopicLesson';
import { lessonDone } from './topicProgress';
import type { GameProgress } from './useCourseProgress';
import { useMemory, type Memory } from './useMemory';
import { useToday, type DailyTask } from './useToday';

// The pages of one course. The address says which page is open:
// ?topic=… the lessons of a topic, &part=… one lesson, ‘challenge’, ‘memorise’, ‘final’ or a page of the course’s own.
// Every course but the Salah Course also has its name in the address: &course=…

export interface CourseProps {
  progressKey: string; // keeps each student’s stars apart on a shared device
  greetingName: string;
  isAdmin: boolean; // teachers can open any lesson
  onBackToPortal: () => void;
  onSignOut: () => void;
}

export interface HomeProps extends Omit<CourseProps, 'progressKey'> {
  progress: GameProgress;
  memory: Memory;
  today: DailyTask[];
  onOpen: (to: Place) => void;
}

/** What a page of the course’s own can use. */
export interface PageTools {
  progress: GameProgress;
  memory: Memory;
  onGame: (id: string, stars: number) => void;
  onLearned: (id: string) => void;
  onRecalled: (id: string) => void;
  mark: (task: DailyTask) => void;
  open: (to: Place) => void;
  home: () => void;
}

interface Props extends CourseProps {
  book: CourseBook;
  Home: ComponentType<HomeProps>;
  pages: Record<string, (tools: PageTools) => ReactNode>;
  picture?: (id: string) => ReactNode; // the course’s own drawings, for its lessons and games
  progress: GameProgress;
  onGame: (id: string, stars: number) => void;
  onCorrect: (key: string, i: number) => void;
  onQuiz: (key: string, stars: number) => void;
}

const TABS = 'grid rounded-full border-[3px] border-amber-300 bg-[#fffdf6] p-1.5 shadow';
const tab = (on: boolean) => `inline-flex items-center justify-center rounded-full py-2.5 font-bold ${on ? 'bg-emerald-800 text-white' : 'text-emerald-900 hover:bg-emerald-50'}`;

const COURSES = [['salah', 'Salah', ' Course', MoonStar], ['wudu', 'Wudu', ' Course', Droplets], ['islam', 'Ten Things', '', ShieldCheck]] as const; // the second word only where there is room

const CourseTabs = ({ active, onOpen }: { active: CourseBook['id']; onOpen: (id: CourseBook['id']) => void }) => (
  <nav aria-label="Courses" className={`mx-auto mb-4 max-w-2xl grid-cols-[1fr_1fr_1.35fr] gap-1 sm:grid-cols-3 sm:gap-2 ${TABS}`}>
    {COURSES.map(([id, label, more, Icon]) => (
      <button key={id} type="button" aria-current={id === active ? 'page' : undefined} onClick={() => onOpen(id)} className={`gap-1.5 whitespace-nowrap px-2 sm:gap-2 sm:px-3 ${tab(id === active)}`}>
        <Icon aria-hidden className={`h-5 w-5 shrink-0 ${id === active ? 'text-amber-300' : 'text-emerald-700'}`} /><span>{label}{more && <span className="sr-only sm:not-sr-only">{more}</span>}</span>
      </button>
    ))}
  </nav>
);

const TopicTabs = ({ active, onOpen }: { active: 'lessons' | 'memorise'; onOpen: (part?: string) => void }) => (
  <nav aria-label="This topic" className={`grid-cols-2 gap-2 ${TABS}`}>
    {([['lessons', 'Lessons', Footprints], ['memorise', 'Learn by heart', BookHeart]] as const).map(([id, label, Icon]) => (
      <button key={id} type="button" aria-current={id === active ? 'page' : undefined} onClick={() => onOpen(id === 'lessons' ? undefined : id)} className={`gap-2 px-3 ${tab(id === active)}`}>
        <Icon aria-hidden className="h-5 w-5" />{label}
      </button>
    ))}
  </nav>
);

const Poster = ({ src, title }: { src: string; title: string }) => (
  <section aria-label="Poster" className="flex items-center gap-4 rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] p-4 shadow-md md:gap-6 md:p-5">
    <a href={src} target="_blank" rel="noreferrer" className="shrink-0">
      <img src={src} alt={`Open the poster: ${title}`} width={1192} height={1718} className="h-auto w-24 rounded-lg shadow-lg transition hover:-translate-y-0.5 md:w-36" />
    </a>
    <div className="space-y-3">
      <div>
        <h3 className="font-marcellus text-xl text-emerald-950 md:text-2xl">{title}</h3>
        <p className="text-sm text-slate-700">The whole lesson on one poster, to read together or print for the wall.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm" className="rounded-full"><a href={src} target="_blank" rel="noreferrer"><Maximize2 className="mr-1.5 h-4 w-4" />Open poster</a></Button>
        <Button asChild size="sm" variant="outline" className="rounded-full"><a href={src} download><Download className="mr-1.5 h-4 w-4" />Download</a></Button>
      </div>
    </div>
  </section>
);

const FinalChallenge = ({ final, onCorrect, onFinish, onHome }: { final: CourseBook['final']; onCorrect: (key: string, i: number) => void; onFinish: (stars: number) => void; onHome: () => void }) => {
  const [seed, setSeed] = useState(() => `${Date.now()}`);
  const deck = useMemo(() => shuffled(final.questions.flatMap(({ key, list }) => list.map((q, i) => ({ q, key, i }))), seed).slice(0, final.count), [final, seed]);
  const questions = useMemo(() => deck.map((d) => d.q), [deck]);
  return (
    <QuizRun
      lessonId={`${final.key}:${seed}`}
      questions={questions}
      onCorrect={(i) => onCorrect(deck[i].key, deck[i].i)}
      onFinish={onFinish}
      onAgain={() => setSeed(`${Date.now()}`)}
      onBack={onHome}
      backLabel="Back to the course"
    />
  );
};

const CourseFrame = ({ book, Home, pages, picture, progressKey, greetingName, isAdmin, progress, onGame, onCorrect, onQuiz, onBackToPortal, onSignOut }: Props) => {
  const [params, setParams] = useSearchParams();
  const { memory, learned, recalled } = useMemory(progressKey); // a line known in one course is known in the others
  const { done: today, mark } = useToday(storeOf(book.id, progressKey));
  const top = useRef<HTMLDivElement>(null);

  const openCourse = (id: CourseBook['id'], to: Place = {}) => {
    if ((to.course ?? id) !== book.id) window.scrollTo({ top: 0, behavior: 'instant' }); // another course starts at its top
    setParams(Object.fromEntries(Object.entries({ course: id === 'salah' ? undefined : id, ...to }).filter(([, v]) => v)) as Record<string, string>);
  };
  const open = (to: Place) => openCourse(book.id, to);
  const home = () => open({});
  const topic = book.topics.find((t) => t.id === params.get('topic'));
  const part = params.get('part') ?? undefined;
  const text = book.passages.find((p) => p.id === params.get('text'));
  const play = params.get('play') ?? undefined;
  const lessons = lessonsOf(book);

  const isHome = !topic && !['memorise', 'final', ...Object.keys(pages)].includes(part ?? '');

  // A new page starts at its top. The course home keeps the place the browser gives it when it first opens.
  const place = `${topic?.id}|${part}|${text?.id}|${play}`;
  const shown = useRef(isHome ? place : '');
  useEffect(() => {
    if (shown.current === place) return;
    shown.current = place;
    top.current?.scrollIntoView({ block: 'start' });
  }, [place]);

  const doneBefore = (t: Topic, n: number) => t.lessons.slice(0, n).every((l) => lessonDone(l, progress));

  const page = () => {
    if (part === 'memorise') {
      return (
        <LearnByHeart
          book={book}
          topic={topic}
          text={text}
          play={play}
          tabs={topic && <TopicTabs active="memorise" onOpen={(p) => open({ topic: topic.id, part: p })} />}
          progress={progress}
          memory={memory}
          onLearned={learned}
          onRecalled={recalled}
          onGame={onGame}
          onPractised={() => mark('lines')}
          onOpen={(to) => open({ topic: topic?.id, part: 'memorise', ...to })}
          onHome={home}
        />
      );
    }
    if (part && part in pages) return pages[part]({ progress, memory, onGame, onLearned: learned, onRecalled: recalled, mark, open, home });
    if (part === 'final') {
      const ready = isAdmin || lessons.every((l) => lessonDone(l, progress));
      return (
        <article className="mx-auto max-w-3xl space-y-5">
          <BackButton onClick={home}>The course</BackButton>
          <CoursePanel title="The final challenge" above="Questions from the whole course">
            <div className="p-5 md:p-8">
              {ready ? <FinalChallenge final={book.final} onCorrect={onCorrect} onFinish={(n) => { onQuiz(book.final.key, n); mark('lesson'); }} onHome={home} /> : (
                <div className="space-y-3 py-6 text-center">
                  <StarMedal size="h-20 w-20 mx-auto" dim><Lock className="h-7 w-7" /></StarMedal>
                  <p className="text-lg font-bold">{book.final.first}</p>
                  <p className="text-slate-700">You have finished {lessons.filter((l) => lessonDone(l, progress)).length} of {lessons.length}.</p>
                </div>
              )}
            </div>
          </CoursePanel>
        </article>
      );
    }
    if (!topic) {
      return (
        <>
          <CourseTabs active={book.id} onOpen={openCourse} />
          <Home greetingName={greetingName} isAdmin={isAdmin} progress={progress} memory={memory} today={today} onOpen={open} onBackToPortal={onBackToPortal} onSignOut={onSignOut} />
        </>
      );
    }

    const toTopic = () => open({ topic: topic.id });
    const index = topic.lessons.findIndex((l) => l.id === part);
    const lesson = topic.lessons[index];
    if (lesson && (isAdmin || lessonDone(lesson, progress) || doneBefore(topic, index))) {
      return (
        <TopicLesson
          key={lesson.id}
          lesson={lesson}
          number={index + 1}
          total={topic.lessons.length}
          topicTitle={topic.title}
          important={topic.important}
          progress={progress}
          unlockAll={isAdmin}
          picture={picture}
          onMemorised={() => onGame(lesson.memo, 3)}
          onGame={(id, stars) => { onGame(id, stars); if (id === lesson.activity.id) mark('lesson'); }}
          onHome={toTopic}
          onFinish={toTopic}
        />
      );
    }
    if (part === 'challenge' && (isAdmin || doneBefore(topic, topic.lessons.length))) {
      return (
        <article className="mx-auto max-w-3xl space-y-5">
          <BackButton onClick={toTopic}>{topic.title}</BackButton>
          <CoursePanel title="Topic challenge" above={topic.title} below={<p className="mt-1 text-white/90">Get at least half right to finish the topic. Get them all for 3 stars.</p>}>
            <div className="p-5 md:p-8">
              <QuizRun lessonId={topic.reviewKey} questions={topic.review} onCorrect={(i) => onCorrect(topic.reviewKey, i)} onFinish={(n) => { onQuiz(topic.reviewKey, n); mark('lesson'); }} onBack={toTopic} backLabel="Back to the lessons" />
            </div>
          </CoursePanel>
        </article>
      );
    }
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        <BackButton onClick={home}>The course</BackButton>
        {book.passages.some((p) => p.topic === topic.id) && <TopicTabs active="lessons" onOpen={(p) => open({ topic: topic.id, part: p })} />}
        <Road key={topic.id} topic={topic} following={book.topics[book.topics.indexOf(topic) + 1]} progress={progress} unlockAll={isAdmin} onOpen={(id) => open({ topic: topic.id, part: id })} onTopic={(id) => open({ topic: id })} />
        {topic.poster && <Poster {...topic.poster} />}
      </div>
    );
  };

  return <SoundsProvider><div ref={top} className="scroll-mt-28">{!isHome && <h1 className="sr-only">{book.title}</h1>}{page()}</div></SoundsProvider>;
};

export default CourseFrame;
