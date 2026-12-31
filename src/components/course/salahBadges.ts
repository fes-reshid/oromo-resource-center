import { BookOpenCheck, Ear, Flower2, Footprints, Heart, HeartHandshake, Lamp, Landmark, Moon, PenLine, ScrollText, Sprout, Star, Sun, TreePine, type LucideIcon } from 'lucide-react';
import { PARTS } from '@/content/course-plan';
import { PASSAGES } from '@/content/course-passages';
import { TOPICS } from '@/content/course-topics';
import { PRAYERS } from '@/content/salah-walk';
import { duasRead } from './duaProgress';
import { SALAH_LESSONS, goneBy, lessonDone, topicDone } from './topicProgress';
import type { GameProgress } from './useCourseProgress';
import type { ExamResult } from './useExam';
import type { Memory } from './useMemory';

export interface SalahBadge { title: string; how: string; icon: LucideIcon; won: boolean }

export function salahBadges(p: GameProgress, m: Memory, exam: ExamResult): SalahBadge[] {
  const byHeart = (id: string) => PASSAGES.find((x) => x.id === id)!.items.every((i) => m[i.id]);
  const lines = Object.keys(m).length;
  const part = (n: number) => PARTS[n - 1].topics.map((id) => TOPICS.find((t) => t.id === id)!).every((t) => topicDone(t, p) || goneBy(t, p));
  return [
    { title: 'First step', how: 'Finish one lesson', icon: Footprints, won: SALAH_LESSONS.some((l) => lessonDone(l, p)) },
    { title: 'Ready to pray', how: 'Finish Part 1', icon: Sprout, won: part(1) },
    { title: 'Know my prayer', how: 'Finish Part 2', icon: Landmark, won: part(2) },
    { title: 'Say my prayer', how: 'Finish Part 3', icon: BookOpenCheck, won: part(3) },
    { title: '5 lines', how: 'Know 5 lines by heart', icon: Flower2, won: lines >= 5 },
    { title: '25 lines', how: 'Know 25 lines by heart', icon: TreePine, won: lines >= 25 },
    { title: 'Al-Fatihah', how: 'Know all 7 ayat', icon: Sun, won: byHeart('fatihah') },
    { title: '14 pillars', how: 'Know them all by heart', icon: Star, won: byHeart('fourteen-pillars') },
    { title: 'At-Tahiyyat', how: 'Know it all by heart', icon: ScrollText, won: byHeart('tahiyyat') },
    { title: '10 lanterns', how: 'Say 10 du‘as of the salah aloud', icon: Lamp, won: duasRead(p) >= 10 },
    { title: 'Said it aloud', how: 'Say a text to someone with no help', icon: Ear, won: PASSAGES.some((x) => p.games[`heart-${x.id}-say`] === 3) },
    { title: 'Five prayers', how: 'Practise all five', icon: Moon, won: PRAYERS.every((x) => `pray-${x.id}` in p.games) },
    { title: 'From my heart', how: 'Practise a whole salah from memory', icon: Heart, won: PRAYERS.some((x) => p.games[`pray-${x.id}`] === 3) },
    { title: 'Six windows', how: 'Finish the questions of the final examination', icon: PenLine, won: exam.tries > 0 },
    { title: 'My two rak‘ahs', how: 'Show your salah to your teacher', icon: HeartHandshake, won: exam.prayed !== '' },
  ];
}
