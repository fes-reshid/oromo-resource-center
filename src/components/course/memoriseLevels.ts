import type { MatnLine } from '@/content/course-topics';

export const wordsOf = (line: MatnLine) => line.ar.split(' ');

/** False for a sign such as ﷺ, which is never hidden. */
export const canHide = (word: string) => /[\u0621-\u064A]/.test(word);

/** The first letter of an Arabic word, after any “wa”, “bi” or “al-”. */
export const firstLetter = (word: string) => word.match(/^(?:[بو][\u064B-\u0652]*)?(?:ال\u0652?)?.[\u064B-\u0652]*/)?.[0] ?? word;

export const LEVELS = [
  { name: 'Half hidden', help: 'Some words are hiding. Say the lines and fill them in.' },
  { name: 'First letters', help: 'Only the start of each word is showing. Can you say each word?' },
  { name: 'From memory', help: 'Everything is hidden now. Say it all from your heart.' },
];
