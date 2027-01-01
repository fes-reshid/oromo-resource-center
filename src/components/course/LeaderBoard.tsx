import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Crown, RefreshCw, Star, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { storeOf } from '@/lib/course/record';
import { TOP, type Board, type Placed, type Work } from '@/lib/students/board';
import { StarMedal } from './CourseArt';
import type { CourseProps } from './CourseFrame';
import { BackButton, CoursePanel } from './CoursePanel';
import { Confetti } from './games';
import type { Place } from './HomeParts';
import { nextStop } from './topicProgress';
import { useCourseProgress, type GameProgress } from './useCourseProgress';

// The leader board: the ten students who finished the most lessons (then: who have the most stars), and for the student who looks
// at it, their own place.
// Only students who are signed in and teachers can open it: see “board” in firestore.rules.

type Shown = Board | 'loading' | 'closed'; // closed: no internet, or the newest rules are not published yet

const FRESH = 60_000; // going from the course home to the page does not read it again
let last: { key: string; at: number; board: Board } | null = null;

const useBoard = ({ progressKey, readBoard }: Pick<CourseProps, 'progressKey' | 'readBoard'>, salah: GameProgress) => {
  const wudu = useCourseProgress(storeOf('wudu', progressKey)).progress;
  const islam = useCourseProgress(storeOf('islam', progressKey)).progress;
  const [shown, setShown] = useState<Shown>('loading');
  const [allLessons, setAllLessons] = useState(0);
  const turn = useRef(0);
  const read = useCallback(async (again: boolean) => {
    if (!readBoard) return setShown('closed');
    const mine = ++turn.current; // an older answer never replaces a newer one
    try {
      const { workFrom } = await import('@/lib/course/summary');
      if (mine !== turn.current) return;
      const own = workFrom({ salah, wudu, islam });
      setAllLessons(own.allLessons);
      const key = `${progressKey}:${own.lessons}:${own.stars}`;
      if (!again && last?.key === key && Date.now() - last.at < FRESH) return setShown(last.board);
      const board = await readBoard(own);
      if (mine !== turn.current) return;
      last = { key, at: Date.now(), board };
      setShown(board);
    } catch {
      if (mine === turn.current) setShown('closed');
    }
  }, [progressKey, readBoard, salah, wudu, islam]);
  useEffect(() => { read(false); }, [read]);
  return { shown, allLessons, again: () => { setShown('loading'); read(true); } };
};

const many = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
const workText = ({ lessons, stars }: Work) => `${many(lessons, 'lesson')} and ${many(stars, 'star')}`;
const Counts = ({ lessons, stars }: Work) => (
  <span className="inline-flex items-center gap-2.5 whitespace-nowrap font-bold tabular-nums">
    <span className="inline-flex items-center gap-1"><BookOpen aria-hidden className="h-4 w-4 text-emerald-700" />{lessons}<span className="sr-only"> {lessons === 1 ? 'lesson' : 'lessons'}</span></span>
    <span className="inline-flex items-center gap-1"><Star aria-hidden className="h-4 w-4 fill-amber-400 text-amber-600" />{stars}<span className="sr-only"> {stars === 1 ? 'star' : 'stars'}</span></span>
  </span>
);

/** What is still missing to be one of the ten. */
const wayUp = (own: Work, tenth: Work, allLessons: number) => {
  const lessons = tenth.lessons - own.lessons;
  if (!lessons) return `Win ${many(tenth.stars - own.stars + 1, 'more star')}, and you are in the top ten!`;
  const enough = own.stars > tenth.stars ? lessons : lessons + 1; // with the same number of lessons, the stars decide
  if (own.lessons + enough > allLessons) return `Finish ${many(lessons, 'more lesson')}, and then the stars decide.`;
  return `Finish ${many(enough, 'more lesson')}, and you are in the top ten!`;
};

