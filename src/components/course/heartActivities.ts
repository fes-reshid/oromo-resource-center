import { CloudFog, Ear, Footprints, Forward, Gem, Languages, ListOrdered, PenLine, type LucideIcon } from 'lucide-react';
import { pieceOf } from '@/content/ayat';
import type { Game } from '@/content/course-january-2027';
import { PASSAGES, chunksOf, type Chunk, type Passage, type PassageItem } from '@/content/course-passages';
import type { MatnLine } from '@/content/course-topics';
import { GAPS, type Gap } from '@/content/missing-words';
import type { Posture } from '@/content/salah-walk';
import { shuffled } from './games';
import { wordsOf } from './memoriseLevels';
import type { GameProgress } from './useCourseProgress';
import type { Memory } from './useMemory';

// The ways to learn one text by heart, and what each activity asks.

export type Activity = 'steps' | 'beads' | 'next' | 'order' | 'missing' | 'meaning' | 'vanish' | 'say';

export const ACTIVITIES: Record<Activity, { title: string; text: string; icon: LucideIcon; colour: string }> = {
  steps: { title: 'Step by step', text: 'Learn one line at a time, in four small steps', icon: Footprints, colour: 'bg-emerald-700' },
  beads: { title: 'Golden beads', text: 'Say a line ten times and turn every bead to gold', icon: Gem, colour: 'bg-amber-600' },
  next: { title: 'What comes next?', text: 'Pick the part that follows', icon: Forward, colour: 'bg-sky-800' },
  order: { title: 'Put it in order', text: 'Tap the pieces in the right order', icon: ListOrdered, colour: 'bg-violet-800' },
  missing: { title: 'Missing word', text: 'Find the word that has gone', icon: PenLine, colour: 'bg-rose-700' },
  meaning: { title: 'Match the meaning', text: 'Know what you are saying', icon: Languages, colour: 'bg-teal-700' },
  vanish: { title: 'Vanishing words', text: 'Words disappear each time. Can you still say it?', icon: CloudFog, colour: 'bg-indigo-700' },
  say: { title: 'Say it to someone', text: 'A parent, a teacher or an older child listens', icon: Ear, colour: 'bg-emerald-900' },
};

export const starKey = (passage: Passage, activity: Activity) => `heart-${passage.id}-${activity}`;
export const beadKey = (item: PassageItem) => `beads-${item.id}`;

const share = (done: number, all: number) => (done === 0 ? 0 : done === all ? 3 : done * 2 >= all ? 2 : 1);

/** Stars won for one activity. Step by step and the beads count finished lines. */
export function starsFor(passage: Passage, activity: Activity, p: GameProgress, m: Memory) {
  if (activity === 'steps') return share(passage.items.filter((i) => m[i.id]).length, passage.items.length);
  if (activity === 'beads') return share(passage.items.filter((i) => beadKey(i) in p.games).length, passage.items.length);
  return p.games[starKey(passage, activity)] ?? 0;
}

const bare = (w: string) => w.replace(/[^\u0621-\u064A\u0671]/g, '');
const playable = (line: MatnLine) => wordsOf(line).length >= 3 && wordsOf(line).length <= 10;

/** Pieces to put in order, in small sets: the parts of the text, or the words of a line when it has no parts. */
export function orderSets(passage: Passage): Chunk[][] {
  const { chunks, items } = passage;
  if (chunks.length < 3) return items.filter((i) => playable(i.line)).slice(0, 4).map((i) => wordsOf(i.line).map((w) => ({ ar: w.replace('،', ''), tr: '' })));
  const sets = Math.ceil(chunks.length / 5);
  const size = Math.ceil(chunks.length / sets);
  return Array.from({ length: sets }, (_, i) => chunks.slice(i * size, (i + 1) * size));
}

