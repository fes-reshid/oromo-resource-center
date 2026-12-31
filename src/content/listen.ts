// The public listening page, oromorc.org/listen: the words of the salah in the order we say them.
// The codes on the printed papers open it, so the ids here must not change.

import { PASSAGES } from './course-passages';
import { TOPICS, type MatnLine } from './course-topics';
import { DUAS } from './salah-duas';

export interface ListenPart { id: string; title: string; when: string; lines: MatnLine[] }

const linesOf = (lessonId: string) => TOPICS.flatMap((t) => t.lessons).find((l) => l.id === lessonId)?.lines ?? [];
const text = (id: string): ListenPart[] => PASSAGES.filter((p) => p.id === id).map(({ title, when, items }) => ({
  id,
  title,
  when,
  // “Seeking refuge” ends with the Bismillah that al-Fatihah starts with: once is enough when the whole salah is played
  lines: items.map((i) => i.line).filter((l) => id === 'fatihah' || l.audio !== 'fatihah-1'),
}));

export const LISTEN_PARTS: ListenPart[] = [
  { id: 'after-wudu', title: 'Before and after wudu', when: 'So we are ready to pray', lines: linesOf('wudu-duas') },
  { id: 'takbir', title: 'The opening takbir', when: 'This starts the salah', lines: linesOf('start-prayer').slice(0, 1) },
  ...['opening-dua', 'seek-refuge', 'fatihah', 'ikhlas', 'ruku', 'sujud', 'tahiyyat', 'salawat', 'four-protections', 'the-salam'].flatMap(text),
];

export const VIDEO_ID = 'nine-conditions';
export const DUAS_ID = 'all-the-duas'; // under it is every du‘a, with its own id

/** Where the code on a printed paper goes: straight to its text when that text can be heard, or to the top of the page. */
export const listenAddress = (id?: string) => `https://oromorc.org/listen${id && [VIDEO_ID, DUAS_ID, ...[...LISTEN_PARTS, ...DUAS].map((p) => p.id)].includes(id) ? `#${id}` : ''}`;
