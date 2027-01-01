import { listPractice, type Student } from './api';
import { validSession, type Session } from './auth';
import { FirestoreError, countAbove, deleteDoc, getDoc, listDocs, putDoc, topDocs, type Doc } from './firestore';

// The leader board of the courses. Every student has one line: a first name, one letter of the last name, the lessons finished and
// the stars won in all the courses together. Whoever finished more lessons is higher; with the same number of lessons, the stars decide.
// Students write their own line, and a teacher’s page brings all the lines up to date (board in firestore.rules).

export const TOP = 10; // the page of the students shows no more than this, so nobody is shown as the last

export interface Work { lessons: number; stars: number }
interface Line extends Work { name: string }
interface Saved extends Line { score: number } // one number for the order, so that the database can sort by it
export interface Placed extends Line { id: string; place: number } // id: the uid of the student, because a username shows more of the last name
export interface Board {
  top: Placed[];
  own?: Omit<Placed, 'name'>; // only for the student who looks at it
  left?: boolean; // this student is not on the board
}

const token = async (s: Session) => (await validSession(s)).idToken;

/** The rules ask for exactly this name, so that nobody can write another one. */
export const boardName = ({ firstName, lastName }: Pick<Student, 'firstName' | 'lastName'>) => (lastName ? `${firstName} ${lastName.slice(0, 1)}.` : firstName);

const scoreOf = ({ lessons, stars }: Work) => lessons * 10_000 + stars; // the same as in the rules
const started = (w: Work) => scoreOf(w) > 0;

/** The highest first. Whoever has the same number of lessons and of stars has the same place. */
export const withPlaces = (lines: (Line & { id: string })[]): Placed[] => {
  const sorted = [...lines].sort((a, b) => scoreOf(b) - scoreOf(a) || a.name.localeCompare(b.name));
  return sorted.map((l) => ({ ...l, place: sorted.findIndex((x) => scoreOf(x) === scoreOf(l)) + 1 }));
};
const plain = ({ id, data }: Doc<Saved>) => ({ id, name: data.name, lessons: data.lessons, stars: data.stars });
const save = (id: string, { name, lessons, stars }: Line, t: string) => putDoc(`board/${id}`, { name, lessons, stars, score: scoreOf({ lessons, stars }) }, t);

/** For a student, who also brings their own line up to date, or for a teacher (‘student’ left out). */
export async function readBoard(s: Session, { lessons, stars }: Work, student?: Student): Promise<Board> {
  const t = await token(s);
  const on = Boolean(student && !student.offBoard && started({ lessons, stars }));
  // Without their own new line the others can still be shown.
  if (on) await save(student!.uid, { name: boardName(student!), lessons, stars }, t).catch(() => undefined);
  const [top, above] = await Promise.all([topDocs<Saved>('board', 'score', TOP, t), on ? countAbove('board', 'score', scoreOf({ lessons, stars }), t) : 0]);
  return { top: withPlaces(top.map(plain)), own: on ? { id: student!.uid, place: above + 1, lessons, stars } : undefined, left: student?.offBoard };
}

export interface FullBoard { lines: Placed[]; out: Doc<Student>[]; waiting: number } // waiting: students who have nothing yet

/** For teachers: counts the lessons and stars of every student again from what is saved in the accounts, and corrects the board. */
export async function refreshBoard(s: Session, students: Doc<Student>[]): Promise<FullBoard> {
  const t = await token(s);
  const active = students.filter((x) => x.data.active !== false);
  const on = active.filter((x) => !x.data.offBoard);
  const [before, practices] = await Promise.all([listDocs<Saved>('board', t), listPractice(s, on.map((x) => x.data.username))]);
  const lines = on.flatMap(({ data }) => {
    const { lessons = 0, stars = 0 } = practices[data.username] ?? {};
    return started({ lessons, stars }) ? [{ id: data.uid, name: boardName(data), lessons, stars }] : [];
  });
  const old = new Map(before.map((d) => [d.id, d.data]));
  const wrong = lines.filter((l) => old.get(l.id)?.score !== scoreOf(l) || old.get(l.id)?.name !== l.name);
  const gone = before.filter((d) => !lines.some((l) => l.id === d.id));
  await Promise.all([
    ...wrong.map((l) => save(l.id, l, t)),
    ...gone.map((d) => deleteDoc(`board/${d.id}`, t)),
  ]);
  return { lines: withPlaces(lines), out: active.filter((x) => x.data.offBoard), waiting: on.length - lines.length };
}

/** False until the newest firestore.rules are published. */
export async function boardIsOn(s: Session): Promise<boolean> {
  try {
    await getDoc('board/nobody', await token(s));
    return true;
  } catch (e) {
    if (e instanceof FirestoreError && e.status === 403) return false;
    throw e;
  }
}
