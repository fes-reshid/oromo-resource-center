import { PASSAGES, type Passage } from '@/content/course-passages';
import { TOPICS, type MatnLine, type Topic } from '@/content/course-topics';
import { GAPS, type Gap } from '@/content/missing-words';
import { EXAM_PARTS, EXAM_STORIES, type ExamPartId } from '@/content/salah-exam';
import { PRAYERS, walkOf, type Posture, type Rank } from '@/content/salah-walk';
import { shuffled } from './games';
import { WHEN, blankOf } from './heartActivities';
import type { Place } from './HomeParts';

// Puts the questions of one final examination together, and marks the answers.
// The same seed always gives the same paper, so only the seed and the answers are kept.

export interface ExamChoice { id: string; text?: string; ar?: string; posture?: Posture; rank?: Rank }

export interface ExamQuestion {
  id: string; // keeps an answer with its question
  part: ExamPartId;
  tag?: string; // small words over the line
  story?: string;
  line?: Pick<MatnLine, 'ar' | 'tr' | 'audio'> & { en?: string }; // without the sound or the meaning where they would give the answer away
  ask?: string;
  options: ExamChoice[]; // in the order they are shown
  right: string; // the id of the right choice, or of all of them in their order
  full?: MatnLine; // the whole line, for afterwards
  learn: { name: string; to: Place }; // where it is taught
  bank?: [key: string, i: number]; // the same question in a topic challenge
}

const topicOf = (id: string): Topic => TOPICS.find((t) => t.id === id)!;
const textOf = (id: string): Passage => PASSAGES.find((p) => p.id === id)!;
const learnTopic = (id: string) => ({ name: topicOf(id).title, to: { topic: id } });
const learnText = (id: string) => ({ name: textOf(id).title, to: { part: 'memorise', text: id } });

// ---------------------------------------------------------------------------
// 1. What I know: from the questions at the end of each topic
// ---------------------------------------------------------------------------

const FROM_EACH: [topic: string, count: number][] = [['purity', 1], ['salah', 1], ['conditions', 1], ['pillars', 2], ['wajibat', 1], ['sunan', 1], ['breaks', 1], ['standing', 1], ['words-of-salah', 1]];
const LEFT_OUT = ['w1d1-review:6', 'w1d1-review:7']; // the manners of eating are not about the salah

const know = (seed: string): ExamQuestion[] => FROM_EACH.flatMap(([id, count]) => {
  const { reviewKey, review } = topicOf(id);
  const all = review.map((q, i) => ({ q, i })).filter(({ i }) => !LEFT_OUT.includes(`${reviewKey}:${i}`));
  return shuffled(all, `${seed}:${id}`).slice(0, count).map(({ q, i }): ExamQuestion => ({
    id: `${reviewKey}:${i}`,
    part: 'know',
    ask: q.question,
    options: shuffled(q.options.map((text, n) => ({ id: `${n}`, text })), `${seed}:${id}:${i}`),
    right: `${q.answer}`,
    learn: learnTopic(id),
    bank: [reviewKey, i],
  }));
});

// ---------------------------------------------------------------------------
// 2. One rak‘ah in order: from the opening takbir until we stand up for the second rak‘ah
// ---------------------------------------------------------------------------

const STEPS = walkOf(PRAYERS[0]).slice(1, 11);

const order = (seed: string): ExamQuestion[] => [{
  id: 'one-rakah',
  part: 'order',
  options: shuffled(STEPS.map(({ id, title, posture }) => ({ id, text: title, posture })), `${seed}:order`),
  right: STEPS.map((s) => s.id).join(' '),
  learn: { name: 'Practise my whole salah', to: { part: 'pray' } },
}];

// ---------------------------------------------------------------------------
// 3. Where do I say it?
// ---------------------------------------------------------------------------

/** Two places that are nearly the same are never in one question. */
const TOO_CLOSE = [['After the opening takbir', 'Just before we recite'], ['While we rise from bowing', 'When we stand straight again'], ['In the first and the last sitting', 'In the last sitting, after at-Tahiyyat']];

const where = (seed: string): ExamQuestion[] => shuffled(WHEN, `${seed}:where`).slice(0, 8).map(([id, n, place, posture]) => {
  const others = WHEN.filter(([, , p]) => p !== place && !TOO_CLOSE.some((two) => two.includes(p) && two.includes(place)));
  const { line } = textOf(id).items[n];
  return {
    id: `where:${id}:${n}`,
    part: 'where',
    line: { ar: line.ar, tr: line.tr, audio: line.audio },
    options: shuffled([{ id: place, text: place, posture }, ...shuffled(others, `${seed}:${place}`).slice(0, 3).map(([, , p, mark]) => ({ id: p, text: p, posture: mark }))], `${seed}:${place}:mix`),
    right: place,
    full: line,
    learn: learnText(id),
  };
});

