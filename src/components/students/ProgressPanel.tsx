import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, BookHeart, BookOpen, CalendarCheck, Check, ClipboardCheck, Clock, HeartHandshake, LayoutGrid, Link2, List, LogIn, Plus, RefreshCw, Search, Sprout, Star, Trophy, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import type { Practice } from '@/lib/course/summary';
import type { Session } from '@/lib/students/auth';
import { examMarkFrom, listPractice, listProgress, waitsForMark, type Attendance, type ExamMark, type ProgressEntry, type Student } from '@/lib/students/api';
import type { Doc } from '@/lib/students/firestore';
import { PracticeBars, examLine } from './CoursePractice';
import type { StudentTab } from './StudentSheet';
import { formatDate, scoreLabel, scoreTone } from './progressUi';

const PARENTS_PAGE = 'https://oromorc.org/parents';

const SUPPORT_SCORE = 60;

interface Summary {
  entries: ProgressEntry[]; // newest first
  lessons: number;
  present: number;
  average: number | null;
  support: string[]; // plain reasons this student may need a hand
  mark: ExamMark | null; // for the two rak‘ahs of the final examination
}

const mean = (list: ProgressEntry[]) =>
  list.length ? Math.round(list.reduce((n, e) => n + (Number(e.score) || 0), 0) / list.length) : null;
const attended = (list: ProgressEntry[]) => list.filter((e) => e.attendance !== 'absent');

const summarise = (docs: Doc<ProgressEntry>[]): Summary => {
  const entries = docs.map((d) => d.data);
  const scored = attended(entries);
  const support: string[] = [];
  const missed = entries.slice(0, 3).filter((e) => e.attendance === 'absent').length;
  if (missed >= 2) support.push(`Missed ${missed} of the last ${Math.min(3, entries.length)} lessons`);
  const recent = mean(scored.slice(0, 3));
  if (recent !== null && recent < SUPPORT_SCORE) support.push(`Recent scores average ${recent}%`);
  return { entries, lessons: entries.length, present: scored.length, average: mean(scored), support, mark: examMarkFrom(entries) };
};

const lessonText = (e: ProgressEntry) => `${e.subject}${e.topic ? `: ${e.topic}` : ''}`;

