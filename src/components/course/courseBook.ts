import type { QuizQuestion } from '@/content/course-january-2027';
import { PASSAGES, type Passage } from '@/content/course-passages';
import { TOPICS, type Topic } from '@/content/course-topics';
import { FINAL_KEY } from './topicProgress';

/** What is in one course. The pages that both courses share read everything from here. */
export interface CourseBook {
  id: 'salah' | 'wudu';
  title: string;
  topics: Topic[];
  shelves: Pick<Topic, 'id' | 'title' | 'extra'>[]; // the headings over the texts to learn by heart
  passages: Passage[];
  byHeart: string; // the Arabic over the list of texts
  final: { key: string; count: number; first: string; questions: { key: string; list: QuizQuestion[] }[] }; // first: what to finish before it opens
}

export const mainTopics = (b: CourseBook) => b.topics.filter((t) => !t.extra);
export const lessonsOf = (b: CourseBook) => mainTopics(b).flatMap((t) => t.lessons);

/** The lines that count for the course. An extra topic has its own. */
export const linesOf = (b: CourseBook) => b.passages.filter((p) => !b.shelves.find((s) => s.id === p.topic)?.extra).flatMap((p) => p.items);

export const questionsOf = (topics: Topic[]) => topics.map((t) => ({ key: t.reviewKey, list: t.review }));

/** The stars of the Salah Course are saved under the student’s own name, the way they always were. Another course adds its name. */
export const storeOf = (id: CourseBook['id'], progressKey: string) => (id === 'salah' ? progressKey : `${progressKey}:${id}`);

export const SALAH: CourseBook = {
  id: 'salah',
  title: 'The Salah Course',
  topics: TOPICS,
  shelves: TOPICS,
  passages: PASSAGES,
  byHeart: 'أَحْفَظُ صَلَاتِي',
  final: { key: FINAL_KEY, count: 15, first: 'Finish every lesson in Parts 1, 2 and 3 first.', questions: questionsOf(TOPICS.filter((t) => !t.extra)) },
};
