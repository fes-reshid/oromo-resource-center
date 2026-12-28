import type { MatnLine } from '@/content/course-topics';

export const wordsOf = (line: MatnLine) => line.ar.split(' ');

export const LEVELS = [
  { name: 'Half hidden', help: 'Some words are hiding. Say the lines and fill them in.' },
  { name: 'First letters', help: 'Only the start of each word is showing. Can you say each word?' },
  { name: 'From memory', help: 'Everything is hidden now. Say it all from your heart.' },
];
