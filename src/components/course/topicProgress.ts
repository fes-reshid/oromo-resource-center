import { TOPICS, type Topic, type TopicLesson } from '@/content/course-topics';
import type { GameProgress } from './useCourseProgress';

export const FINAL_KEY = 'final-salah-challenge'; // progress key for the final examination

/** A lesson with nothing to learn by heart is finished when its game is. */
export const lessonDone = (l: TopicLesson, p: GameProgress) => (!l.lines.length || l.memo in p.games) && l.activity.id in p.games;
/** A topic that was once part of a bigger one keeps the stars of that one. */
export const challengeStars = (t: Topic, p: GameProgress): number | undefined => {
  const won = [t.reviewKey, t.before ?? ''].filter((key) => key in p.quizBest).map((key) => p.quizBest[key]);
  return won.length ? Math.max(...won) : undefined;
};
export const challengeDone = (t: Topic, p: GameProgress) => (challengeStars(t, p) ?? 0) > 0;
export const topicDone = (t: Topic, p: GameProgress) => Boolean(t.before && p.quizBest[t.before]) || (t.lessons.every((l) => lessonDone(l, p)) && challengeDone(t, p));

export const SALAH_LESSONS = TOPICS.flatMap((t) => t.lessons);

/** A topic that was added while a student was already further in the course. It closes nothing for them. */
export const goneBy = (t: Topic, p: GameProgress) => Boolean(t.added) && TOPICS.slice(TOPICS.indexOf(t) + 1).some((later) => challengeDone(later, p) || later.lessons.some((l) => l.memo in p.games || l.activity.id in p.games));

/** Of the topics that come before something, the last one that is not finished. It opens when there is none left. */
export const waitsFor = (before: Topic[], p: GameProgress) => [...before].reverse().find((t) => !topicDone(t, p) && !goneBy(t, p));

/** The first lesson or challenge a student has not finished, in course order. */
export function nextStop(p: GameProgress, topics = TOPICS): { topic: Topic; part: string; title: string } | null {
  for (const topic of topics) {
    if (topicDone(topic, p)) continue;
    const lesson = topic.lessons.find((l) => !lessonDone(l, p));
    if (lesson) return { topic, part: lesson.id, title: lesson.title };
    if (!challengeDone(topic, p)) return { topic, part: 'challenge', title: 'Topic challenge' };
  }
  return null;
}
