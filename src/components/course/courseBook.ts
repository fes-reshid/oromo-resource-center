import type { QuizQuestion } from '@/content/course-january-2027';
import { PASSAGES, type Passage } from '@/content/course-passages';
import { TOPICS, type Topic } from '@/content/course-topics';
import { DUA_PASSAGES } from '@/content/salah-duas';
import type { CourseId } from '@/lib/course/record';
import { FINAL_KEY } from './topicProgress';

/** Texts that nobody has to know, with a page of their own in one topic. They are counted on their own. ‘near’ are the topics that show the way to them. */
export interface More { topic: string; page: string; title: string; arabic: string; passages: Passage[]; near: string[] }

/** What is in one course. The pages that all courses share read everything from here. */
export interface CourseBook {
  id: CourseId;
  title: string;
  address: string; // oromorc.org/…
  topics: Topic[];
  shelves: Pick<Topic, 'id' | 'title'>[]; // the headings over the texts to learn by heart
  passages: Passage[];
  more?: More;
  byHeart: string; // the Arabic over the list of texts
  final: { key: string; title: string; count: number; questions: { key: string; list: QuizQuestion[] }[] }; // it opens when every topic is finished
}

export const lessonsOf = (b: CourseBook) => b.topics.flatMap((t) => t.lessons);
export const linesOf = (b: CourseBook) => b.passages.flatMap((p) => p.items);
export const textsOf = (b: CourseBook) => [...b.passages, ...(b.more?.passages ?? [])];

export const questionsOf = (topics: Topic[]) => topics.map((t) => ({ key: t.reviewKey, list: t.review }));

export const SALAH: CourseBook = {
  id: 'salah',
  title: 'The Salah Course',
  address: 'course',
  topics: TOPICS,
  shelves: TOPICS,
  passages: PASSAGES,
  more: { topic: 'sunan', page: 'duas', title: 'All the du‘as', arabic: 'أَدْعِيَةُ الصَّلَاة', passages: DUA_PASSAGES, near: ['sunan', 'standing', 'words-of-salah'] },
  byHeart: 'أَحْفَظُ صَلَاتِي',
  final: { key: FINAL_KEY, title: 'The final examination', count: 15, questions: questionsOf(TOPICS) },
};
