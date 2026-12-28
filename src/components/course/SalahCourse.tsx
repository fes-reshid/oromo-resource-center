import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookHeart, Download, Footprints, Lock, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PASSAGES } from '@/content/course-passages';
import { TOPICS, type Topic } from '@/content/course-topics';
import CourseHome, { type Place } from './CourseHome';
import { StarMedal } from './CourseArt';
import { BackButton, CoursePanel } from './CoursePanel';
import { QuizRun, shuffled } from './games';
import LearnByHeart from './LearnByHeart';
import Road from './Road';
import { SoundsProvider } from './Sounds';
import TopicLesson from './TopicLesson';
import { FINAL_KEY, SALAH_LESSONS, SALAH_TOPICS, lessonDone } from './topicProgress';
import type { GameProgress } from './useCourseProgress';
import { useMemory } from './useMemory';
import { useToday } from './useToday';
import WholeSalah from './WholeSalah';

// The Salah Course that students see. The address says which page is open:
// ?topic=… the lessons of a topic, &part=… one lesson, ‘challenge’, ‘memorise’, ‘pray’ or ‘final’.

interface Props {
  progressKey: string;
  greetingName: string;
  isAdmin: boolean; // teachers can open any lesson
  progress: GameProgress;
  onGame: (id: string, stars: number) => void;
  onCorrect: (key: string, i: number) => void;
  onQuiz: (key: string, stars: number) => void;
  onBackToPortal: () => void;
  onSignOut: () => void;
}

const TopicTabs = ({ active, onOpen }: { active: 'lessons' | 'memorise'; onOpen: (part?: string) => void }) => (
  <nav aria-label="This topic" className="grid grid-cols-2 gap-2 rounded-full border-[3px] border-amber-300 bg-[#fffdf6] p-1.5 shadow">
    {([['lessons', 'Lessons', Footprints], ['memorise', 'Learn by heart', BookHeart]] as const).map(([id, label, Icon]) => (
      <button key={id} type="button" aria-current={id === active ? 'page' : undefined} onClick={() => onOpen(id === 'lessons' ? undefined : id)} className={`inline-flex items-center justify-center gap-2 rounded-full px-3 py-2.5 font-bold ${id === active ? 'bg-emerald-800 text-white' : 'text-emerald-900 hover:bg-emerald-50'}`}>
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

const QUESTIONS = 15;

const FinalChallenge = ({ onCorrect, onFinish, onHome }: { onCorrect: (key: string, i: number) => void; onFinish: (stars: number) => void; onHome: () => void }) => {
  const [seed, setSeed] = useState(() => `${Date.now()}`);
  const deck = useMemo(() => shuffled(SALAH_TOPICS.flatMap((t) => t.review.map((q, i) => ({ q, key: t.reviewKey, i }))), seed).slice(0, QUESTIONS), [seed]);
  const questions = useMemo(() => deck.map((d) => d.q), [deck]);
  return (
    <QuizRun
      lessonId={`${FINAL_KEY}:${seed}`}
      questions={questions}
      onCorrect={(i) => onCorrect(deck[i].key, deck[i].i)}
      onFinish={onFinish}
      onAgain={() => setSeed(`${Date.now()}`)}
      onBack={onHome}
      backLabel="Back to the course"
    />
  );
};

const SalahCourse = ({ progressKey, greetingName, isAdmin, progress, onGame, onCorrect, onQuiz, onBackToPortal, onSignOut }: Props) => {
  const [params, setParams] = useSearchParams();
  const { memory, learned, recalled } = useMemory(progressKey);
  const { done: today, mark } = useToday(progressKey);
  const top = useRef<HTMLDivElement>(null);

  const open = (to: Place) => setParams(Object.fromEntries(Object.entries(to).filter(([, v]) => v)) as Record<string, string>);
  const home = () => open({});
  const topic = TOPICS.find((t) => t.id === params.get('topic'));
  const part = params.get('part') ?? undefined;
  const text = PASSAGES.find((p) => p.id === params.get('text'));
  const play = params.get('play') ?? undefined;

  const isHome = !topic && !['memorise', 'pray', 'final'].includes(part ?? '');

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
    if (part === 'pray') return <WholeSalah progress={progress} onGame={(id, stars) => { onGame(id, stars); mark('salah'); }} onHome={home} />;
    if (part === 'final') {
      const ready = isAdmin || SALAH_LESSONS.every((l) => lessonDone(l, progress));
      return (
        <article className="mx-auto max-w-3xl space-y-5">
          <BackButton onClick={home}>The course</BackButton>
          <CoursePanel title="The final challenge" above="Questions from the whole course">
            <div className="p-5 md:p-8">
              {ready ? <FinalChallenge onCorrect={onCorrect} onFinish={(n) => { onQuiz(FINAL_KEY, n); mark('lesson'); }} onHome={home} /> : (
                <div className="space-y-3 py-6 text-center">
                  <StarMedal size="h-20 w-20 mx-auto" dim><Lock className="h-7 w-7" /></StarMedal>
                  <p className="text-lg font-bold">Finish every lesson in Parts 1, 2 and 3 first.</p>
                  <p className="text-slate-700">You have finished {SALAH_LESSONS.filter((l) => lessonDone(l, progress)).length} of {SALAH_LESSONS.length}.</p>
                </div>
              )}
            </div>
          </CoursePanel>
        </article>
      );
    }
    if (!topic) {
      return <CourseHome greetingName={greetingName} isAdmin={isAdmin} progress={progress} memory={memory} today={today} onOpen={open} onBackToPortal={onBackToPortal} onSignOut={onSignOut} />;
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
        <TopicTabs active="lessons" onOpen={(p) => open({ topic: topic.id, part: p })} />
        <Road key={topic.id} topic={topic} progress={progress} unlockAll={isAdmin} onOpen={(id) => open({ topic: topic.id, part: id })} onTopic={(id) => open({ topic: id })} />
        {topic.poster && <Poster {...topic.poster} />}
      </div>
    );
  };

  return <SoundsProvider><div ref={top} className="scroll-mt-28">{!isHome && <h1 className="sr-only">The Salah Course</h1>}{page()}</div></SoundsProvider>;
};

export default SalahCourse;
