import { useCallback, useState } from 'react';
import { ALL_LESSON_IDS, COURSE, GAMES } from '@/content/course-january-2027';

// Everything here is saved in this browser only (localStorage), per login.
// Nothing about a child's progress is sent anywhere or shown to other students.

export interface GameProgress {
  done: string[]; // lesson ids marked finished
  correct: string[]; // `${lessonId}:${questionIndex}` answered correctly at least once
  quizBest: Record<string, number>; // lessonId -> best stars (0–3)
  games: Record<string, number>; // gameId -> best stars (0–3), or best score for the speed round
}

const gameKey = (key: string) => `orc-course-2027-game:${key}`;
const oldDoneKey = (key: string) => `orc-course-2027-done:${key}`;

const EMPTY: GameProgress = { done: [], correct: [], quizBest: {}, games: {} };

function load(key: string): GameProgress {
  try {
    const raw = localStorage.getItem(gameKey(key));
    if (raw) return { ...EMPTY, ...(JSON.parse(raw) as Partial<GameProgress>) };
    // Carry over ticks saved by the first version of the course.
    const old = JSON.parse(localStorage.getItem(oldDoneKey(key)) ?? '[]') as string[];
    return { ...EMPTY, done: Array.isArray(old) ? old : [] };
  } catch {
    return { ...EMPTY };
  }
}

export const XP = { correct: 10, lessonDone: 20, perStar: 10, speedPoint: 3 } as const;

export const LEVELS = [
  { name: 'Seedling', min: 0 },
  { name: 'Sprout', min: 150 },
  { name: 'Learner', min: 300 },
  { name: 'Explorer', min: 500 },
  { name: 'Scholar', min: 700 },
  { name: 'Star Scholar', min: 900 },
  { name: 'Shining Star', min: 1100 },
  { name: 'Champion', min: 1300 },
  { name: 'Golden Lantern', min: 1700 },
  { name: 'Bright Moon', min: 2200 },
  { name: 'Morning Sun', min: 2800 },
  { name: 'Salah Star', min: 3500 },
] as const;

export const SPEED_ID = 'speed-round';
export const CHALLENGE_ID = 'big-challenge';

/** Games saved as a best score (number right) rather than as stars. */
export const isScoreGame = (id: string) => id === SPEED_ID || id === CHALLENGE_ID;

export function scoreStars(id: string, score: number) {
  return id === CHALLENGE_ID ? challengeStars(score) : speedStars(score);
}

export function totalXp(p: GameProgress) {
  let xp = p.correct.length * XP.correct + p.done.length * XP.lessonDone;
  for (const stars of Object.values(p.quizBest)) xp += stars * XP.perStar;
  for (const [id, best] of Object.entries(p.games)) {
    xp += isScoreGame(id) ? best * XP.speedPoint : best * XP.perStar;
  }
  return xp;
}

export interface Level { name: string; min: number }

export function levelFor(xp: number, levels: readonly Level[] = LEVELS) {
  let index = 0;
  levels.forEach((l, i) => {
    if (xp >= l.min) index = i;
  });
  const current = levels[index];
  const next = levels[index + 1];
  const pct = next ? Math.round(((xp - current.min) / (next.min - current.min)) * 100) : 100;
  return { index, current, next, pct };
}

export function speedStars(score: number) {
  if (score >= 14) return 3;
  if (score >= 10) return 2;
  if (score >= 6) return 1;
  return 0;
}

export function challengeStars(score: number) {
  if (score >= 14) return 3;
  if (score >= 11) return 2;
  if (score >= 8) return 1;
  return 0;
}

export function totalStars(p: GameProgress) {
  let stars = Object.values(p.quizBest).reduce((a, b) => a + b, 0);
  for (const [id, best] of Object.entries(p.games)) stars += isScoreGame(id) ? scoreStars(id, best) : best;
  return stars;
}

export interface BadgeInfo {
  id: string;
  title: string;
  how: string;
  earned: boolean;
}

export function badgesFor(p: GameProgress): BadgeInfo[] {
  const done = new Set(p.done);
  const allIn = (ids: string[]) => ids.every((id) => done.has(id));
  const maratib = COURSE.find((m) => m.id === 'maratib')?.lessons.map((l) => l.id) ?? [];
  const salah = COURSE.find((m) => m.id === 'sifat-salah')?.lessons.map((l) => l.id) ?? [];
  const anyPerfect = Object.values(p.quizBest).some((s) => s === 3);
  const playedAll = GAMES.every((g) => g.id in p.games);
  return [
    { id: 'first-step', title: 'First Step', how: 'Finish your first lesson', earned: done.size > 0 },
    { id: 'jibril', title: 'Hadith of Jibril', how: 'Finish all Maratib ad-Din lessons', earned: allIn(maratib) },
    { id: 'salah-star', title: 'Salah Star', how: 'Finish all the prayer lessons', earned: allIn(salah) },
    { id: 'quiz-whiz', title: 'Quiz Whiz', how: 'Get 20 quiz answers right', earned: p.correct.length >= 20 },
    { id: 'perfect', title: 'Perfect Score', how: 'Get 3 stars in a lesson quiz', earned: anyPerfect },
    { id: 'gamer', title: 'Game Player', how: 'Play every game', earned: playedAll },
    { id: 'speedy', title: 'Speed Champion', how: 'Score 10 or more in the Speed Round', earned: (p.games[SPEED_ID] ?? 0) >= 10 },
    { id: 'memory', title: 'Memory Master', how: 'Get 3 stars in Memory Flip', earned: (p.games['memory-words'] ?? 0) >= 3 },
    { id: 'challenger', title: 'Challenge Champion', how: 'Score 12 or more in the Big Challenge', earned: (p.games[CHALLENGE_ID] ?? 0) >= 12 },
    { id: 'complete', title: 'Course Complete', how: 'Finish every lesson', earned: allIn(ALL_LESSON_IDS) },
  ];
}

export function useCourseProgress(key: string) {
  const [progress, setProgress] = useState<GameProgress>(() => load(key));

  const update = useCallback(
    (fn: (p: GameProgress) => GameProgress) => {
      setProgress((prev) => {
        const next = fn(prev);
        try {
          localStorage.setItem(gameKey(key), JSON.stringify(next));
        } catch {
          // Storage full or blocked: progress still works for this visit.
        }
        return next;
      });
    },
    [key],
  );

  const markCorrect = useCallback(
    (lessonId: string, index: number) =>
      update((p) => {
        const id = `${lessonId}:${index}`;
        return p.correct.includes(id) ? p : { ...p, correct: [...p.correct, id] };
      }),
    [update],
  );

  const setDone = useCallback(
    (lessonId: string, value: boolean) =>
      update((p) => {
        const has = p.done.includes(lessonId);
        if (value === has) return p;
        return { ...p, done: value ? [...p.done, lessonId] : p.done.filter((d) => d !== lessonId) };
      }),
    [update],
  );

  const recordQuiz = useCallback(
    (lessonId: string, stars: number) =>
      update((p) => (stars > (p.quizBest[lessonId] ?? -1) ? { ...p, quizBest: { ...p.quizBest, [lessonId]: stars } } : p)),
    [update],
  );

  const recordGame = useCallback(
    (gameId: string, best: number) =>
      update((p) => (best > (p.games[gameId] ?? -1) ? { ...p, games: { ...p.games, [gameId]: best } } : p)),
    [update],
  );

  return { progress, markCorrect, setDone, recordQuiz, recordGame };
}
