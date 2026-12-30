import { useEffect, useState } from 'react';
import { BookHeart, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { CourseSummary, Practice } from '@/lib/course/summary';
import type { Session } from '@/lib/students/auth';
import { listPractice } from '@/lib/students/api';
import { formatDate } from './progressUi';

// What a student has done in the Salah Course and the Wudu Course, for teachers.

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const CourseBar = ({ course: c }: { course: CourseSummary }) => (
  <div>
    <p className="flex justify-between gap-3 text-sm text-slate-700"><span>{c.title}</span><span className="shrink-0"><b className="text-slate-900">{c.lessons} of {c.allLessons}</b> lessons</span></p>
    <span aria-hidden className="mt-1 block h-2 overflow-hidden rounded-full bg-[#dcefe7]"><span className="block h-full rounded-full bg-[#0f9d76]" style={{ width: `${(c.lessons / c.allLessons) * 100}%` }} /></span>
  </div>
);

/** Both courses in short. */
export const PracticeBars = ({ practice }: { practice: Practice }) => (
  <div className="space-y-2">
    {practice.courses.map((c) => <CourseBar key={c.id} course={c} />)}
    <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700">
      <span className="inline-flex items-center gap-1.5"><Star aria-hidden className="h-4 w-4 fill-amber-400 text-amber-600" /><b className="text-slate-900">{plural(practice.stars, 'star', 'stars')}</b></span>
      <span className="inline-flex items-center gap-1.5"><BookHeart aria-hidden className="h-4 w-4 text-emerald-700" /><span><b className="text-slate-900">{plural(practice.lines, 'line', 'lines')}</b> by heart</span></span>
    </p>
  </div>
);

/** Everything about one student’s courses. It shows nothing while it loads, or when the database does not keep it yet. */
export const PracticeDetails = ({ session, username }: { session: Session; username: string }) => {
  const [practice, setPractice] = useState<Practice | 'none' | null>(null);
  useEffect(() => {
    let left = false;
    setPractice(null);
    listPractice(session, [username]).then((all) => { if (!left) setPractice(all[username] ?? 'none'); }).catch(() => undefined);
    return () => { left = true; };
  }, [session, username]);

  if (!practice) return null;
  const started = practice !== 'none' && practice.started;
  return (
    <section aria-label="In the courses" className="space-y-4 rounded-2xl border p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold">In the courses</h3>
        {started && <p className="text-sm text-muted-foreground">Last practised {formatDate(practice.lastOn)}</p>}
      </div>
      {!started ? <p className="text-sm text-muted-foreground">Not started yet.</p> : (
        practice.courses.map((c) => (
          <div key={c.id} className="space-y-1.5 text-sm">
            <CourseBar course={c} />
            <p>{plural(c.stars, 'star', 'stars')}, level “{c.level}”, {c.lines} of {c.allLines} lines by heart</p>
            <p>{c.next ? <>Next: <b>{c.next}</b></> : 'Every lesson is finished, masha’Allah.'}</p>
            {c.texts.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5"><span>Knows by heart:</span>{c.texts.map((t) => <Badge key={t} variant="secondary">{t}</Badge>)}</div>
            )}
          </div>
        ))
      )}
    </section>
  );
};
