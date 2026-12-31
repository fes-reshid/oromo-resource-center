import { useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, BookHeart, Download, Droplets, Footprints, Lamp, Maximize2, MoonStar, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Passage } from '@/content/course-passages';
import type { Topic } from '@/content/course-topics';
import { storeOf } from '@/lib/course/record';
import type { ExamMark } from '@/lib/students/api';
import { ClosedNote, ClosedPage } from './Closed';
import { textsOf, type CourseBook, type More } from './courseBook';
import { BackButton, CoursePanel } from './CoursePanel';
import { Confetti, QuizRun, shuffled } from './games';
import type { Place } from './HomeParts';
import LearnByHeart from './LearnByHeart';
import MoreBand from './MoreBand';
import Road from './Road';
import { SoundsProvider } from './Sounds';
import TopicLesson from './TopicLesson';
import { lessonDone, nextStop, topicDone, waitsFor } from './topicProgress';
import type { GameProgress } from './useCourseProgress';
import { useMemory, type Memory } from './useMemory';
import { useToday, type DailyTask } from './useToday';

// The pages of one course. The address says which page is open:
// ?topic=… the lessons of a topic, &part=… one lesson, ‘challenge’, ‘memorise’, ‘final’ or a page of the course’s own.
// Every course but the Salah Course also has its name in the address: &course=…

export interface CourseProps {
  progressKey: string; // keeps each student’s stars apart on a shared device
  greetingName: string;
  studentName: string; // first and last name, for a message to the teacher
  isAdmin: boolean; // teachers can open any lesson
  findMark?: () => Promise<ExamMark | null>; // what the teacher gave in the final examination
  onBackToPortal: () => void;
  onSignOut: () => void;
}

export interface HomeProps extends CourseProps {
  progress: GameProgress;
  memory: Memory;
  today: DailyTask[];
  closed: Closed;
  onOpen: (to: Place) => void;
}

/** The topic that has to be finished before something opens. There is none for what is open. */
export interface Closed {
  topic: (t: Topic) => Topic | undefined;
  text: (p: Passage) => Topic | undefined;
  final?: Topic;
}

