// The texts students learn by heart, picked out of the lessons in the order they are said.
// Nothing is typed again here: a long line is split by counting its words.

import { itemOf, pieceOf } from './ayat';
import { TOPICS, type MatnLine } from './course-topics';

export interface PassageItem {
  id: string; // key for what a student knows by heart; changing it loses their saved progress
  name: string;
  line: MatnLine; // what is learned: a line, or the golden part of an ayah
  whole: MatnLine; // what is shown: an ayah is always whole
}

export interface Chunk { ar: string; tr: string; en?: string } // the meaning is only kept for lists, where one part is one line

export interface Passage {
  id: string; // progress key for the activities
  topic: string;
  title: string;
  when: string; // when we say it, or what it is
  list?: boolean; // a numbered list, shown one under the other
  items: PassageItem[];
  chunks: Chunk[]; // the parts in order; empty when there is no order to learn
}

/** How many words go in each part of a line: Arabic first, then how it sounds. */
const CUTS: Record<string, [number[], number[]]> = {
  'w1d1-memo-taharah:9-108': [[5, 3], [3, 2]],
  'w1d1-memo-wudu:0': [[5, 2, 2], [4, 2, 2]],
  'w1d1-memo-how-wudu:0': [[8, 2, 3, 2, 3], [6, 2, 3, 2, 3]],
  'w1d2-memo-what-is-salah:0': [[6, 2, 2, 1], [5, 1, 2, 1]],
  'w1d2-memo-why-we-pray:0': [[3, 4, 1, 3], [2, 4, 1, 3]],
  'w1d2-memo-why-we-pray:1': [[3, 2, 1], [2, 1, 1]],
  'w1d3-memo-what-is-a-rukn:0': [[2, 3], [3, 4]],
  'memo-pillars-stand:3': [[2, 3, 2], [2, 3, 1]],
  'memo-if-we-forget:0': [[3, 1, 1], [3, 1, 1]],
  'w1d1-memo-start-prayer:2': [[2, 3], [2, 1]],
  'memo-say-sujud:2': [[4, 2, 2], [3, 1, 3]],
  'memo-say-tahiyyat:0': [[2, 2], [2, 2]],
  'memo-say-tahiyyat:1': [[4, 3], [3, 4]],
  'memo-say-tahiyyat:2': [[2, 4], [2, 3]],
  'memo-say-salawat:0': [[4, 3], [4, 4]],
  'memo-say-salawat:1': [[4, 3, 3], [4, 4, 2]],
  'memo-say-salawat:2': [[4, 3], [4, 4]],
  'memo-say-salawat:3': [[4, 3, 3], [4, 4, 2]],
  'is-memo-islam:0': [[2, 3], [1, 1]],
  'is-memo-breaks:0': [[4, 3], [3, 2]],
  'is-memo-kind:0': [[8, 4], [4, 3]],
  'is-memo-4:1': [[2, 2], [1, 2]],
  'is-memo-8:1': [[3, 2, 2], [2, 2, 3]],
  'is-memo-strong:0': [[6, 2, 2, 2, 3], [5, 2, 2, 2, 3]],
  'is-memo-dua:1': [[4, 5, 4], [4, 6, 5]],
  'is-memo-dua:2': [[4, 3, 5, 3], [4, 3, 5, 2]],
};

const tidy = (s: string) => s.replace(/[،,]\s*$/, '');

const byCount = (text: string, counts: number[]) => {
  const words = text.split(' ');
  if (counts.reduce((a, b) => a + b, 0) !== words.length) return null;
  let at = 0;
  return counts.map((n) => tidy(words.slice(at, (at += n)).join(' ')));
};

/** Splits a line where it says to, or at its commas. Arabic and sound always split into the same number of parts. */
export function chunksOf({ id, line }: PassageItem): Chunk[] {
  const cut = CUTS[id];
  const ar = cut ? byCount(line.ar, cut[0]) : line.ar.split('، ');
  const tr = cut ? byCount(line.tr, cut[1]) : line.tr.split(', ');
  if (!ar || !tr || ar.length !== tr.length) return [{ ar: tidy(line.ar), tr: tidy(line.tr) }];
  return ar.map((a, i) => ({ ar: a, tr: tr[i] }));
}

/** The first words of a text. */
export function startOf({ chunks, items: [item] }: Passage) {
  const { ar } = chunks[0] ?? item.line;
  return pieceOf(item, ar, ar !== item.line.ar);
}

/** Lines from one lesson, all of them or from one place to another. */
const take = (lessonId: string, from = 0, to?: number): PassageItem[] => {
  const lesson = TOPICS.flatMap((t) => t.lessons).find((l) => l.id === lessonId);
  if (!lesson) return [];
  return lesson.lines
    .map((line, i) => itemOf(
      line.memory ?? `${lesson.memo}:${i}`,
      line.label?.startsWith('Part ') ? `${lesson.title}, ${line.label.toLowerCase()}` : line.label ?? (lesson.lines.length > 1 ? `${lesson.title}, line ${i + 1}` : lesson.title),
      line,
    ))
    .slice(from, to);
};

type Spec = Omit<Passage, 'chunks'> & { loose?: boolean }; // loose: the lines are not said in any order

