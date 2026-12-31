import { useEffect, useMemo, useState } from 'react';
import { COURSE_OPEN_FOR_STUDENTS } from '@/lib/students/config';
import { ArrowRight, BookOpen, CalendarCheck, Droplets, GraduationCap, KeyRound, LogOut, ShieldCheck, Star, TrendingUp } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import type { CourseSummary, Practice } from '@/lib/course/summary';
import type { Session } from '@/lib/students/auth';
import { examMarkFrom, listProgress, myPractice, type ProgressEntry, type Student } from '@/lib/students/api';
import type { Doc } from '@/lib/students/firestore';
import { examLine } from './CoursePractice';
import { FamilyLinkCard } from './FamilyLink';
import { attendanceTone, formatDate, scoreLabel, scoreTone } from './progressUi';

interface Props {
  session: Session;
  student: Student;
  onChangePassword: () => void;
  onOpenCourse: (course: CourseSummary['id']) => void;
  onSignOut: () => void;
}

const Stat = ({ icon: Icon, label, value, hint }: { icon: typeof Star; label: string; value: string; hint?: string }) => (
  <Card className="border-0 shadow-md">
    <CardContent className="p-5 flex items-center gap-4">
      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
    </CardContent>
  </Card>
);

const COURSES = [
  { id: 'salah', title: 'The Salah Course', line: 'From wudu to the final salam', icon: GraduationCap },
  { id: 'wudu', title: 'The Wudu Course', line: 'The key to your salah', icon: Droplets },
  { id: 'islam', title: 'Keep My Islam Safe', line: 'The ten things that break Islam', icon: ShieldCheck },
] as const;