// ---------------------------------------------------------------------------
// 4. The missing word
// ---------------------------------------------------------------------------

const SAID = ['opening-dua', 'seek-refuge', 'fatihah', 'ikhlas', 'ruku', 'sujud', 'tahiyyat', 'salawat', 'four-protections']; // in the order of the salah

/** The parts of the salawat are alike, so in most of its gaps two words would be right. */
const onlyOneFits = (id: string, [line, word]: Gap) => id !== 'salawat' || (line === 3 && word === 9);

const words = (seed: string): ExamQuestion[] => shuffled(SAID, `${seed}:words`).slice(0, 8).sort((a, b) => SAID.indexOf(a) - SAID.indexOf(b)).map((id) => {
  const text = textOf(id);
  const gap = shuffled(GAPS[id].filter((g) => onlyOneFits(id, g)), `${seed}:${id}`)[0];
  const { line, name } = text.items[gap[0]];
  const { text: ar, answer, options } = blankOf(text, gap);
  return {
    id: `word:${id}:${gap[0]}:${gap[1]}`,
    part: 'words',
    tag: ['ruku', 'sujud'].includes(id) ? name : text.title,
    line: { ar, tr: '', en: line.en },
    options: shuffled(options, `${seed}:${id}:mix`).map((w) => ({ id: w, ar: w })),
    right: answer,
    full: line,
    learn: learnText(id),
  };
});

// ---------------------------------------------------------------------------
// 5. A condition, a pillar, a wajib or a sunnah?
// ---------------------------------------------------------------------------

const LISTS: [text: string, rank: Rank][] = [['nine-conditions', 'condition'], ['fourteen-pillars', 'pillar'], ['eight-wajibat', 'wajib'], ['the-sunan', 'sunnah']];

const kind = (seed: string): ExamQuestion[] => shuffled(LISTS.flatMap(([id, rank]) => {
  const fair = textOf(id).items.filter(({ line }) => !/condition|pillar|wajib|sunnah/i.test(line.en)); // some meanings say the answer
  return shuffled(fair, `${seed}:${id}`).slice(0, 2).map((item): ExamQuestion => ({
    id: `kind:${item.id}`,
    part: 'kind',
    line: { ar: item.line.ar, tr: item.line.tr, en: item.line.en },
    options: LISTS.map(([, r]) => ({ id: r, rank: r })),
    right: rank,
    full: item.line,
    learn: learnText(id),
  }));
}), `${seed}:kind`);

// ---------------------------------------------------------------------------
// 6. What should they do?
// ---------------------------------------------------------------------------

const stories = (seed: string): ExamQuestion[] => shuffled(EXAM_STORIES, `${seed}:stories`).slice(0, 6).map((s) => ({
  id: `story:${s.id}`,
  part: 'stories',
  story: s.text,
  options: shuffled(s.options.map((text, n) => ({ id: `${n}`, text })), `${seed}:${s.id}`),
  right: '0',
  learn: learnTopic(s.topic),
}));

// ---------------------------------------------------------------------------

const MAKE: Record<ExamPartId, (seed: string) => ExamQuestion[]> = { know, order, where, words, kind, stories };

export type Paper = Record<ExamPartId, ExamQuestion[]>;
export const paperOf = (seed: string) => Object.fromEntries(EXAM_PARTS.map(({ id }) => [id, MAKE[id](seed)])) as Paper;

export const isAnswered = (q: ExamQuestion, answer = '') => (q.part === 'order' ? answer.split(' ').length === q.options.length : Boolean(answer));

/** One mark for a right answer. In the order, one for each step that comes right after the step it belongs to. */
export function marksFor(q: ExamQuestion, answer = '') {
  if (q.part !== 'order') return Number(answer === q.right);
  const [right, mine] = [q.right.split(' '), answer.split(' ')];
  return right.filter((id, i) => mine.includes(id) && mine[mine.indexOf(id) - 1] === right[i - 1]).length;
}

export const marksOf = (paper: Paper, answers: Record<string, string>) => Object.fromEntries(EXAM_PARTS.map(({ id }) => [id, paper[id].reduce((n, q) => n + marksFor(q, answers[q.id]), 0)]));