/** What a page of the course’s own can use. */
export interface PageTools {
  progress: GameProgress;
  memory: Memory;
  onGame: (id: string, stars: number) => void;
  onLearned: (id: string) => void;
  onRecalled: (id: string) => void;
  mark: (task: DailyTask) => void;
  play?: string; // which of its pages is open
  text?: string;
  tabs?: ReactNode; // the way to the lessons, for a page that belongs to a topic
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

const TopicTabs = ({ active, more, onOpen }: { active: string; more?: More; onOpen: (part?: string) => void }) => {
  const tabs = [
    { id: 'lessons', before: '', label: 'Lessons', icon: Footprints },
    { id: 'memorise', before: 'Learn ', label: 'by heart', icon: BookHeart },
    ...(more ? [{ id: more.page, before: 'All the ', label: 'du‘as', icon: Lamp }] : []),
  ];
  return (
    <nav aria-label="This topic" className={`gap-1 sm:gap-2 ${more ? 'grid-cols-3' : 'grid-cols-2'} ${TABS}`}>
      {tabs.map(({ id, before, label, icon: Icon }) => (
        <button key={id} type="button" aria-current={id === active ? 'page' : undefined} onClick={() => onOpen(id === 'lessons' ? undefined : id)} className={`whitespace-nowrap ${more ? 'gap-1.5 px-1.5 sm:gap-2 sm:px-3' : 'gap-2 px-3'} ${tab(id === active)}`}>
          <Icon aria-hidden className="h-5 w-5 shrink-0" /><span className="first-letter:uppercase">{before && <span className={more ? 'sr-only sm:not-sr-only' : ''}>{before}</span>}{label}</span>
        </button>
      ))}
    </nav>
  );
};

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

/** The questions at the end of a topic. After them the next door opens. */
const TopicChallenge = ({ topic, next, onNext, onCorrect, onFinish, onBack }: {
  topic: Topic; next?: string; onNext: () => void; onCorrect: (i: number) => void; onFinish: (stars: number) => void; onBack: () => void;
}) => {
  const [ended, setEnded] = useState(false);
  return (
    <>
      <QuizRun lessonId={topic.reviewKey} questions={topic.review} onCorrect={onCorrect} onFinish={(n) => { onFinish(n); setEnded(true); }} onAgain={() => setEnded(false)} onBack={onBack} backLabel="Back to the lessons" />
      {ended && next && (
        <section aria-label="What comes next" className="relative overflow-hidden rounded-3xl border-[3px] border-amber-300 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 p-6 text-center text-white motion-safe:animate-pop">
          <Confetti burst={1} />
          <span aria-hidden className="orc-pattern absolute inset-0" />
          <div className="relative space-y-3">
            <p className="font-bold text-amber-200">The next door is open!</p>
            <p className="font-marcellus text-3xl leading-tight">{next}</p>
            <Button size="lg" className="rounded-full bg-amber-400 font-bold text-amber-950 hover:bg-amber-300" onClick={onNext}>Go in<ArrowRight className="ml-2 h-5 w-5" /></Button>
          </div>
        </section>
      )}
    </>
  );
};

const CourseFrame = ({ book, Home, pages, picture, progress, onGame, onCorrect, onQuiz, ...person }: Props) => {
  const { progressKey, isAdmin } = person;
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
  const part = params.get('part') ?? undefined;
  const more = part === book.more?.page ? book.more : undefined; // the page of the texts that nobody has to know
  const topic = book.topics.find((t) => t.id === (more?.topic ?? params.get('topic')));
  const text = textsOf(book).find((p) => p.id === params.get('text'));
  const play = params.get('play') ?? undefined;

  const isHome = !topic && !['memorise', 'final', ...Object.keys(pages)].includes(part ?? '');

  // A new page starts at its top. The course home keeps the place the browser gives it when it first opens.
  const place = `${topic?.id}|${part}|${more ? '' : text?.id}|${play}`;
  const shown = useRef(isHome ? place : '');
  useEffect(() => {
    if (shown.current === place) return;
    shown.current = place;
    top.current?.scrollIntoView({ block: 'start' });
  }, [place]);

  // A topic opens when the one before it is finished, and the final page opens after the last one. Teachers can open everything.
  // A text opens with its topic. One that a student already knows a line of stays open.
  const waits = (before: Topic[]) => (isAdmin ? undefined : waitsFor(before, progress));
  const closedTopic = (t?: Topic) => (t && waits(book.topics.slice(0, book.topics.indexOf(t))));
  const closed: Closed = {
    topic: closedTopic,
    text: (p) => (p.items.some((i) => memory[i.id]) ? undefined : closedTopic(book.topics.find((t) => t.id === p.topic))),
    final: waits(book.topics),
  };
  const closedPage = (after: Topic, title: string, arabic?: string) => {
    const stop = nextStop(progress, book.topics)!; // something is closed, so there is something left to do
    return <ClosedPage title={title} arabic={arabic} after={after} stop={stop} progress={progress} onGo={() => open({ topic: stop.topic.id, part: stop.part })} onHome={home} />;
  };
  const tabsOf = (t: Topic, active: string) => <TopicTabs active={active} more={book.more?.topic === t.id ? book.more : undefined} onOpen={(p) => open({ topic: t.id, part: p })} />;
  const mayDo = (t: Topic, n: number) => isAdmin || (!closed.topic(t) && t.lessons.slice(0, n).every((l) => lessonDone(l, progress)));

  const page = () => {
    if (part === 'memorise') {
      const texts = text ? [text] : topic ? book.passages.filter((p) => p.topic === topic.id) : book.passages;
      const after = texts.length > 0 && texts.every(closed.text) && closed.text(texts[0]);
      if (after) return closedPage(after, (text ?? topic!).title);
      return (
        <LearnByHeart
          book={book}
          topic={topic}
          text={text}
          play={play}
          tabs={topic && tabsOf(topic, 'memorise')}
          progress={progress}
          memory={memory}
          closed={closed}
          onLearned={learned}
          onRecalled={recalled}
          onGame={onGame}
          onPractised={() => mark('lines')}
          onOpen={(to) => open({ topic: topic?.id, part: 'memorise', ...to })}
          onMore={(id) => book.more && open({ topic: book.more.topic, part: book.more.page, text: id })}
          onHome={home}
        />
      );
    }
    if (part === 'final' && closed.final) return closedPage(closed.final, book.final.title);
    if (more && topic && closed.topic(topic)) return closedPage(closed.topic(topic)!, more.title, more.arabic);
    if (part && part in pages) return pages[part]({ progress, memory, onGame, onLearned: learned, onRecalled: recalled, mark, play, text: params.get('text') ?? undefined, tabs: more && topic && tabsOf(topic, more.page), open, home });
    if (part === 'final') {
      return (
        <article className="mx-auto max-w-3xl space-y-5">
          <BackButton onClick={home}>The course</BackButton>
          <CoursePanel title={book.final.title} above="Questions from the whole course">
            <div className="p-5 md:p-8">
              <FinalChallenge final={book.final} onCorrect={onCorrect} onFinish={(n) => { onQuiz(book.final.key, n); mark('lesson'); }} onHome={home} />
            </div>
          </CoursePanel>
        </article>
      );
    }
    if (!topic) {
      return (
        <>
          <CourseTabs active={book.id} onOpen={openCourse} />
          <Home {...person} progress={progress} memory={memory} today={today} closed={closed} onOpen={open} />
        </>
      );
    }

    const toTopic = () => open({ topic: topic.id });
    const index = topic.lessons.findIndex((l) => l.id === part);
    const lesson = topic.lessons[index];
    if (lesson && (lessonDone(lesson, progress) || mayDo(topic, index))) {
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
    const following = book.topics[book.topics.indexOf(topic) + 1];
    const next = { title: following?.title ?? book.final.title, go: () => open(following ? { topic: following.id } : { part: 'final' }) };
    if (part === 'challenge' && mayDo(topic, topic.lessons.length)) {
      const opened = topicDone(topic, progress) && !(following ? closed.topic(following) : closed.final);
      return (
        <article className="mx-auto max-w-3xl space-y-5">
          <BackButton onClick={toTopic}>{topic.title}</BackButton>
          <CoursePanel title="Topic challenge" above={topic.title} below={<p className="mt-1 text-white/90">Get at least half right to finish the topic. Get them all for 3 stars.</p>}>
            <div className="p-5 md:p-8">
              <TopicChallenge topic={topic} next={opened ? next.title : undefined} onNext={next.go} onCorrect={(i) => onCorrect(topic.reviewKey, i)} onFinish={(n) => { onQuiz(topic.reviewKey, n); mark('lesson'); }} onBack={toTopic} />
            </div>
          </CoursePanel>
        </article>
      );
    }
    const after = closed.topic(topic);
    if (after && !topic.lessons.some((l) => lessonDone(l, progress))) return closedPage(after, topic.title, topic.arabicTitle);
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        <BackButton onClick={home}>The course</BackButton>
        {book.passages.some((p) => p.topic === topic.id) && tabsOf(topic, 'lessons')}
        {after && <div className="rounded-2xl border-2 border-amber-300 bg-[#fffdf6] px-5 py-3 shadow"><ClosedNote after={after} />You can still open the lessons you have finished.</div>}
        <Road key={topic.id} topic={topic} next={next.title} progress={progress} closed={Boolean(after)} unlockAll={isAdmin} onOpen={(id) => open({ topic: topic.id, part: id })} onNext={next.go} />
        {topic.poster && <Poster {...topic.poster} />}
        {book.more?.near.includes(topic.id) && !after && <MoreBand progress={progress} onOpen={() => open({ topic: book.more!.topic, part: book.more!.page })} />}
      </div>
    );
  };

  return <SoundsProvider><div ref={top} className="scroll-mt-28">{!isHome && <h1 className="sr-only">{book.title}</h1>}{page()}</div></SoundsProvider>;
};

export default CourseFrame;