/** On the course home: the first three, and the way to the whole board. It waits quietly until there is something to show. */
export const BoardBand = ({ progress, onOpen, ...person }: CourseProps & { progress: GameProgress; onOpen: (to: Place) => void }) => {
  const { shown } = useBoard(person, progress);
  if (shown === 'loading' || shown === 'closed' || !shown.top.length) return null;
  const { own, top } = shown;
  return (
    <section aria-label="Leader board">
      <button type="button" onClick={() => onOpen({ part: 'board' })} className="group relative flex w-full flex-wrap items-center gap-x-5 gap-y-3 overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-700 p-4 text-left text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-2xl md:flex-nowrap md:p-5">
        <span aria-hidden className="orc-pattern absolute inset-0" />
        <span className="relative flex min-w-0 flex-1 items-center gap-4">
          <StarMedal size="h-16 w-16"><Trophy aria-hidden className="h-6 w-6" /></StarMedal>
          <span className="min-w-0">
            <span className="block font-marcellus text-2xl leading-tight md:text-3xl">Leader board</span>
            <span className="block font-semibold text-amber-200">{own ? `You are number ${own.place}, with ${workText(own)}` : 'Who finished the most lessons?'}</span>
          </span>
        </span>
        <span className="relative flex w-full flex-wrap gap-2 md:w-auto md:justify-end">
          {top.slice(0, 3).map((l) => (
            <span key={l.id} className="inline-flex max-w-full items-center gap-2 rounded-full bg-[#fffdf6] py-1 pl-1 pr-3 text-sm text-emerald-950">
              <b className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-amber-300">{l.place}</b><span className="truncate font-bold">{l.name}</span><Counts {...l} />
            </span>
          ))}
        </span>
        <ArrowRight aria-hidden className="relative hidden h-6 w-6 shrink-0 text-amber-300 transition group-hover:translate-x-0.5 md:block" />
      </button>
    </section>
  );
};

// The first three stand on steps: the second on the left, the first in the middle, the third on the right.
const ORDER = ['order-2', 'order-1', 'order-3'];
// How high the step is goes by the place, so those with the same number of stars stand equally high.
const STEPS: Record<number, { step: string; medal: string }> = {
  1: { step: 'h-36 sm:h-44 from-amber-300 to-amber-500 text-amber-950', medal: 'h-20 w-20 sm:h-24 sm:w-24' },
  2: { step: 'h-28 sm:h-32 from-emerald-600 to-emerald-800 text-white', medal: 'h-16 w-16 sm:h-20 sm:w-20' },
  3: { step: 'h-[5.25rem] sm:h-24 from-emerald-700 to-emerald-900 text-white', medal: 'h-16 w-16 sm:h-20 sm:w-20' },
};

const Podium = ({ lines, ownId }: { lines: Placed[]; ownId?: string }) => (
  <ol className="mx-auto grid max-w-xl grid-cols-3 items-end gap-2 sm:gap-4">
    {lines.map((l, i) => (
      <li key={l.id} className={`flex min-w-0 flex-col items-center text-center ${ORDER[i]}`}>
        {l.place === 1 && <Crown aria-hidden className="h-9 w-9 fill-amber-300 text-amber-600" />}
        <StarMedal size={STEPS[l.place].medal}><b className="text-xl sm:text-2xl"><span className="sr-only">Number </span>{l.place}</b></StarMedal>
        <span className="mt-2 w-full break-words font-marcellus text-lg leading-tight text-emerald-950 sm:text-2xl">{l.name}</span>
        {l.id === ownId && <span className="text-sm font-bold text-amber-800">That is you!</span>}
        <span className={`mt-2 grid w-full place-items-center rounded-t-2xl border-[3px] border-b-0 border-amber-300 bg-gradient-to-b ${STEPS[l.place].step}`}>
          <span className="text-center"><b className="block text-2xl leading-tight tabular-nums sm:text-3xl">{l.lessons}</b><span className="block text-sm font-semibold leading-tight">{l.lessons === 1 ? 'lesson' : 'lessons'}</span><span className="block text-sm font-semibold">{many(l.stars, 'star')}</span></span>
        </span>
      </li>
    ))}
  </ol>
);