const passage = ({ loose, ...p }: Spec): Passage => ({
  ...p,
  chunks: loose ? [] : p.list ? p.items.map((i) => ({ ar: i.line.ar, tr: i.line.tr, en: i.line.en })) : p.items.flatMap(chunksOf),
});

export const PASSAGES: Passage[] = [
  { id: 'being-pure', topic: 'purity', title: 'Being pure', when: 'A hadith and an ayah about being clean', items: take('taharah'), loose: true },
  { id: 'no-wudu', topic: 'purity', title: 'No salah without wudu', when: 'A hadith about wudu', items: take('wudu') },
  { id: 'ayah-of-wudu', topic: 'purity', title: 'The ayah of wudu', when: 'Where Allah teaches us how to make wudu', items: take('how-wudu') },
  { id: 'after-wudu', topic: 'purity', title: 'After wudu', when: 'What we say when wudu is finished', items: take('wudu-duas', 1) },
  { id: 'eating', topic: 'purity', title: 'The manners of eating', when: 'What the Prophet ﷺ told a young boy', items: take('eating') },

  { id: 'first-question', topic: 'salah', title: 'The first question', when: 'What we are asked about first', items: take('what-is-salah') },
  { id: 'to-remember-me', topic: 'salah', title: 'To remember Allah', when: 'Why we pray', items: take('why-we-pray', 0, 1) },
  { id: 'salah-protects', topic: 'salah', title: 'Salah protects us', when: 'What salah does for us', items: take('why-we-pray', 1) },
  { id: 'pray-like-me', topic: 'salah', title: 'Pray as I pray', when: 'The hadith of our whole course', items: take('how-we-pray') },

  { id: 'nine-conditions', topic: 'conditions', title: 'The 9 conditions', when: 'What must be ready before we pray', list: true, items: [...take('conditions-1-5'), ...take('conditions-6-9')] },
  { id: 'three-conditions', topic: 'conditions', title: 'Three proofs', when: 'The proofs for wudu, the Qiblah and the intention', items: take('conditions-of-salah'), loose: true },

  { id: 'fourteen-pillars', topic: 'pillars', title: 'The 14 pillars', when: 'What salah cannot stand without', list: true, items: [...take('pillars-stand', 0, 3), ...take('pillars-bow'), ...take('pillars-finish')] },
  { id: 'be-still', topic: 'pillars', title: 'Be still in salah', when: 'What the Prophet ﷺ taught the man who rushed', items: take('what-is-a-rukn', 1) },
  { id: 'fatihah-hadith', topic: 'pillars', title: 'No salah without al-Fatihah', when: 'The proof for pillar 3', items: take('pillars-stand', 3) },

  { id: 'eight-wajibat', topic: 'wajibat', title: 'The 8 wajibat', when: 'What we must do, and make up for if we forget', list: true, items: [...take('wajibat-1-4'), ...take('wajibat-5-8')] },
  { id: 'if-we-forget', topic: 'wajibat', title: 'If we forget', when: 'The hadith of the two extra sujuds', items: take('if-we-forget') },

  { id: 'the-sunan', topic: 'sunan', title: 'The sunan', when: 'What brings more reward', list: true, items: [...take('sunan-said'), ...take('sunan-done')], loose: true },

  { id: 'eight-breaks', topic: 'breaks', title: 'The 8 things that break the salah', when: 'Mubxilaatu salaati, what we keep away from', list: true, items: [...take('breaks-1-4'), ...take('breaks-5-8')] },

  { id: 'opening-dua', topic: 'standing', title: 'The opening du‘a', when: 'After the opening takbir', items: take('say-opening') },
  { id: 'seek-refuge', topic: 'standing', title: 'Seeking refuge', when: 'Before we recite', items: take('start-prayer', 2) },
  { id: 'fatihah', topic: 'standing', title: 'Surah al-Fatihah', when: 'In every rak‘ah', items: take('say-fatihah') },
  { id: 'ikhlas', topic: 'standing', title: 'Surah al-Ikhlas', when: 'After al-Fatihah, in the first two rak‘ahs', items: take('say-ikhlas') },

  { id: 'ruku', topic: 'words-of-salah', title: 'Bowing and rising', when: 'In ruku‘, and as we stand up from it', items: take('say-ruku') },
  { id: 'sujud', topic: 'words-of-salah', title: 'Sujud and sitting', when: 'In sujud, and between the two sujuds', items: take('say-sujud', 0, 2), loose: true },
  { id: 'closest', topic: 'words-of-salah', title: 'The closest we are', when: 'A hadith about sujud', items: take('say-sujud', 2) },
  { id: 'tahiyyat', topic: 'words-of-salah', title: 'At-Tahiyyat', when: 'In the first and the last sitting', items: take('say-tahiyyat') },
  { id: 'salawat', topic: 'words-of-salah', title: 'Salawat on the Prophet ﷺ', when: 'In the last sitting, after at-Tahiyyat', items: take('say-salawat') },
  { id: 'four-protections', topic: 'words-of-salah', title: 'The four protections', when: 'Just before the salam', items: take('say-ending', 0, 2) },
  { id: 'the-salam', topic: 'words-of-salah', title: 'The salam', when: 'To end the salah, right and then left', items: take('say-ending', 2) },
].map(passage);

/** Every line of the Salah Course that is learned by heart. */
export const SALAH_LINES = PASSAGES.flatMap((p) => p.items);
