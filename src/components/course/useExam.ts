import { useCallback, useMemo } from 'react';
import { EXAM_PARTS } from '@/content/salah-exam';
import { useKept } from '@/lib/course/device';
import { dayFromNow, examAt, examFrom, paperAt, paperFrom, sumOf, type ExamPaper, type ExamResult } from '@/lib/course/record';
import { isAnswered, paperOf } from './examPaper';

export type { ExamPaper, ExamResult };

/** Where a student is: nothing done yet, answering the questions, ready to film the two rak‘ahs, or waiting for the teacher. */
export type ExamStage = 'new' | 'writing' | 'film' | 'sent';

export const stageOf = (result: ExamResult, paper: ExamPaper): ExamStage => {
  if (paper.seed && !paper.finished) return 'writing';
  if (!result.tries) return 'new';
  return result.prayed ? 'sent' : 'film';
};

export function useExam(key: string) {
  const [result, changeResult] = useKept(examAt(key), examFrom);
  const [paper, changePaper] = useKept(paperAt(key), paperFrom);
  const stage = stageOf(result, paper);
  const questions = useMemo(() => paperOf(paper.seed), [paper.seed]);
  /** Which of the six windows have their light on: a part lights one when all of it is answered. */
  const lit = useMemo(() => EXAM_PARTS.map(({ id }) => (stage === 'writing' ? questions[id].every((q) => isAnswered(q, paper.answers[q.id])) : stage !== 'new')), [stage, questions, paper.answers]);

  const begin = useCallback(() => changePaper(() => ({ seed: `${Date.now()}`, answers: {}, finished: false })), [changePaper]);

  const answer = useCallback((id: string, value: string) => changePaper((p) => ({ ...p, answers: { ...p.answers, [id]: value } })), [changePaper]);

  /** The best go counts. */
  const finish = useCallback((marks: Record<string, number>) => {
    changePaper((p) => ({ ...p, finished: true }));
    changeResult((r) => ({ ...r, tries: r.tries + 1, ...(!r.tries || sumOf(marks) > sumOf(r.marks) ? { marks, on: dayFromNow() } : {}) }));
  }, [changePaper, changeResult]);

  const prayed = useCallback((way: 'film' | 'class') => changeResult((r) => ({ ...r, prayed: dayFromNow(), way })), [changeResult]);

  return { result, paper, stage, questions, lit, begin, answer, finish, prayed };
}
