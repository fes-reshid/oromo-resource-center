import { readText, writeText } from './device';

// One person's record in the courses: stars, finished lessons, lines known by heart, the examination and today's three tasks.
// The device keeps every part under a name of its own. In the account all of it is one document (account.ts).

export interface GameProgress {
  done: string[]; // lesson ids marked finished
  correct: string[]; // `${lessonId}:${questionIndex}` answered correctly at least once
  quizBest: Record<string, number>; // lessonId -> best stars (0–3)
  games: Record<string, number>; // gameId -> best stars (0–3), or best score for the speed round
}

export interface Remembered { step: number; due: string } // due is a local date, YYYY-MM-DD
export type Memory = Record<string, Remembered>;

export type CourseId = 'salah' | 'wudu' | 'islam';
export type DailyTask = 'lesson' | 'lines' | 'salah' | 'wudu' | 'stories';
export interface Ticks { date: string; done: DailyTask[] }

/** The final examination of the Salah Course. Dates are local, YYYY-MM-DD, and empty before the day has come. */
export interface ExamResult {
  marks: Record<string, number>; // the best go at the questions: the marks for each part
  on: string; // the day of that go
  tries: number;
  prayed: string; // the day the two rak‘ahs went to the teacher
  way: '' | 'film' | 'class'; // on film, or in front of the teacher
}

/** One go at the questions. It stays on this device. */
export interface ExamPaper {
  seed: string; // which questions; empty before the first go
  answers: Record<string, string>;
  finished: boolean;
}

export interface CourseRecord {
  salah: GameProgress;
  wudu: GameProgress;
  islam: GameProgress;
  byHeart: Memory; // a line known in one course is known in the others
  exam: ExamResult;
  salahToday: Ticks;
  wuduToday: Ticks;
  islamToday: Ticks;
}

export const GAPS = [1, 3, 7, 14, 30]; // days until a line is reviewed again, longer each time

/** A local date, YYYY-MM-DD. */
export const dayFromNow = (days = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// ---------------------------------------------------------------------------
// Names on the device
// ---------------------------------------------------------------------------

/** The Salah Course is kept under the student’s own name, the way it always was. Another course adds its name. */
export const storeOf = (course: CourseId, key: string) => (course === 'salah' ? key : `${key}:${course}`);
export const progressAt = (store: string) => `orc-course-2027-game:${store}`;
export const memoryAt = (key: string) => `orc-memorise:${key}`;
export const ticksAt = (store: string) => `orc-course-today:${store}`;
export const examAt = (key: string) => `orc-exam:${key}`;
export const paperAt = (key: string) => `orc-exam-paper:${key}`;

// ---------------------------------------------------------------------------
// Reading: anything that is damaged or strange is left out
// ---------------------------------------------------------------------------

const parse = (text: string | null): unknown => {
  try {
    return JSON.parse(text ?? 'null');
  } catch {
    return null;
  }
};
const fields = (v: unknown) => (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
const texts = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
const numbers = (v: unknown) => Object.fromEntries(Object.entries(fields(v)).filter(([, n]) => typeof n === 'number')) as Record<string, number>;
const date = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) ? v : '');

const cleanProgress = (v: unknown): GameProgress => {
  const { done, correct, quizBest, games } = fields(v);
  return { done: texts(done), correct: texts(correct), quizBest: numbers(quizBest), games: numbers(games) };
};
const cleanMemory = (v: unknown): Memory => Object.fromEntries(Object.entries(fields(v)).flatMap(([id, r]) => {
  const { step, due } = fields(r);
  return typeof step === 'number' && GAPS[step] && date(due) ? [[id, { step, due: date(due) }]] : [];
}));
const cleanTicks = (v: unknown): Ticks => {
  const { date: day, done } = fields(v);
  return { date: typeof day === 'string' ? day : '', done: texts(done) as DailyTask[] };
};
const cleanExam = (v: unknown): ExamResult => {
  const { marks, on, tries, prayed, way } = fields(v);
  return { marks: numbers(marks), on: date(on), tries: typeof tries === 'number' ? tries : 0, prayed: date(prayed), way: date(prayed) && (way === 'film' || way === 'class') ? way : '' };
};

/** The first version of the course kept only a list of finished lessons, under another name. */
export const progressFrom = (text: string | null, store: string) => cleanProgress(text ? parse(text) : { done: parse(readText(`orc-course-2027-done:${store}`)) });
export const memoryFrom = (text: string | null) => cleanMemory(parse(text));
export const ticksFrom = (text: string | null) => cleanTicks(parse(text));
export const examFrom = (text: string | null) => cleanExam(parse(text));
export const paperFrom = (text: string | null): ExamPaper => {
  const { seed, answers, finished } = fields(parse(text));
  return {
    seed: typeof seed === 'string' ? seed : '',
    answers: Object.fromEntries(Object.entries(fields(answers)).filter(([, a]) => typeof a === 'string')) as Record<string, string>,
    finished: finished === true,
  };
};

// ---------------------------------------------------------------------------
// Joining the records of two devices: whatever was won on either of them stays won
// ---------------------------------------------------------------------------

const both = <T,>(a: T[], b: T[]) => [...new Set([...a, ...b])];
const best = (a: Record<string, number>, b: Record<string, number>) => ({ ...a, ...Object.fromEntries(Object.entries(b).filter(([k, n]) => !(a[k] >= n))) });

