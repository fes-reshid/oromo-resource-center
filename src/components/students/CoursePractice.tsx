import { useEffect, useState } from 'react';
import { BookHeart, ChevronDown, Star } from 'lucide-react';
import { RAKAH_TOTAL, WRITTEN_MARKS } from '@/content/salah-exam';
import { sumOf, type ExamResult } from '@/lib/course/record';
import type { CourseSummary, Practice } from '@/lib/course/summary';
import type { Session } from '@/lib/students/auth';
import { listPractice, waitsForMark, type ExamMark } from '@/lib/students/api';
import { Nothing } from './Rows';
import { formatDate } from './progressUi';

// What a student has done in the courses, for teachers.

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const Bar = ({ part }: { part: number }) => (
  <span aria-hidden className="mt-1 block h-2 overflow-hidden rounded-full bg-[#dcefe7]"><span className="block h-full rounded-full bg-[#0f9d76]" style={{ width: `${part * 100}%` }} /></span>
);

const CourseBar = ({ course: c }: { course: CourseSummary }) => (
  <div>
    <p className="flex justify-between gap-3 text-sm text-slate-700"><span>{c.title}</span><span className="shrink-0"><b className="text-slate-900">{c.lessons} of {c.allLessons}</b> lessons</span></p>
    <Bar part={c.lessons / c.allLessons} />
  </div>
);

/** All the courses in short. */
export const PracticeBars = ({ practice }: { practice: Practice }) => (
  <div className="space-y-2">
    {practice.courses.map((c) => <CourseBar key={c.id} course={c} />)}
    <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700">
      <span className="inline-flex items-center gap-1.5"><Star aria-hidden className="h-4 w-4 fill-amber-400 text-amber-600" /><b className="text-slate-900">{plural(practice.stars, 'star', 'stars')}</b></span>
      <span className="inline-flex items-center gap-1.5"><BookHeart aria-hidden className="h-4 w-4 text-emerald-700" /><span><b className="text-slate-900">{plural(practice.lines, 'line', 'lines')}</b> by heart</span></span>
    </p>
  </div>
);

/** ‘none’: the student has not opened a course. null: the database does not keep it yet, or it could not be read. */
export function usePractice(session: Session, username: string) {
  const [practice, setPractice] = useState<Practice | 'none' | 'loading' | null>('loading');
  useEffect(() => {
    let left = false;
    const show = (p: Practice | 'none' | null) => { if (!left) setPractice(p); };
    setPractice('loading');
    listPractice(session, [username]).then((all) => show(all[username] ?? 'none')).catch(() => show(null));
    return () => { left = true; };
  }, [session, username]);
  return practice;
}

/** The final examination in one line, or nothing before it is finished. */
export const examLine = (exam: ExamResult | undefined, mark: ExamMark | null) => {
  const know = exam?.tries ? sumOf(exam.marks) : null;
  if (know === null) return mark ? `${mark.marks} of ${RAKAH_TOTAL} for the two rak‘ahs` : '';
  if (waitsForMark(exam, mark)) return `${know} of ${WRITTEN_MARKS} for the questions. ${exam!.way === 'class' ? 'The two rak‘ahs will be in class.' : 'The two rak‘ahs are with the teacher.'}`;
  return mark ? `${know + mark.marks} of ${WRITTEN_MARKS + RAKAH_TOTAL}` : `${know} of ${WRITTEN_MARKS} for the questions`;
};

/** Everything about one student’s courses. */
export const PracticeDetails = ({ practice }: { practice: Practice | 'none' | 'loading' | null }) => {
  if (practice === 'loading') return <Nothing>One moment…</Nothing>;
  if (practice === null) return <Nothing>What this student does in the courses can’t be shown yet.</Nothing>;
  if (practice === 'none' || !practice.started) return <Nothing>This student has not started a course yet.</Nothing>;
  return (
    <section aria-label="In the courses">
      <p className="mb-6 text-slate-600">Last practised {formatDate(practice.lastOn)}</p>
      <div className="space-y-8">
        {practice.courses.map((c) => (
          <div key={c.id}>
            <div className="flex items-baseline justify-between gap-3"><h3 className="text-lg font-semibold">{c.title}</h3><span className="shrink-0 text-slate-600"><b className="font-semibold text-slate-900">{c.lessons} of {c.allLessons}</b> lessons</span></div>
            <Bar part={c.lessons / c.allLessons} />
            {c.lessons + c.stars + c.lines > 0 && (
              <div className="mt-3 space-y-1 text-slate-700">
                <p>{c.next ? <>Next: <b className="font-semibold text-slate-900">{c.next}</b></> : 'Every lesson is finished, masha’Allah.'}</p>
                <p className="text-sm text-slate-600">{plural(c.stars, 'star', 'stars')}, level “{c.level}”</p>
                <p className="text-sm text-slate-600">{c.lines} of {c.allLines} lines by heart{c.duas && c.duas.said > 0 ? `, ${c.duas.said} of ${c.duas.all} du‘as said aloud` : ''}</p>
                {c.texts.length > 0 && (
                  <details className="group pt-1">
                    <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-100 [&::-webkit-details-marker]:hidden">Knows by heart ({c.texts.length})<ChevronDown aria-hidden className="h-4 w-4 transition-transform group-open:rotate-180" /></summary>
                    <ul className="mt-2 list-disc space-y-0.5 pl-6 text-sm">{c.texts.map((t) => <li key={t}>{t}</li>)}</ul>
                  </details>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};
