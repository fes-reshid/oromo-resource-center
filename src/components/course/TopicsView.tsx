import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Brain, Check, DoorClosed, DoorOpen, Download, Lock, Maximize2, Star, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TOPICS, type Topic, type TopicLesson as Lesson } from '@/content/course-topics';
import { QuizRun, Stars } from './games';
import MemoriseHelper from './MemoriseHelper';
import TopicLesson from './TopicLesson';
import { Decor, Horizon, Lantern, SCENES } from './TopicScenery';
import type { GameProgress } from './useCourseProgress';

interface Props {
  progressKey: string;
  progress: GameProgress;
  unlockAll: boolean; // teachers can open any lesson
  onGame: (id: string, stars: number) => void;
  onCorrect: (key: string, i: number) => void;
  onQuiz: (key: string, stars: number) => void;
}

const lessonDone = (l: Lesson, p: GameProgress) => l.memo in p.games && l.activity.id in p.games;
const challengeDone = (t: Topic, p: GameProgress) => (p.quizBest[t.reviewKey] ?? 0) > 0;
const topicDone = (t: Topic, p: GameProgress) => t.lessons.every((l) => lessonDone(l, p)) && challengeDone(t, p);

const SERIF = { fontFamily: 'Marcellus, serif' };

const BackButton = ({ onClick }: { onClick: () => void }) => (
  <button type="button" onClick={onClick} className="inline-flex items-center gap-2 rounded-full bg-white shadow px-4 py-2 text-sm font-bold text-emerald-800 hover:shadow-md">
    <ArrowLeft className="h-4 w-4" /> Back to the lessons
  </button>
);

const ROW = 156;
const XS = [50, 73, 56, 27, 44, 73];
const xAt = (i: number) => XS[i % XS.length];

const roadPath = (count: number) => {
  let d = `M ${xAt(0)} 0 L ${xAt(0)} ${ROW / 2}`;
  for (let i = 1; i < count; i++) {
    const y0 = (i - 0.5) * ROW, y1 = (i + 0.5) * ROW, mid = (y0 + y1) / 2;
    d += ` C ${xAt(i - 1)} ${mid}, ${xAt(i)} ${mid}, ${xAt(i)} ${y1}`;
  }
  return d;
};