/** Three choices for the part that follows, from this text first and then from the others of its topic. Never two that read the same. */
export function nextOptions(passage: Passage, others: Passage[], at: number, seed: string): Chunk[] {
  const right = passage.chunks[at];
  const pool = [
    ...shuffled(passage.chunks.filter((_, i) => i !== at - 1), `${seed}:own`),
    ...shuffled(others.filter((p) => p.topic === passage.topic).flatMap((p) => p.chunks), `${seed}:topic`),
  ];
  const picked = [right];
  for (const c of pool) {
    if (picked.length === 3) break;
    if (!picked.some((x) => bare(x.ar) === bare(c.ar))) picked.push(c);
  }
  return shuffled(picked, `${seed}:mix`);
}

export interface Blank { text: string; answer: string; options: string[] }

export function blankOf(passage: Passage, [line, word, ...others]: Gap): Blank {
  const item = passage.items[line];
  const words = wordsOf(item.line);
  const answer = words[word].replace('،', '');
  return { text: pieceOf(item, words.map((w, i) => (i === word ? w.replace(answer, '___') : w)).join(' ')), answer, options: [answer, ...others] };
}

/** The gaps chosen for this text, up to eight at a time. */
export const blanksFor = (passage: Passage, seed: string): Blank[] => shuffled(GAPS[passage.id] ?? [], `${seed}:gaps`).slice(0, 8).map((g) => blankOf(passage, g));

export interface Pick { line: MatnLine; answer: string; options: string[]; arabic: boolean } // arabic: the choices are Arabic, and the line is shown in English

/** Arabic to meaning, then meaning to Arabic, one after the other. */
export function meaningPicks(passage: Passage, seed: string): Pick[] {
  return shuffled(passage.items, seed).slice(0, 8).map((item, n) => {
    const others = shuffled(passage.items.filter((i) => bare(i.line.ar) !== bare(item.line.ar) && i.line.en !== item.line.en), `${seed}:${item.id}`).slice(0, 2);
    const arabic = n % 2 === 1;
    const text = (i: PassageItem) => pieceOf(i, arabic ? i.line.ar : i.line.en);
    return { line: item.whole, answer: text(item), options: shuffled([item, ...others].map(text), `${seed}:${n}`), arabic };
  });
}

/** Which activities suit this text, in the order to do them: learn it, play with it, then say it. */
export function activitiesFor(passage: Passage): { learn: Activity[]; play: Activity[]; say: Activity[] } {
  const play: Activity[] = [];
  if (passage.chunks.length >= 3) play.push('next');
  if (orderSets(passage).length) play.push('order');
  if (blanksFor(passage, 'check').length) play.push('missing');
  if (passage.items.length >= 3) play.push('meaning');
  return { learn: ['steps', 'beads'], play, say: ['vanish', 'say'] };
}

/** Where in the salah each thing is said: text, line, answer, position. */
export const WHEN: [string, number, string, Posture][] = [
  ['opening-dua', 0, 'After the opening takbir', 'stand'],
  ['seek-refuge', 0, 'Just before we recite', 'stand'],
  ['ruku', 0, 'While we are bowing', 'bow'],
  ['ruku', 1, 'While we rise from bowing', 'rise'],
  ['ruku', 2, 'When we stand straight again', 'stand'],
  ['sujud', 0, 'In sujud', 'sujud'],
  ['sujud', 1, 'Sitting between the two sujuds', 'sit'],
  ['tahiyyat', 0, 'In the first and the last sitting', 'sit'],
  ['salawat', 0, 'In the last sitting, after at-Tahiyyat', 'sit'],
  ['the-salam', 0, 'To finish the salah', 'salam'],
];

export const WHEN_ID = 'heart-when-do-we-say-it';

export const whenGame = (seed: string): Game => ({
  id: WHEN_ID,
  kind: 'match',
  module: 'topics',
  title: 'When do we say it?',
  intro: 'Match the words to their place in the salah.',
  pairs: shuffled(WHEN, seed).slice(0, 5).map(([id, line, right]) => ({ left: chunksOf(PASSAGES.find((p) => p.id === id)!.items[line])[0].ar, right })),
});