/** Opens a course, and shows how far the student is in it. */
const CourseButton = ({ title, line, icon: Icon, done, exam, onOpen }: { title: string; line: string; icon: typeof Star; done?: CourseSummary; exam?: string; onOpen: () => void }) => (
  <button
    type="button"
    onClick={onOpen}
    disabled={!COURSE_OPEN_FOR_STUDENTS}
    className="flex w-full flex-col gap-4 rounded-2xl bg-gradient-to-r from-primary to-deep-forest p-5 text-left text-primary-foreground shadow-lg transition-opacity enabled:hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-80 md:p-6"
  >
    <span className="flex w-full items-center gap-4">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15"><Icon aria-hidden className="h-6 w-6" /></span>
      <span className="flex-1">
        <span className="block text-xl font-bold">{title}</span>
        <span className="block text-sm">{line}</span>
      </span>
      {COURSE_OPEN_FOR_STUDENTS
        ? <ArrowRight aria-hidden className="h-6 w-6 shrink-0" />
        : <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-sm font-semibold text-secondary-foreground">Coming soon</span>}
    </span>
    {done && (
      <span className="block w-full">
        <span aria-hidden className="block h-2.5 overflow-hidden rounded-full bg-white/25"><span className="block h-full rounded-full bg-amber-300" style={{ width: `${(done.lessons / done.allLessons) * 100}%` }} /></span>
        <span className="mt-2 block text-sm font-semibold">{done.lessons} of {done.allLessons} lessons, {done.stars} {done.stars === 1 ? 'star' : 'stars'}, {done.lines} of {done.allLines} lines by heart</span>
        {exam && <span className="mt-1 block text-sm font-semibold text-amber-200">Final examination: {exam}</span>}
      </span>
    )}
  </button>
);

const StudentDashboard = ({ session, student, onChangePassword, onOpenCourse, onSignOut }: Props) => {
  const [entries, setEntries] = useState<Doc<ProgressEntry>[] | null>(null);
  const [practice, setPractice] = useState<Practice | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    listProgress(session, student.username).then(setEntries).catch((e) => setError(e.message));
    myPractice(session, student.username).then(setPractice).catch(() => undefined);
  }, [session, student.username]);
  // “Show my family” in the course comes straight to that card.
  useEffect(() => { if (window.location.hash === '#family') document.getElementById('family')?.scrollIntoView({ block: 'center' }); }, []);

  const summary = useMemo(() => {
    const list = entries?.map((e) => e.data) ?? [];
    const withAttendance = list.filter((e) => e.attendance);
    const attended = withAttendance.filter((e) => e.attendance !== 'absent').length;
    const scored = list.filter((e) => e.attendance !== 'absent');
    const avg = scored.length ? Math.round(scored.reduce((t, e) => t + (e.score || 0), 0) / scored.length) : 0;
    const bySubject = new Map<string, ProgressEntry[]>();
    scored.forEach((e) => bySubject.set(e.subject, [...(bySubject.get(e.subject) ?? []), e]));
    const subjects = [...bySubject.entries()].map(([subject, es]) => ({
      subject,
      latest: es[0],
      average: Math.round(es.reduce((t, e) => t + e.score, 0) / es.length),
      count: es.length,
    }));
    const byDate = new Map<string, number[]>();
    scored.forEach((e) => byDate.set(e.date, [...(byDate.get(e.date) ?? []), e.score]));
    const chart = [...byDate.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, scores]) => ({ date: formatDate(date), score: Math.round(scores.reduce((t, s) => t + s, 0) / scores.length) }));
    return {
      attendance: withAttendance.length ? Math.round((attended / withAttendance.length) * 100) : null,
      avg,
      lessons: list.length,
      subjects,
      chart,
    };
  }, [entries]);

  const exam = examLine(practice?.exam, examMarkFrom((entries ?? []).map((e) => e.data)));
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <p className="text-primary font-semibold">Assalamu alaikum</p>
          <h2 className="text-3xl md:text-4xl font-bold">{student.firstName} {student.lastName}</h2>
          <div className="flex flex-wrap gap-2 mt-2">
            {student.program && <Badge variant="secondary">{student.program}</Badge>}
            {student.className && <Badge variant="outline">Class: {student.className}</Badge>}
            <Badge variant="outline" className="font-mono">{student.username}</Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onChangePassword}><KeyRound className="h-4 w-4 mr-2" />Password</Button>
          <Button variant="ghost" onClick={onSignOut}><LogOut className="h-4 w-4 mr-2" />Sign out</Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {COURSES.map((c) => <CourseButton key={c.id} {...c} done={practice?.courses.find((x) => x.id === c.id)} exam={c.id === 'salah' ? exam : undefined} onOpen={() => onOpenCourse(c.id)} />)}
      </div>

      <FamilyLinkCard session={session} student={student} />

      {error && <p className="text-destructive">{error}</p>}

      {entries === null && !error ? (
        <div className="grid md:grid-cols-3 gap-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
      ) : (
        <>
          <div className="grid sm:grid-cols-3 gap-4">
            <Stat icon={CalendarCheck} label="Attendance" value={summary.attendance === null ? '–' : `${summary.attendance}%`} />
            <Stat icon={Star} label="Average score" value={summary.lessons ? `${summary.avg}%` : '–'} hint={summary.lessons ? scoreLabel(summary.avg) : undefined} />
            <Stat icon={BookOpen} label="Lessons recorded" value={String(summary.lessons)} />
          </div>

          {summary.lessons === 0 ? (
            <Card className="border-0 shadow-md">
              <CardContent className="py-14 text-center text-muted-foreground">
                <BookOpen className="h-10 w-10 mx-auto mb-3 text-primary/60" />
                Your teacher hasn't recorded any lessons yet. Check back after your next class, in shaa Allah.
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid lg:grid-cols-5 gap-6">
                <Card className="border-0 shadow-md lg:col-span-3">
                  <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><TrendingUp className="h-5 w-5 text-primary" />Progress over time</CardTitle></CardHeader>
                  <CardContent className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={summary.chart} margin={{ left: -20, right: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(v: number) => [`${v}%`, 'Score']} />
                        <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
                <Card className="border-0 shadow-md lg:col-span-2">
                  <CardHeader><CardTitle className="text-lg">By subject</CardTitle></CardHeader>
                  <CardContent className="space-y-5">
                    {summary.subjects.map((s) => (
                      <div key={s.subject}>
                        <div className="flex justify-between text-sm mb-1.5">
                          <span className="font-medium">{s.subject}</span>
                          <span className="text-muted-foreground">{s.average}% · {s.count} lesson{s.count === 1 ? '' : 's'}</span>
                        </div>
                        <Progress value={s.average} className="h-2.5" />
                        {s.latest.topic && <p className="text-xs text-muted-foreground mt-1">Latest: {s.latest.topic}</p>}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <Card className="border-0 shadow-md">
                <CardHeader><CardTitle className="text-lg">Lesson notes from your teacher</CardTitle></CardHeader>
                <CardContent>
                  <ol className="relative border-l-2 border-primary/20 ml-2 space-y-6">
                    {entries!.map(({ id, data: e }) => (
                      <li key={id} className="ml-6">
                        <span className="absolute -left-[9px] w-4 h-4 rounded-full bg-primary border-4 border-background" />
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm text-muted-foreground">{formatDate(e.date)}</span>
                          <span className="font-semibold">{e.subject}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${attendanceTone[e.attendance] ?? ''}`}>{e.attendance}</span>
                          {e.attendance !== 'absent' && (
                            <span className={`text-xs px-2 py-0.5 rounded-full ${scoreTone(e.score)}`}>{e.score}% · {scoreLabel(e.score)}</span>
                          )}
                        </div>
                        {e.topic && <p className="mt-1">{e.topic}</p>}
                        {e.comment && <p className="mt-1 whitespace-pre-line text-muted-foreground italic">“{e.comment}”{e.teacher ? ` — ${e.teacher}` : ''}</p>}
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default StudentDashboard;
