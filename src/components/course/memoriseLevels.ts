import type { MatnLine } from '@/content/course-topics';

export const wordsOf = (line: MatnLine) => line.ar.split(' ');

/** The words of a line, each with its number among the ones to learn by heart. Around the golden part of an ayah it is -1. */
export function placesOf(line: MatnLine, all = false) {
  const { parts, golden } = line;
  const words = wordsOf(line);
  if (!parts || !golden || all) return words.map((word, n) => ({ word, n }));
  const before = (part: number) => parts.slice(0, part).reduce((n, p) => n + p.ar.split(' ').length, 0);
  const [from, to] = [before(golden[0]), before(golden[1] + 1)];
  return words.map((word, i) => ({ word, n: i >= from && i < to ? i - from : -1 }));
}

/** A long ayah has smaller letters, and nobody has to read it three times. */
export const arabicSize = (line: MatnLine) => {
  const n = line.parts ? wordsOf(line).length : 0;
  return n > 25 ? '!text-[1.5rem] md:!text-[1.8rem]' : n > 12 ? '!text-[1.75rem] md:!text-[2.1rem]' : '';
};
export const readsFor = (line: MatnLine) => {
  const n = line.parts ? wordsOf(line).length : 0;
  return n > 20 ? 1 : n > 12 ? 2 : 3;
};

/** False for a sign such as ﷺ, which is never hidden. */
export const canHide = (word: string) => /[\u0621-\u064A]/.test(word);

/** The first letter of an Arabic word, after any “wa”, “bi” or “al-”. */
export const firstLetter = (word: string) => word.match(/^(?:[بو][\u064B-\u0652]*)?(?:ال\u0652?)?.[\u064B-\u0652]*/)?.[0] ?? word;

export const LEVELS = [
  { name: 'Half hidden', help: 'Some words are hiding. Say the lines and fill them in.' },
  { name: 'First letters', help: 'Only the start of each word is showing. Can you say each word?' },
  { name: 'From memory', help: 'Everything is hidden now. Say it all from your heart.' },
];
