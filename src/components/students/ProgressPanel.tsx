import { useCallback, useEffect, useMemo, useState } from 'react';
import { Copy, Link2, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import type { Session } from '@/lib/students/auth';
import { listProgress, type ProgressEntry, type Student } from '@/lib/students/api';
import type { Doc } from '@/lib/students/firestore';
import { formatDate, scoreTone } from './progressUi';

const PARENTS_PAGE = 'https://oromorc.org/parents';
const PORTAL = 'https://oromorc.org/students';

interface Summary {
  lessons: number;
  present: number;
  average: number | null;
  last: ProgressEntry | null;
}

const summarise = (entries: Doc<ProgressEntry>[]): Summary => {
  const scored = entries.filter((e) => e.data.attendance !== 'absent');
  return {
    lessons: entries.length,
    present: entries.filter((e) => e.data.attendance !== 'absent').length,
    average: scored.length ? Math.round(scored.reduce((n, e) => n + (Number(e.data.score) || 0), 0) / scored.length) : null,
    last: entries[0]?.data ?? null,
  };
};

const parentMessage = (s: Student) =>
  `Assalamu alaikum ${s.parentName ? s.parentName.split(/\s+/)[0] : ''}`.trim() + ',\n\n' +
  `You can follow ${s.firstName}'s progress in the January Islamic Workshop online.\n\n` +
  `About the workshop, for parents: ${PARENTS_PAGE}\n` +
  `${s.firstName}'s progress: sign in at ${PORTAL} with username ${s.username} and ${s.firstName}'s password.\n\n` +
  `Regards,\nORC`;

const ProgressPanel = ({ session, students, onOpenStudent }: { session: Session; students: Doc<Student>[]; onOpenStudent: (id: string) => void }) => {
  const { toast } = useToast();
  const [summaries, setSummaries] = useState<Record<string, Summary>>({});
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const out: Record<string, Summary> = {};
    const queue = [...students];
    const worker = async () => {
      while (queue.length) {
        const s = queue.shift() as Doc<Student>;
        try {
          out[s.id] = summarise(await listProgress(session, s.data.username));
        } catch {
          out[s.id] = { lessons: 0, present: 0, average: null, last: null };
        }
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    setSummaries(out);
    setLoading(false);
  }, [session, students]);

  useEffect(() => { if (students.length) load(); }, [load, students.length]);

  const rows = useMemo(
    () => [...students].filter((s) => s.data.active !== false)
      .sort((a, b) => a.data.firstName.localeCompare(b.data.firstName)),
    [students],
  );
  const signedIn = rows.filter((s) => s.data.lastLoginAt).length;

  const copy = async (text: string, what: string) => {
    await navigator.clipboard.writeText(text);
    toast({ title: 'Copied', description: what });
  };

  return (
    <Card className="border border-amber-100 shadow-md rounded-3xl">
      <CardHeader className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
        <div>
          <CardTitle className="fd">Student progress</CardTitle>
          <CardDescription>
            {signedIn} of {rows.length} students have signed in. Lessons and scores come from what teachers record on each student.
          </CardDescription>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" onClick={() => copy(PARENTS_PAGE, 'The parents page link is copied.')}><Link2 className="h-4 w-4 mr-2" />Copy parents page link</Button>
          <Button variant="ghost" onClick={load} disabled={loading}><RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />Refresh</Button>
        </div>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Signed in</TableHead>
              <TableHead className="text-center">Lessons</TableHead>
              <TableHead className="text-center hidden md:table-cell">Attended</TableHead>
              <TableHead className="text-center">Average</TableHead>
              <TableHead className="hidden lg:table-cell">Latest lesson</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-10">No students yet.</TableCell></TableRow>
            )}
            {rows.map(({ id, data: s }) => {
              const sum = summaries[id];
              return (
                <TableRow key={id}>
                  <TableCell className="font-medium cursor-pointer" onClick={() => onOpenStudent(id)}>
                    {s.firstName} {s.lastName}
                    <div className="text-xs text-muted-foreground font-mono">{s.username}</div>
                  </TableCell>
                  <TableCell>
                    {s.lastLoginAt
                      ? <span className="text-sm">{formatDate(s.lastLoginAt)}</span>
                      : <Badge variant="outline">Not yet</Badge>}
                  </TableCell>
                  <TableCell className="text-center">{sum ? sum.lessons : '…'}</TableCell>
                  <TableCell className="text-center hidden md:table-cell">{sum ? `${sum.present}/${sum.lessons}` : '…'}</TableCell>
                  <TableCell className="text-center">
                    {sum?.average == null ? <span className="text-muted-foreground">–</span> : <span className={`rounded-full px-2 py-0.5 text-sm font-semibold ${scoreTone(sum.average)}`}>{sum.average}%</span>}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell text-sm">
                    {sum?.last ? <>{sum.last.subject}{sum.last.topic ? `: ${sum.last.topic}` : ''} <span className="text-muted-foreground">({formatDate(sum.last.date)})</span></> : <span className="text-muted-foreground">None yet</span>}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" onClick={() => copy(parentMessage(s), `A message for ${s.firstName}'s parent is copied. It has no password.`)}>
                      <Copy className="h-4 w-4 mr-2" />Parent link
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default ProgressPanel;
