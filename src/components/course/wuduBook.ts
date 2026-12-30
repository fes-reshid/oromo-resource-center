import { BookOpenCheck, Droplet, Droplets, Ear, Flame, Heart, Landmark, Leaf, ListOrdered, MonitorPlay, Star, Trophy } from 'lucide-react';
import { DUA_REVIEW, WUDU_PARTS, WUDU_PASSAGES, WUDU_TOPICS } from '@/content/wudu-course';
import { lessonsOf, questionsOf, type CourseBook } from './courseBook';
import type { Badge } from './HomeParts';
import { lessonDone, topicDone } from './topicProgress';
import type { GameProgress, Level } from './useCourseProgress';
import type { Memory } from './useMemory';

/** The Wudu Course, for the pages that every course shares. */
export const WUDU: CourseBook = {
  id: 'wudu',
  title: 'The Wudu Course',
  address: 'wudu',
  topics: WUDU_TOPICS,
  shelves: [{ id: 'wd-dua', title: 'The du‘a after wudu' }, ...WUDU_TOPICS],
  passages: WUDU_PASSAGES,
  byHeart: 'أَحْفَظُ دُعَائِي',
  final: { key: 'final-wudu-challenge', count: 12, first: 'Finish every lesson in Parts 1, 2 and 3 first.', questions: [...questionsOf(WUDU_TOPICS), { key: 'wd-dua-review', list: DUA_REVIEW }] },
};

// Progress keys of the pages this course has of its own
export const WATCHED = 'wd-dua-watched';
export const LAMPS = 'wd-lamps'; // stars, 1 to 3
export const WALK = 'wd-walk'; // stars, 1 to 3

/** The texts of the du‘a, which count as known when it is said from the heart. */
export const DUA_LINES = WUDU_PASSAGES[0].items;

/** From one drop to the ocean. */
export const WUDU_LEVELS: Level[] = [
  { name: 'Drop', min: 0 },
  { name: 'Spring', min: 120 },
  { name: 'Stream', min: 260 },
  { name: 'River', min: 420 },
  { name: 'Waterfall', min: 600 },
  { name: 'Lake', min: 800 },
  { name: 'Sea', min: 1050 },
  { name: 'Ocean', min: 1350 },
];

export function wuduBadges(p: GameProgress, m: Memory): Badge[] {
  const part = (n: number) => WUDU_PARTS[n - 1].topics.every((id) => topicDone(WUDU_TOPICS.find((t) => t.id === id)!, p));
  const stars = (id: string) => p.games[id] ?? 0;
  return [
    { title: 'First drop', how: 'Finish one lesson', icon: Droplet, won: lessonsOf(WUDU).some((l) => lessonDone(l, p)) },
    { title: 'Know my wudu', how: 'Finish Part 1', icon: BookOpenCheck, won: part(1) },
    { title: 'Make my wudu', how: 'Finish Part 2', icon: Droplets, won: part(2) },
    { title: 'Keep my wudu', how: 'Finish Part 3', icon: Landmark, won: part(3) },
    { title: 'Water saver', how: '3 stars in “Saver or waster?”', icon: Leaf, won: stars('wd-play-save') === 3 },
    { title: 'Step by step', how: 'Know which step comes next', icon: ListOrdered, won: stars(WALK) >= 2 },
    { title: 'On my own', how: 'Make a whole wudu from memory', icon: Star, won: stars(WALK) === 3 },
    { title: 'I listened', how: 'Watch our teacher’s video', icon: MonitorPlay, won: WATCHED in p.games },
    { title: 'Eight lamps', how: 'Light all eight lamps', icon: Flame, won: LAMPS in p.games },
    { title: 'My du‘a', how: 'Know the du‘a by heart', icon: Heart, won: DUA_LINES.every((i) => m[i.id]) },
    { title: 'Said it aloud', how: 'Say the du‘a to someone with no help', icon: Ear, won: stars('heart-after-wudu-say') === 3 },
    { title: 'Wudu star', how: 'Win a star in the final challenge', icon: Trophy, won: (p.quizBest[WUDU.final.key] ?? 0) > 0 },
  ];
}