/** The page of the leader board. */
export const BoardPage = ({ progress, open, home, ...person }: CourseProps & { progress: GameProgress; open: (to: Place) => void; home: () => void }) => {
  const { isAdmin } = person;
  const { shown, again, allLessons } = useBoard(person, progress);
  const stop = useMemo(() => nextStop(progress), [progress]);
  const board = typeof shown === 'string' ? null : shown;
  const own = board?.own;
  const ownId = own?.id;
  const inTop = Boolean(own && board!.top.some((l) => l.id === ownId));
  const way = own && own.place > TOP && board!.top.length === TOP ? wayUp(own, board!.top[TOP - 1], allLessons) : '';

  return (
    <article className="mx-auto max-w-3xl space-y-5">
      <BackButton onClick={home}>The course</BackButton>
      {own && own.place <= 3 && <Confetti burst={1} />}
      <CoursePanel title="Leader board" above="The Salah, Wudu and Ten Things courses together" icon={<Trophy aria-hidden className="h-10 w-10 text-amber-300" />}>
        <div className="space-y-6 p-4 sm:p-5 md:p-8">
          {shown === 'loading' && <p role="status" className="py-10 text-center font-semibold text-slate-700">Counting the lessons and stars…</p>}
          {shown === 'closed' && (
            <div className="space-y-4 py-8 text-center">
              <p className="text-lg text-slate-800">{isAdmin ? 'The leader board is not open yet. In the teacher portal, under “Progress”, press “Leader board” to see what is left to do.' : 'The leader board can’t be shown right now. Your stars are safe.'}</p>
              <Button variant="outline" className="rounded-full" onClick={again}><RefreshCw aria-hidden className="mr-2 h-4 w-4" />Try again</Button>
            </div>
          )}
          {board && !board.top.length && <p className="py-8 text-center text-lg text-slate-800">Nobody is on the board yet. Finish the first lesson, and you are the first!</p>}
          {board && board.top.length > 0 && (
            <>
              <div>
                <Podium lines={board.top.slice(0, 3)} ownId={ownId} />
                <ol start={4} className="space-y-2 border-t-[3px] border-amber-300 pt-4">
                  {board.top.slice(3).map((l) => (
                    <li key={l.id} className={`flex items-center gap-3 rounded-2xl border-2 px-3 py-2 ${l.id === ownId ? 'border-amber-400 bg-amber-100' : 'border-emerald-100 bg-white'}`}>
                      <b className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-800 text-white"><span className="sr-only">Number </span>{l.place}</b>
                      <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3">
                        <span className="min-w-0 break-words text-lg font-bold text-emerald-950">{l.name}{l.id === ownId && <span className="ml-2 text-sm text-amber-800">That is you!</span>}</span>
                        <Counts {...l} />
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
              {own && !inTop && (
                <div className="flex items-center gap-4 rounded-2xl border-[3px] border-amber-300 bg-amber-50 p-4">
                  <StarMedal size="h-16 w-16"><b className="text-xl">{own.place}</b></StarMedal>
                  <div>
                    <p className="font-marcellus text-2xl leading-tight text-emerald-950">You are number {own.place}</p>
                    <p className="text-slate-800">You have {workText(own)}. {way}</p>
                    <p className="text-sm text-slate-700">Only you can see this.</p>
                  </div>
                </div>
              )}
            </>
          )}
          {board?.left && <p className="text-center text-slate-800">Your own name is not on the board. Your teacher can put it back.</p>}
          {board && !isAdmin && !own && !board.left && board.top.length > 0 && <p className="text-center text-lg text-slate-800">Finish your first lesson, and you are on the board too!</p>}
          {board && !isAdmin && (
            <div className="text-center">
              <Button size="lg" className="rounded-full bg-emerald-700 font-bold hover:bg-emerald-800" onClick={() => open(stop ? { topic: stop.topic.id, part: stop.part } : { part: 'memorise' })}>{stop ? 'Go on learning' : 'Say it by heart'}<ArrowRight aria-hidden className="ml-2 h-5 w-5" /></Button>
            </div>
          )}
          <div className="space-y-1 rounded-2xl bg-emerald-50 p-4 text-center text-slate-800">
            <p>First come the students who finished the most lessons. With the same number of lessons, the stars decide.</p>
            <p>You can do a lesson again as often as you like: it counts once, with your best stars.</p>
            <p className="font-semibold text-emerald-900">Stars help us to practise. The reward is with Allah.</p>
          </div>
        </div>
      </CoursePanel>
    </article>
  );
};