const ScoreRing = ({ value }: { value: number | null }) => {
  const r = 27;
  const round = 2 * Math.PI * r;
  return (
    <div className="relative h-[4.5rem] w-[4.5rem] shrink-0" role="img" aria-label={value === null ? 'No score yet' : `Average score ${value}%`}>
      <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r={r} fill="none" stroke="#dcefe7" strokeWidth="7" />
        {value !== null && value > 0 && (
          <circle cx="32" cy="32" r={r} fill="none" stroke="#0f9d76" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${(value / 100) * round} ${round}`} />
        )}
      </svg>
      <span aria-hidden className="fd absolute inset-0 grid place-items-center text-base font-bold text-slate-900">{value === null ? '–' : `${value}%`}</span>
    </div>
  );
};

const MARKS: Record<Attendance, { icon: typeof Check; tone: string }> = {
  present: { icon: Check, tone: 'bg-emerald-700 text-white' },
  late: { icon: Clock, tone: 'bg-amber-200 text-amber-950' },
  absent: { icon: X, tone: 'bg-red-100 text-red-800 ring-1 ring-inset ring-red-300' },
};

/** The last few lessons, oldest first, one mark each. */
const AttendanceMarks = ({ entries }: { entries: ProgressEntry[] }) => (
  <ul className="flex gap-1">
    {entries.slice(0, 7).reverse().map((e, i) => {
      const { icon: Icon, tone } = MARKS[e.attendance] ?? MARKS.present;
      const text = `${formatDate(e.date)}: ${e.attendance}, ${lessonText(e)}`;
      return (
        <li key={i} title={text} className={`grid h-7 w-7 place-items-center rounded-lg ${tone}`}>
          <Icon className="h-4 w-4" aria-hidden /><span className="sr-only">{text}</span>
        </li>
      );
    })}
  </ul>
);

/** Scores of the last eight attended lessons on a fixed 0 to 100 scale. */
const Trend = ({ entries }: { entries: ProgressEntry[] }) => {
  const points = attended(entries).slice(0, 8).reverse();
  if (points.length < 2) return <p className="text-xs text-slate-600">The score line starts after two lessons.</p>;
  const at = (i: number) => ({ x: (i / (points.length - 1)) * 100, y: 100 - Math.max(0, Math.min(100, Number(points[i].score) || 0)) });
  return (
    <div className="relative mx-2 h-12" role="group" aria-label="Scores over the latest lessons">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <line x1="0" x2="100" y1="100" y2="100" stroke="#cbd5e1" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <polyline points={points.map((_, i) => `${at(i).x},${at(i).y}`).join(' ')} fill="none" stroke="#0f9d76" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      {points.map((e, i) => {
        const text = `${formatDate(e.date)}: ${e.score}%, ${lessonText(e)}`;
        return (
          <span key={i} title={text} className="absolute grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center" style={{ left: `${at(i).x}%`, top: `${at(i).y}%` }}>
            <span className="h-2.5 w-2.5 rounded-full border-2 border-white bg-[#0f9d76]" /><span className="sr-only">{text}</span>
          </span>
        );
      })}
    </div>
  );
};

const Tile = ({ icon: Icon, label, value, hint }: { icon: typeof Star; label: string; value: string; hint: string }) => (
  <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-[#fffdf6] p-4">
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald-800 text-amber-200"><Icon className="h-5 w-5" /></span>
    <div className="min-w-0">
      <p className="text-sm text-slate-700">{label}</p>
      <p className="fd text-2xl font-bold leading-tight text-slate-900">{value}</p>
      <p className="text-xs text-slate-600">{hint}</p>
    </div>
  </div>
);

interface RowProps {
  student: Student;
  summary?: Summary;
  practice?: Practice | null; // null: has not opened a course. undefined: not known
  failed: boolean;
  onOpen: (at: StudentTab | 'record') => void;
  onLink: () => void;
}

const StudentCard = ({ student: s, summary, practice, failed, onOpen, onLink }: RowProps) => {
  const latest = summary?.entries[0];
  const comment = summary?.entries.find((e) => e.comment?.trim());
  const exam = examLine(practice?.exam, summary?.mark ?? null);
  const waits = summary && waitsForMark(practice?.exam, summary.mark);
  return (
    <li className="flex flex-col rounded-3xl border-2 border-amber-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-lg">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <button type="button" onClick={() => onOpen('progress')} className="fd break-words text-left text-lg font-bold leading-tight text-slate-900 hover:text-emerald-800 hover:underline">{s.firstName} {s.lastName}</button>
          <p className="font-mono text-xs text-slate-600">{s.username}</p>
          {s.className && <p className="mt-1 text-sm text-slate-700">{s.className}</p>}
          <p className="text-xs text-slate-600">{s.lastLoginAt ? `Signed in ${formatDate(s.lastLoginAt)}` : 'Not signed in yet'}</p>
        </div>
        {summary && summary.lessons > 0 && (
          <div className="text-center">
            <ScoreRing value={summary.average} />
            {summary.average !== null && <p className="mt-1 text-xs font-semibold text-slate-700">{scoreLabel(summary.average)}</p>}
          </div>
        )}
      </div>

      <div className="mt-4 flex-1 space-y-4">
        {failed ? (
          <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-900">These lessons couldn’t be loaded. Press Refresh to try again.</p>
        ) : !summary ? (
          <Skeleton className="h-20 rounded-2xl" />
        ) : summary.lessons === 0 ? (
          <p className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-700">No lessons recorded yet.</p>
        ) : (
          <>
            {summary.support.length > 0 && (
              <div className="flex gap-2 rounded-2xl bg-amber-100 p-3 text-sm text-amber-950">
                <HeartHandshake className="h-5 w-5 shrink-0" aria-hidden />
                <div>{summary.support.map((r) => <p key={r} className="font-semibold">{r}</p>)}</div>
              </div>
            )}
            <div>
              <p className="mb-1.5 text-sm text-slate-700">Attended <b>{summary.present} of {summary.lessons}</b> lessons</p>
              <AttendanceMarks entries={summary.entries} />
            </div>
            <div>
              <p className="mb-2 text-sm text-slate-700">Latest scores</p>
              <Trend entries={summary.entries} />
            </div>
            {latest && (
              <p className="text-sm text-slate-800"><BookOpen className="mr-1.5 inline h-4 w-4 text-emerald-700" aria-hidden />{lessonText(latest)} <span className="text-slate-600">({formatDate(latest.date)})</span></p>
            )}
            {comment && <p className="line-clamp-3 border-l-4 border-amber-300 pl-3 text-sm italic text-slate-700">“{comment.comment}”</p>}
          </>
        )}
        {practice !== undefined && (
          <div className="rounded-2xl border border-amber-200 bg-[#fffdf6] p-3">
            <p className="mb-2 flex flex-wrap justify-between gap-x-3 text-sm"><b className="text-slate-900">In the courses</b>{practice?.started && <span className="text-slate-600">last on {formatDate(practice.lastOn)}</span>}</p>
            {practice?.started ? <PracticeBars practice={practice} /> : <p className="text-sm text-slate-700">Not started yet.</p>}
          </div>
        )}
        {exam && (
          <div className={`rounded-2xl p-3 text-sm ${waits ? 'bg-amber-100 text-amber-950' : 'bg-emerald-50 text-emerald-950'}`}>
            <p className="flex gap-2"><ClipboardCheck aria-hidden className="h-5 w-5 shrink-0" /><span><b>Final examination:</b> {exam}</span></p>
            {waits && <button type="button" onClick={() => onOpen('exam')} className="mt-1 pl-7 font-bold underline underline-offset-4">Mark the two rak‘ahs</button>}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
        <Button size="sm" className="rounded-full" onClick={() => onOpen('record')}><Plus className="mr-1 h-4 w-4" />Record lesson</Button>
        <Button size="sm" variant="outline" className="rounded-full" onClick={onLink}><HeartHandshake className="mr-1 h-4 w-4" />Parent link</Button>
        {s.familySentAt && <span className="text-xs text-slate-600">Sent {formatDate(s.familySentAt)}</span>}
      </div>
    </li>
  );
};

type Filter = 'all' | 'support' | 'none' | 'signin' | 'course' | 'mark';

interface Props {
  session: Session;
  students: Doc<Student>[];
  version: number; // goes up when the students are read again: then the progress is read again too
  openId: string | null;
  onOpenStudent: (id: string, at: StudentTab | 'record') => void;
  onParentLink: (s: Student) => void;
  onLeaderBoard: () => void;
}

const ProgressPanel = ({ session, students, version, openId, onOpenStudent, onParentLink, onLeaderBoard }: Props) => {
  const { toast } = useToast();
  const [summaries, setSummaries] = useState<Record<string, Summary>>({});
  const [practices, setPractices] = useState<Record<string, Practice> | null>(null); // by username; null: not known
  const [failed, setFailed] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [className, setClassName] = useState('');
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'cards' | 'table'>('cards');
  const latestLoad = useRef(0);
  const latest = useRef(students);
  latest.current = students;

  const load = useCallback(async () => {
    const mine = ++latestLoad.current;
    setLoading(true);
    const out: Record<string, Summary> = {};
    const bad = new Set<string>();
    const queue = latest.current.filter((s) => s.data.active !== false);
    listPractice(session, queue.map((s) => s.data.username)).catch(() => null).then((all) => { if (mine === latestLoad.current) setPractices(all); });
    const worker = async () => {
      for (let s = queue.shift(); s; s = queue.shift()) {
        try {
          out[s.id] = summarise(await listProgress(session, s.data.username));
        } catch {
          bad.add(s.id);
        }
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    if (mine !== latestLoad.current) return; // a newer load has taken over
    setSummaries(out);
    setFailed(bad);
    setLoading(false);
  }, [session]);

  useEffect(() => { if (students.length) load(); }, [load, version, students.length]);

  // Closing a student's record may follow a new lesson, so read the lessons again.
  const wasOpen = useRef<string | null>(null);
  useEffect(() => {
    if (wasOpen.current && !openId) load();
    wasOpen.current = openId;
  }, [openId, load]);

  const active = useMemo(
    () => students.filter((s) => s.data.active !== false).sort((a, b) => a.data.firstName.localeCompare(b.data.firstName)),
    [students],
  );
  const classes = useMemo(() => [...new Set(active.map((s) => s.data.className).filter(Boolean))].sort(), [active]);
  const inClass = className ? active.filter((s) => s.data.className === className) : active;
  const practiceOf = (s: Doc<Student>) => practices && (practices[s.data.username] ?? null);

  const tests: Record<Filter, (s: Doc<Student>) => boolean> = {
    all: () => true,
    support: (s) => (summaries[s.id]?.support.length ?? 0) > 0,
    none: (s) => summaries[s.id]?.lessons === 0,
    signin: (s) => !s.data.lastLoginAt,
    course: (s) => !practiceOf(s)?.started,
    mark: (s) => Boolean(summaries[s.id]) && waitsForMark(practiceOf(s)?.exam, summaries[s.id].mark),
  };
  const chips: { key: Filter; label: string }[] = [
    { key: 'all', label: 'Everyone' },
    { key: 'support', label: 'May need support' },
    { key: 'none', label: 'No lessons yet' },
    { key: 'signin', label: 'Not signed in' },
    ...(practices ? [{ key: 'course' as const, label: 'Not started a course' }, { key: 'mark' as const, label: 'Two rak‘ahs to mark' }] : []),
  ];
  const needle = search.trim().toLowerCase();
  const rows = inClass.filter((s) => tests[filter](s) && (!needle || `${s.data.firstName} ${s.data.lastName} ${s.data.username}`.toLowerCase().includes(needle)));

  const lessons = inClass.flatMap((s) => summaries[s.id]?.entries ?? []);
  const present = attended(lessons);
  const average = mean(present);
  const signedIn = inClass.filter((s) => s.data.lastLoginAt).length;
  const inCourses = inClass.map(practiceOf).filter((x) => x?.started);
  const linesKnown = inCourses.reduce((n, x) => n + x.lines, 0);
  const ready = Object.keys(summaries).length > 0 || failed.size > 0;
  const subjects = [...new Set(present.map((e) => e.subject))]
    .map((subject) => {
      const list = present.filter((e) => e.subject === subject);
      return { subject, average: mean(list) ?? 0, count: list.length };
    })
    .sort((a, b) => a.subject.localeCompare(b.subject));

  const copy = async (text: string, what: string) => {
    await navigator.clipboard.writeText(text);
    toast({ title: 'Copied', description: what });
  };

  return (
    <Card className="border border-amber-100 shadow-md rounded-3xl">
      <CardHeader className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
        <div>
          <CardTitle className="fd">Student progress</CardTitle>
          <CardDescription>The lessons teachers record, and what each student does in the courses. Only teachers see this page. “Parent link” gives a family their own page about their child.</CardDescription>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button onClick={onLeaderBoard}><Trophy className="h-4 w-4 mr-2" />Leader board</Button>
          <Button variant="outline" onClick={() => copy(PARENTS_PAGE, 'The parents page link is copied.')}><Link2 className="h-4 w-4 mr-2" />Copy parents page link</Button>
          <Button variant="ghost" onClick={load} disabled={loading}><RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />Refresh</Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {failed.size > 0 && (
          <p role="alert" className="flex gap-2 rounded-2xl bg-red-50 p-4 text-sm text-red-900">
            <AlertTriangle className="h-5 w-5 shrink-0" />Lessons for {failed.size} student{failed.size === 1 ? '' : 's'} couldn’t be loaded, so the totals below leave them out. Press Refresh to try again.
          </p>
        )}

        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative md:w-72">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" aria-label="Search students" placeholder="Search name or username" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {classes.length > 1 && (
            <select aria-label="Class" value={className} onChange={(e) => setClassName(e.target.value)} className="h-10 max-w-full rounded-xl border border-input bg-background px-3 text-sm md:max-w-[16rem]">
              <option value="">All classes</option>
              {classes.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          )}
          <div className="flex gap-1 md:ml-auto" role="group" aria-label="View">
            <Button size="sm" variant={view === 'cards' ? 'default' : 'outline'} aria-pressed={view === 'cards'} onClick={() => setView('cards')}><LayoutGrid className="h-4 w-4 mr-1.5" />Cards</Button>
            <Button size="sm" variant={view === 'table' ? 'default' : 'outline'} aria-pressed={view === 'table'} onClick={() => setView('table')}><List className="h-4 w-4 mr-1.5" />List</Button>
          </div>
        </div>

        <div className={`grid gap-3 sm:grid-cols-2 ${practices ? 'xl:grid-cols-3' : '2xl:grid-cols-4'}`}>
          <Tile icon={BookOpen} label="Lessons recorded" value={ready ? String(lessons.length) : '…'} hint={`across ${inClass.length} student${inClass.length === 1 ? '' : 's'}`} />
          <Tile icon={CalendarCheck} label="Attendance" value={!ready ? '…' : lessons.length ? `${Math.round((present.length / lessons.length) * 100)}%` : '–'} hint={lessons.length ? `${present.length} of ${lessons.length} attended` : 'nothing recorded yet'} />
          <Tile icon={Star} label="Average score" value={!ready ? '…' : average === null ? '–' : `${average}%`} hint={average === null ? 'nothing recorded yet' : scoreLabel(average)} />
          <Tile icon={LogIn} label="Signed in" value={`${signedIn} of ${inClass.length}`} hint="have used their login" />
          {practices && (
            <>
              <Tile icon={Sprout} label="Started a course" value={`${inCourses.length} of ${inClass.length}`} hint="Salah, Wudu or Ten Things" />
              <Tile icon={BookHeart} label="Lines known by heart" value={String(linesKnown)} hint="by all these students together" />
            </>
          )}
        </div>

        {subjects.length > 0 && (
          <section aria-label="Average score by subject" className="rounded-3xl border border-amber-200 bg-[#fffdf6] p-5">
            <h3 className="mb-4 text-lg font-bold">Average score by subject</h3>
            <ul className="space-y-3">
              {subjects.map((s) => (
                <li key={s.subject} title={`${s.subject}: ${s.average}% across ${s.count} attended lessons`} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[11rem_1fr_9rem]">
                  <span className="text-sm font-semibold text-slate-800">{s.subject}</span>
                  <span className="order-last col-span-2 h-3 sm:order-none sm:col-span-1"><span className="block h-full rounded-r bg-[#0f9d76]" style={{ width: `${s.average}%` }} /></span>
                  <span className="text-right text-sm text-slate-700 sm:text-left"><b className="text-slate-900">{s.average}%</b> · {s.count} lesson{s.count === 1 ? '' : 's'}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Show">
            {chips.map((c) => (
              <button key={c.key} type="button" aria-pressed={filter === c.key} onClick={() => setFilter(c.key)} className={`rounded-full border px-4 py-2 text-sm font-bold ${filter === c.key ? 'border-emerald-800 bg-emerald-800 text-white' : 'border-slate-300 bg-white text-slate-800 hover:border-emerald-700'}`}>
                {c.label} ({!ready && (c.key === 'support' || c.key === 'none') ? '…' : inClass.filter(tests[c.key]).length})
              </button>
            ))}
          </div>
          {filter === 'support' && <p className="mt-2 text-sm text-slate-700">Shows students who missed two or more of their last three lessons, or whose last three scores average under {SUPPORT_SCORE}%.</p>}
        </div>

        {rows.length === 0 ? (
          <p className="rounded-3xl bg-slate-50 py-10 text-center text-slate-700">{active.length === 0 ? 'No students yet.' : filter === 'support' && !needle ? 'No one needs extra support right now, alhamdulillah.' : 'No students match.'}</p>
        ) : view === 'cards' ? (
          <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {rows.map(({ id, data }) => (
              <StudentCard key={id} student={data} summary={summaries[id]} practice={practices ? practices[data.username] ?? null : undefined} failed={failed.has(id)} onOpen={(at) => onOpenStudent(id, at)} onLink={() => onParentLink(data)} />
            ))}
          </ul>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Signed in</TableHead>
                  <TableHead>Attended</TableHead>
                  <TableHead>Average</TableHead>
                  <TableHead className="hidden lg:table-cell">Latest lesson</TableHead>
                  {practices && <TableHead>In the courses</TableHead>}
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map(({ id, data: s }) => {
                  const sum = summaries[id];
                  const wait = failed.has(id) ? 'Not loaded' : '…';
                  const practice = practices?.[s.username];
                  return (
                    <TableRow key={id}>
                      <TableCell>
                        <button type="button" className="text-left font-medium hover:underline" onClick={() => onOpenStudent(id, 'progress')}>{s.firstName} {s.lastName}</button>
                        <div className="text-xs text-muted-foreground font-mono">{s.username}</div>
                      </TableCell>
                      <TableCell className="text-sm">{s.lastLoginAt ? formatDate(s.lastLoginAt) : <Badge variant="outline" className="whitespace-nowrap">Not yet</Badge>}</TableCell>
                      <TableCell>{sum ? `${sum.present} of ${sum.lessons}` : wait}</TableCell>
                      <TableCell>{!sum ? wait : sum.average === null ? '–' : <span className={`rounded-full px-2 py-0.5 text-sm font-semibold ${scoreTone(sum.average)}`}>{sum.average}%</span>}</TableCell>
                      <TableCell className="hidden lg:table-cell text-sm">{!sum ? wait : sum.entries[0] ? `${lessonText(sum.entries[0])} (${formatDate(sum.entries[0].date)})` : 'None yet'}</TableCell>
                      {practices && (
                        <TableCell className="min-w-[11rem] text-sm">
                          {!practice?.started ? 'Not started yet' : (
                            <>
                              {practice.courses.map((c) => <div key={c.id}>{c.title.replace(/^The /, '')}: <b>{c.lessons} of {c.allLessons}</b></div>)}
                              <div className="text-muted-foreground">{practice.stars} stars, {practice.lines} lines by heart</div>
                              {examLine(practice.exam, sum?.mark ?? null) && <div>Final examination: <b>{examLine(practice.exam, sum?.mark ?? null)}</b></div>}
                            </>
                          )}
                        </TableCell>
                      )}
                      <TableCell className="text-right"><Button size="sm" variant="outline" onClick={() => onParentLink(s)}><HeartHandshake className="h-4 w-4 mr-2" />Parent link</Button>{s.familySentAt && <div className="mt-1 text-xs text-muted-foreground">Sent {formatDate(s.familySentAt)}</div>}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProgressPanel;