const Road = ({ topic, progress, unlockAll, onOpen, onTopic }: {
  topic: Topic; progress: GameProgress; unlockAll: boolean; onOpen: (id: string) => void; onTopic: (id: string) => void;
}) => {
  const scene = SCENES[topic.scene];
  const doneFlags = topic.lessons.map((s) => lessonDone(s, progress));
  const finished = topicDone(topic, progress);
  const allLessons = doneFlags.every(Boolean);
  const following = TOPICS[TOPICS.indexOf(topic) + 1];

  const nodes = [
    ...topic.lessons.map((s, i) => ({
      id: s.id, title: s.title, done: doneFlags[i], open: unlockAll || doneFlags[i] || doneFlags.slice(0, i).every(Boolean), stars: progress.games[s.activity.id], kind: 'lesson' as const,
    })),
    { id: 'challenge', title: 'Topic challenge', done: challengeDone(topic, progress), open: unlockAll || allLessons, stars: progress.quizBest[topic.reviewKey], kind: 'challenge' as const },
  ];
  const nextIndex = nodes.findIndex((n) => !n.done);
  const rows = nodes.length + 1;
  const doorX = xAt(nodes.length);
  const guideRow = nextIndex === -1 ? nodes.length : nextIndex;
  const guideX = xAt(guideRow);
  const d = roadPath(rows);

  return (
    <section aria-label={topic.title} className={`relative overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 shadow-xl bg-gradient-to-b ${scene.ground}`}>
      <div className={`relative h-72 bg-gradient-to-b ${scene.sky}`}>
        <Horizon scene={topic.scene} />
        <div className="absolute inset-x-4 top-4 mx-auto max-w-md rounded-2xl border-2 border-amber-300 bg-[#fffdf6]/95 px-4 py-2 text-center shadow-lg">
          <p dir="rtl" lang="ar" className="font-arabic text-2xl leading-[1.7] text-amber-700">{topic.arabicTitle}</p>
          <h2 className="text-2xl text-emerald-950" style={{ fontFamily: 'Marcellus, serif' }}>{topic.title}</h2>
          <p className="text-sm text-slate-700">{topic.blurb}</p>
        </div>
      </div>

      <div className="relative mx-auto max-w-2xl" style={{ height: rows * ROW + 20 }}>
        <svg aria-hidden viewBox={`0 0 100 ${rows * ROW}`} preserveAspectRatio="none" className="absolute inset-x-0 top-0 w-full" style={{ height: rows * ROW }}>
          <path d={d} fill="none" stroke={scene.roadEdge} strokeWidth="42" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d={d} fill="none" stroke={scene.road} strokeWidth="34" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d={d} fill="none" stroke={scene.roadEdge} strokeOpacity=".55" strokeWidth="3" strokeDasharray="10 14" vectorEffect="non-scaling-stroke" />
        </svg>

        {Array.from({ length: rows }, (_, i) => (
          <span key={i} aria-hidden className="absolute -translate-x-1/2" style={{ left: `${xAt(i) > 50 ? 10 : 90}%`, top: i * ROW + 62 }}><Decor scene={topic.scene} variant={i} /></span>
        ))}

        <ol>
          {nodes.map((n, i) => {
            const isNext = i === nextIndex;
            return (
              <li key={n.id} className="absolute w-40 -translate-x-1/2 text-center" style={{ left: `${xAt(i)}%`, top: i * ROW + 34 }}>
                <button type="button" disabled={!n.open} onClick={() => onOpen(n.id)} className="group w-full disabled:cursor-not-allowed">
                  <span
                    className={`mx-auto h-[4.75rem] w-[4.75rem] rounded-full grid place-items-center border-4 border-white text-2xl font-extrabold text-white shadow-[0_6px_0_rgba(0,0,0,.22)] transition group-enabled:group-hover:-translate-y-1 group-enabled:group-active:translate-y-1 ${
                      n.done ? 'bg-amber-500' : isNext ? `${scene.button} ring-8 ring-amber-200/80 motion-safe:animate-soft-bounce` : n.open ? scene.button : 'bg-slate-400'
                    }`}
                  >
                    {n.done ? <Check className="h-9 w-9" strokeWidth={3} /> : !n.open ? <Lock className="h-7 w-7" /> : n.kind === 'challenge' ? <Trophy className="h-8 w-8" /> : i + 1}
                  </span>
                  <span className="mt-2 inline-block rounded-xl bg-white/95 px-2.5 py-1 text-sm font-bold leading-tight text-slate-900 shadow">
                    {n.title}
                    {n.stars !== undefined && <span className="block"><Stars count={n.stars} size="h-3.5 w-3.5" /></span>}
                    {!n.open && <span className="sr-only"> (locked)</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="absolute w-40 -translate-x-1/2 text-center" style={{ left: `${doorX}%`, top: nodes.length * ROW + 34 }}>
          <button type="button" disabled={!following || (!finished && !unlockAll)} onClick={() => following && onTopic(following.id)} className="w-full disabled:cursor-not-allowed">
            <span className={`mx-auto h-[5.25rem] w-16 rounded-t-full border-4 border-amber-300 grid place-items-center text-white shadow-lg ${finished ? 'bg-emerald-700' : 'bg-amber-900'}`}>
              {finished ? <DoorOpen className="h-8 w-8" /> : <DoorClosed className="h-8 w-8" />}
            </span>
            <span className="mt-2 inline-block rounded-xl bg-white/95 px-2.5 py-1 text-sm font-bold leading-tight text-slate-900 shadow">
              {following ? `Door to: ${following.title}` : finished ? 'You finished the road!' : 'The end of the road'}
            </span>
          </button>
        </div>

        <div className="pointer-events-none absolute -translate-x-1/2 text-center transition-all duration-1000" style={{ left: `${guideX > 50 ? guideX - 30 : guideX + 30}%`, top: guideRow * ROW + 16 }}>
          <span className="mb-1 inline-block whitespace-nowrap rounded-2xl bg-white px-3 py-1 text-sm font-extrabold text-emerald-800 shadow-lg">{nextIndex === -1 ? 'Well done!' : nextIndex === 0 ? 'Start here!' : 'Next lesson!'}</span>
          <span className="block w-fit mx-auto"><Lantern /></span>
        </div>
      </div>
    </section>
  );
};

const TopicsView = ({ progressKey, progress, unlockAll, onGame, onCorrect, onQuiz }: Props) => {
  const [params, setParams] = useSearchParams();
  const topic = TOPICS.find((t) => t.id === params.get('topic')) ?? TOPICS.find((t) => !topicDone(t, progress)) ?? TOPICS[TOPICS.length - 1];
  const part = params.get('part');
  const index = topic.lessons.findIndex((l) => l.id === part);
  const lesson = topic.lessons[index];
  const doneBefore = (n: number) => topic.lessons.slice(0, n).every((l) => lessonDone(l, progress));

  const openTopic = (id: string) => setParams({ topic: id });
  const backToList = () => openTopic(topic.id);
  useEffect(() => { if (part) window.scrollTo({ top: 0, behavior: 'smooth' }); }, [part]);

  const salahLessons = TOPICS.filter((t) => !t.extra).flatMap((t) => t.lessons);
  const finishedLessons = salahLessons.filter((l) => lessonDone(l, progress)).length;

  if (lesson && (unlockAll || lessonDone(lesson, progress) || doneBefore(index))) {
    return (
      <TopicLesson
        key={lesson.id}
        lesson={lesson}
        number={index + 1}
        total={topic.lessons.length}
        topicTitle={topic.title}
        important={topic.important}
        progress={progress}
        unlockAll={unlockAll}
        onMemorised={() => onGame(lesson.memo, 3)}
        onGame={onGame}
        onHome={backToList}
        onFinish={backToList}
      />
    );
  }

  if (part === 'memorise') return <MemoriseHelper key={topic.id} topic={topic} progressKey={progressKey} onBack={backToList} />;

  if (part === 'challenge' && (unlockAll || doneBefore(topic.lessons.length))) {
    return (
      <article className="mx-auto max-w-3xl space-y-5">
        <BackButton onClick={backToList} />
        <section className="space-y-5 rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] p-5 shadow-xl md:p-8">
          <header className="text-center">
            <Trophy className="mx-auto h-12 w-12 text-amber-500" />
            <h2 className="text-3xl text-emerald-950" style={SERIF}>Topic challenge: {topic.title}</h2>
            <p className="text-muted-foreground">Get at least half right to finish the topic. Get them all for 3 stars.</p>
          </header>
          <QuizRun lessonId={topic.reviewKey} questions={topic.review} onCorrect={(i) => onCorrect(topic.reviewKey, i)} onFinish={(n) => onQuiz(topic.reviewKey, n)} onBack={backToList} backLabel="Back to the lessons" />
        </section>
      </article>
    );
  }

  return (
    <div className="space-y-5">
      <header className="rounded-[1.6rem] border-[3px] border-amber-300 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 px-5 py-7 text-center text-white shadow-xl">
        <p dir="rtl" lang="ar" className="font-arabic text-2xl leading-[1.8] text-amber-200 md:text-3xl">صَلُّوا كَمَا رَأَيْتُمُونِي أُصَلِّي</p>
        <p className="text-2xl md:text-3xl" style={{ fontFamily: 'Marcellus, serif' }}>“Pray as you have seen me praying.”</p>
        <p className="mt-1 text-sm text-white/90">The Prophet ﷺ, Sahih al-Bukhari 631</p>
        <div className="mx-auto mt-4 max-w-md">
          <div className="h-3.5 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${(finishedLessons / salahLessons.length) * 100}%` }} /></div>
          <p className="mt-1.5 text-sm font-bold">{finishedLessons} of {salahLessons.length} salah lessons finished</p>
        </div>
      </header>
      <nav aria-label="Choose a topic" className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {TOPICS.map((t) => {
          const doneCount = t.lessons.filter((l) => lessonDone(l, progress)).length;
          const active = t.id === topic.id;
          return (
            <button key={t.id} type="button" aria-current={active ? 'true' : undefined} onClick={() => openTopic(t.id)} className={`relative flex flex-col overflow-hidden rounded-2xl border-[3px] bg-white text-left shadow transition hover:-translate-y-0.5 ${active ? 'border-amber-500 ring-4 ring-amber-200' : 'border-white'}`}>
              <span className={`relative block h-14 w-full shrink-0 sm:h-24 bg-gradient-to-b ${SCENES[t.scene].sky}`}><Horizon scene={t.scene} /></span>
              <span className="block bg-white px-3 py-2">
                <span className="block font-bold leading-tight">{t.title}</span>
                {t.extra && <span className="mt-0.5 inline-block rounded-full bg-indigo-100 px-2 text-xs font-bold text-indigo-950">Extra topic</span>}
                <span className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-slate-600">
                  {topicDone(t, progress) ? <><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />Finished</> : `${doneCount} of ${t.lessons.length} lessons`}
                </span>
              </span>
            </button>
          );
        })}
      </nav>
      <button type="button" onClick={() => setParams({ topic: topic.id, part: 'memorise' })} className="flex w-full items-center gap-4 rounded-[1.6rem] border-[3px] border-amber-300 bg-gradient-to-r from-emerald-950 to-emerald-700 p-4 text-left text-white shadow-md transition hover:-translate-y-0.5 md:p-5">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-amber-400 text-emerald-950"><Brain className="h-7 w-7" /></span>
        <span>
          <span className="block text-xl md:text-2xl" style={{ fontFamily: 'Marcellus, serif' }}>Memorising helper</span>
          <span className="block text-sm text-white/90">Learn all {topic.lessons.reduce((n, l) => n + l.lines.length, 0)} lines of this topic by heart, one step at a time.</span>
        </span>
      </button>
      {topic.poster && (
        <section aria-label="Poster" className="flex items-center gap-4 rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] p-4 shadow-md md:gap-6 md:p-5">
          <a href={topic.poster.src} target="_blank" rel="noreferrer" className="shrink-0">
            <img src={topic.poster.src} alt={`Open the poster: ${topic.poster.title}`} width={1192} height={1718} className="h-auto w-24 rounded-lg shadow-lg transition hover:-translate-y-0.5 md:w-36" />
          </a>
          <div className="space-y-3">
            <div>
              <h3 className="text-xl text-emerald-950 md:text-2xl" style={{ fontFamily: 'Marcellus, serif' }}>{topic.poster.title}</h3>
              <p className="text-sm text-slate-700">The whole lesson on one poster, to read together or print for the wall.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" className="rounded-full"><a href={topic.poster.src} target="_blank" rel="noreferrer"><Maximize2 className="mr-1.5 h-4 w-4" />Open poster</a></Button>
              <Button asChild size="sm" variant="outline" className="rounded-full"><a href={topic.poster.src} download><Download className="mr-1.5 h-4 w-4" />Download</a></Button>
            </div>
          </div>
        </section>
      )}
      <Road key={topic.id} topic={topic} progress={progress} unlockAll={unlockAll} onOpen={(id) => setParams({ topic: topic.id, part: id })} onTopic={openTopic} />
    </div>
  );
};

export default TopicsView;