const joinProgress = (a: GameProgress, b: GameProgress): GameProgress => ({ done: both(a.done, b.done), correct: both(a.correct, b.correct), quizBest: best(a.quizBest, b.quizBest), games: best(a.games, b.games) });

/** The day a line was last said. The next review is always counted from there. A day still to come is from a wrong clock. */
const saidOn = ({ step, due }: Remembered) => {
  const d = new Date(`${due}T12:00:00`);
  d.setDate(d.getDate() - GAPS[step]);
  return d.getTime() > Date.now() + 36 * 3600_000 ? 0 : d.getTime();
};
/** What was said last counts. Within one day that is the lower step: a line can only go back to step 0 after it was remembered. */
const joinMemory = (a: Memory, b: Memory): Memory => ({ ...a, ...Object.fromEntries(Object.entries(b).filter(([id, r]) => !a[id] || (saidOn(r) - saidOn(a[id]) || a[id].step - r.step) > 0)) });

const joinTicks = (a: Ticks, b: Ticks): Ticks => {
  if (a.date === b.date) return { date: a.date, done: both(a.done, b.done) };
  return [a, b].find((t) => t.date === dayFromNow()) ?? (a.date > b.date ? a : b);
};

export const sumOf = (marks: Record<string, number>) => Object.values(marks).reduce((a, b) => a + b, 0);

/** True when ‘b’ is the go that counts: the better one, or the earlier one when they are equal. The last line only makes sure that every device picks the same. */
const isBetterGo = (a: ExamResult, b: ExamResult) => {
  const more = sumOf(b.marks) - sumOf(a.marks);
  if (more) return more > 0;
  if (a.on !== b.on) return b.on !== '' && (a.on === '' || b.on < a.on);
  return JSON.stringify(inOrder(b.marks)) > JSON.stringify(inOrder(a.marks));
};
/** For the two rak‘ahs it is the last time that they went to the teacher, and a film before “in class”. */
const joinExam = (a: ExamResult, b: ExamResult): ExamResult => {
  const { marks, on } = isBetterGo(a, b) ? b : a;
  const { prayed, way } = `${b.prayed} ${b.way}` > `${a.prayed} ${a.way}` ? b : a;
  return { marks, on, tries: Math.max(a.tries, b.tries), prayed, way };
};

// ---------------------------------------------------------------------------
// The whole record
// ---------------------------------------------------------------------------

interface Part<T> { at: (key: string) => string; read: (key: string) => T; clean: (v: unknown) => T; join: (a: T, b: T) => T }

const progressPart = (course: CourseId): Part<GameProgress> => {
  const at = (key: string) => progressAt(storeOf(course, key));
  return { at, read: (key) => progressFrom(readText(at(key)), storeOf(course, key)), clean: cleanProgress, join: joinProgress };
};
const ticksPart = (course: CourseId): Part<Ticks> => {
  const at = (key: string) => ticksAt(storeOf(course, key));
  return { at, read: (key) => ticksFrom(readText(at(key))), clean: cleanTicks, join: joinTicks };
};

const PARTS: { [K in keyof CourseRecord]: Part<CourseRecord[K]> } = {
  salah: progressPart('salah'),
  wudu: progressPart('wudu'),
  islam: progressPart('islam'),
  byHeart: { at: memoryAt, read: (key) => memoryFrom(readText(memoryAt(key))), clean: cleanMemory, join: joinMemory },
  exam: { at: examAt, read: (key) => examFrom(readText(examAt(key))), clean: cleanExam, join: joinExam },
  salahToday: ticksPart('salah'),
  wuduToday: ticksPart('wudu'),
  islamToday: ticksPart('islam'),
};
const NAMES = Object.keys(PARTS) as (keyof CourseRecord)[];

const eachPart = (fn: (name: keyof CourseRecord) => unknown) => Object.fromEntries(NAMES.map((name) => [name, fn(name)])) as unknown as CourseRecord;

/** The record in the account, from its text. */
export const recordFrom = (text: string): CourseRecord => {
  const v = fields(parse(text));
  return eachPart((name) => PARTS[name].clean(v[name]));
};

/** In one fixed order, so that two records with the same things in them are the same text. */
const inOrder = (v: unknown): unknown => {
  if (Array.isArray(v)) return [...v].sort();
  if (!v || typeof v !== 'object') return v;
  return Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, inOrder(x)]));
};

/** This device’s record as one text for the account. ‘last’ is the text that is there now: a part that only a newer version of the site knows is kept. */
export const recordText = (key: string, last: string) => JSON.stringify(inOrder({ ...fields(parse(last)), ...eachPart((name) => PARTS[name].read(key)) }));

/** The record in the account, together with what is on this device. */
export const withDevice = (key: string, account: CourseRecord) => eachPart(<K extends keyof CourseRecord>(name: K) => {
  const { read, join } = PARTS[name] as Part<CourseRecord[K]>;
  return join(read(key), account[name]);
});

/** Adds what the account has to this device. Returns whether there was anything new. */
export function addToDevice(key: string, text: string) {
  const joined = withDevice(key, recordFrom(text));
  const news = NAMES.filter((name) => JSON.stringify(joined[name]) !== JSON.stringify(PARTS[name].read(key)));
  news.forEach((name) => writeText(PARTS[name].at(key), JSON.stringify(joined[name])));
  return news.length > 0;
}
