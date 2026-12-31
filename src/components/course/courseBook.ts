import type { QuizQuestion } from '@/content/course-january-2027';
import { PASSAGES, type Passage } from '@/content/course-passages';
import { TOPICS, type Topic } from '@/content/course-topics';
import type { CourseId } from '@/lib/course/record';
import { FINAL_KEY } from './topicProgress';

/** What is in one course. The pages that all courses share read everything from here. */
export interface CourseBook {
  id: CourseId;
  title: string;
  address: string; // oromorc.org/…
  topics: Topic[];
  shelves: Pick<Topic, 'id' | 'title'>[]; // the headings over the texts to learn by heart
  passages: Passage[];
  byHeart: string; // the Arabic over the list of texts
  final: { key: string; title: string; count: number; questions: { key: string; list: QuizQuestion[] }[] }; // it opens when every topic is finished
}

export const lessonsOf = (b: CourseBook) => b.topics.flatMap((t) => t.lessons);
export const linesOf = (b: CourseBook) => b.passages.flatMap((p) => p.items);

export const questionsOf = (topics: Topic[]) => topics.map((t) => ({ key: t.reviewKey, list: t.review }));

export const SALAH: CourseBook = {
  id: 'salah',
  title: 'The Salah Course',
  address: 'course',
  topics: TOPICS,
  shelves: TOPICS,
  passages: PASSAGES,
  byHeart: 'أَحْفَظُ صَلَاتِي',
  final: { key: FINAL_KEY, title: 'The final examination', count: 15, questions: questionsOf(TOPICS) },
};
