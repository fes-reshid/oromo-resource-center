import { BookHeart, Brain, Gift, HandHeart, Heart, HeartHandshake, Route, ScrollText, Shield, Sprout, Star, Trophy } from 'lucide-react';
import { ISLAM_PARTS, ISLAM_PASSAGES, ISLAM_TOPICS, TEN } from '@/content/islam-course';
import { lessonsOf, questionsOf, type CourseBook } from './courseBook';
import type { Badge } from './HomeParts';
import { lessonDone, topicDone } from './topicProgress';
import type { GameProgress, Level } from './useCourseProgress';
import type { Memory } from './useMemory';

/** “Keep My Islam Safe”, the course about the ten things, for the pages that every course shares. */
export const ISLAM: CourseBook = {
  id: 'islam',
  title: 'Keep My Islam Safe',
  address: 'ten-things',
  topics: ISLAM_TOPICS,
  shelves: [{ id: 'is-ten', title: 'The ten things' }, ...ISLAM_TOPICS],
  passages: ISLAM_PASSAGES,
  byHeart: 'أَحْفَظُ دِينِي',
  final: { key: 'final-islam-challenge', count: 15, first: 'Finish every lesson in Parts 1, 2 and 3 first.', questions: questionsOf(ISLAM_TOPICS) },
};

// Progress keys of the pages this course has of its own. All of them hold stars, 1 to 3.
export const POSTER_READ = 'is-poster';
export const SHIELDS = 'is-shields';
export const CHOICES = 'is-stories';

/** A good word is like a good tree: from a seed to a strong tree. */
export const ISLAM_LEVELS: Level[] = [
  { name: 'Seed', min: 0 },
  { name: 'Root', min: 120 },
  { name: 'Stem', min: 260 },
  { name: 'Branch', min: 420 },
  { name: 'Leaf', min: 600 },
  { name: 'Blossom', min: 800 },
  { name: 'Fruit', min: 1050 },
  { name: 'Strong tree', min: 1350 },
];

export function islamBadges(p: GameProgress, m: Memory): Badge[] {
  const topic = (id: string) => topicDone(ISLAM_TOPICS.find((t) => t.id === id)!, p);
  const part = (n: number) => ISLAM_PARTS[n - 1].topics.every(topic);
  const stars = (id: string) => p.games[id] ?? 0;
  const known = (id: string) => ISLAM_PASSAGES.find((t) => t.id === id)!.items.every((i) => m[i.id]);
  return [
    { title: 'First seed', how: 'Finish one lesson', icon: Sprout, won: lessonsOf(ISLAM).some((l) => lessonDone(l, p)) },
    { title: 'The best gift', how: 'Finish Part 1', icon: Gift, won: part(1) },
    { title: 'Allah alone', how: 'Finish numbers 1 to 3', icon: Heart, won: topic('is-tawhid') },
    { title: 'His way ﷺ', how: 'Finish numbers 4 to 6', icon: Star, won: topic('is-sunnah') },
    { title: 'On the path', how: 'Finish Part 3', icon: Route, won: part(3) },
    { title: 'Poster reader', how: 'Open all ten numbers', icon: ScrollText, won: POSTER_READ in p.games },
    { title: 'Ten shields', how: 'Win all ten shields', icon: Shield, won: SHIELDS in p.games },
    { title: 'Wise choices', how: '3 stars in “What would I do?”', icon: Brain, won: stars(CHOICES) === 3 },
    { title: 'All ten', how: 'Know the ten things by heart', icon: BookHeart, won: TEN.every((t) => m[t.memory]) },
    { title: 'Firm heart', how: 'Know the three du‘as by heart', icon: HandHeart, won: ['is-dua', 'is-dua-2', 'is-dua-3'].every(known) },
    { title: 'Kind and fair', how: 'Know “No guessing” by heart', icon: HeartHandshake, won: known('is-kind') },
    { title: 'Islam star', how: 'Win a star in the final challenge', icon: Trophy, won: (p.quizBest[ISLAM.final.key] ?? 0) > 0 },
  ];
}
