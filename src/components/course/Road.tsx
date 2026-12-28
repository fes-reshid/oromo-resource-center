import { Check, DoorClosed, DoorOpen, Lock, Trophy } from 'lucide-react';
import { TOPICS, type Topic } from '@/content/course-topics';
import { Stars } from './games';
import { Decor, Horizon, Lantern, SCENES } from './TopicScenery';
import { challengeDone, lessonDone, topicDone } from './topicProgress';
import type { GameProgress } from './useCourseProgress';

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

/** The lessons of one topic along a painted road, ending at the door to the next topic. */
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
    { id: 'challenge', title: 'Topic challenge', done: challengeDone(topic, progress), open: unlockAll || allLessons || challengeDone(topic, progress), stars: progress.quizBest[topic.reviewKey], kind: 'challenge' as const },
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
          <h2 className="font-marcellus text-2xl text-emerald-950">{topic.title}</h2>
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
              {following ? `Next: ${following.title}` : finished ? 'You finished the road!' : 'The end of the road'}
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

export default Road;
