import { TOPICS, type Topic, type TopicLesson } from '@/content/course-topics';
import type { GameProgress } from './useCourseProgress';

export const FINAL_KEY = 'final-salah-challenge'; // progress key for the final challenge

/** A lesson with nothing to learn by heart is finished when its game is. */
export const lessonDone = (l: TopicLesson, p: GameProgress) => (!l.lines.length || l.memo in p.games) && l.activity.id in p.games;
export const challengeDone = (t: Topic, p: GameProgress) => (p.quizBest[t.reviewKey] ?? 0) > 0;
export const topicDone = (t: Topic, p: GameProgress) => t.lessons.every((l) => lessonDone(l, p)) && challengeDone(t, p);

export const SALAH_TOPICS = TOPICS.filter((t) => !t.extra);
export const SALAH_LESSONS = SALAH_TOPICS.flatMap((t) => t.lessons);

/** The first lesson or challenge a student has not finished, in course order. */
export function nextStop(p: GameProgress, topics = SALAH_TOPICS): { topic: Topic; part: string; title: string } | null {
  for (const topic of topics) {
    const lesson = topic.lessons.find((l) => !lessonDone(l, p));
    if (lesson) return { topic, part: lesson.id, title: lesson.title };
    if (!challengeDone(topic, p)) return { topic, part: 'challenge', title: 'Topic challenge' };
  }
  return null;
}
