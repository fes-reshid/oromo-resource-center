import { DUAS } from '@/content/salah-duas';
import { SALAH, lessonsOf, linesOf, textsOf, type CourseBook } from '@/components/course/courseBook';
import { duasRead } from '@/components/course/duaProgress';
import { lessonDone, nextStop } from '@/components/course/topicProgress';
import { LEVELS, levelFor, totalStars, totalXp, type Level } from '@/components/course/useCourseProgress';
import { ISLAM, ISLAM_LEVELS } from '@/components/course/islamBook';
import { WUDU, WUDU_LEVELS } from '@/components/course/wuduBook';
import type { CourseRecord, ExamResult, GameProgress, Memory } from './record';

// What someone has done in the courses, for teachers and for “My portal”.
// It needs the lessons of all the courses, so load it only when it is shown: await import('@/lib/course/summary').

export interface CourseSummary {
  id: CourseBook['id'];
  title: string;
  lessons: number;
  allLessons: number;
  lines: number; // known by heart
  allLines: number;
  stars: number;
  level: string;
  next: string; // the lesson or challenge that comes next, empty after the last one
  texts: string[]; // known by heart from start to end
  duas?: { said: number; all: number }; // the du‘as of the salah, which nobody has to know
}

export interface Practice {
  courses: CourseSummary[];
  lessons: number; // finished, in all the courses together
  stars: number;
  lines: number;
  started: boolean;
  exam: ExamResult; // the final examination of the Salah Course
  lastOn?: string; // when the account last got something new
}

const summaryOf = (book: CourseBook, progress: GameProgress, memory: Memory, levels: readonly Level[]): CourseSummary => {
  const [lessons, lines] = [lessonsOf(book), linesOf(book)];
  const next = nextStop(progress, book.topics);
  return {
    id: book.id,
    title: book.title,
    lessons: lessons.filter((l) => lessonDone(l, progress)).length,
    allLessons: lessons.length,
    lines: lines.filter((i) => memory[i.id]).length,
    allLines: lines.length,
    stars: totalStars(progress),
    level: levelFor(totalXp(progress), levels).current.name,
    next: next ? `${next.title} (${next.topic.title})` : '',
    texts: textsOf(book).filter((p) => p.items.every((i) => memory[i.id])).map((p) => (book.more?.passages.includes(p) ? `Du‘a: ${p.title}` : p.title)),
    duas: book.more && { said: duasRead(progress), all: DUAS.length },
  };
};

const BOOKS = { salah: SALAH, wudu: WUDU, islam: ISLAM };
const ALL_LESSONS = Object.values(BOOKS).flatMap(lessonsOf).length;

/** What counts on the leader board: the lessons finished and the stars won, in all the courses together. */
export function workFrom(record: Pick<CourseRecord, keyof typeof BOOKS>) {
  const lessons = (Object.keys(BOOKS) as (keyof typeof BOOKS)[]).flatMap((id) => lessonsOf(BOOKS[id]).filter((l) => lessonDone(l, record[id]))).length;
  return { lessons, stars: totalStars(record.salah) + totalStars(record.wudu) + totalStars(record.islam), allLessons: ALL_LESSONS };
}

export function practiceFrom({ salah, wudu, islam, byHeart, exam }: CourseRecord, lastOn?: string): Practice {
  const courses = [summaryOf(SALAH, salah, byHeart, LEVELS), summaryOf(WUDU, wudu, byHeart, WUDU_LEVELS), summaryOf(ISLAM, islam, byHeart, ISLAM_LEVELS)];
  const lessons = courses.reduce((n, c) => n + c.lessons, 0);
  const stars = courses.reduce((n, c) => n + c.stars, 0);
  const lines = new Set([SALAH, WUDU, ISLAM].flatMap(textsOf).flatMap((p) => p.items).filter((i) => byHeart[i.id]).map((i) => i.id)).size;
  return { courses, lessons, stars, lines, started: totalXp(salah) + totalXp(wudu) + totalXp(islam) + Object.keys(byHeart).length > 0, exam, lastOn };
}
