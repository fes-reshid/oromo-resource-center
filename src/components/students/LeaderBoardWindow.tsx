import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Eye, EyeOff, Loader2, MonitorPlay, RefreshCw, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { updateStudent, type Student } from '@/lib/students/api';
import type { Session } from '@/lib/students/auth';
import { TOP, boardIsOn, refreshBoard, type FullBoard } from '@/lib/students/board';
import type { Doc } from '@/lib/students/firestore';
import { Group, Nothing } from './Rows';
import { RulesSteps } from './RulesNotice';

interface Props {
  session: Session;
  lead: boolean; // the lead admin can publish the database rules
  students: Doc<Student>[];
  onChanged: () => void; // a student is left out, or put back
  onClose: () => void;
}

const fullName = (s?: Student) => (s ? `${s.firstName} ${s.lastName}`.trim() : '');

/** The whole leader board, for teachers. Opening it also brings the board of the students up to date. */
const LeaderBoardWindow = ({ session, lead, students, onChanged, onClose }: Props) => {
  const { toast } = useToast();
  const [board, setBoard] = useState<FullBoard | 'closed' | string | null>(null); // another text: what went wrong
  const [busy, setBusy] = useState(''); // the username that is being changed

  const load = useCallback(async () => {
    try {
      setBoard((await boardIsOn(session)) ? await refreshBoard(session, students) : 'closed');
    } catch (e) {
      setBoard((e as Error).message);
    } finally {
      setBusy('');
    }
  }, [session, students]);
  useEffect(() => { load(); }, [load]);

  const leave = async (s: Student, offBoard: boolean) => {
    setBusy(s.username);
    try {
      await updateStudent(session, s.username, { offBoard });
      onChanged(); // the students are read again, and then the board
    } catch (e) {
      setBusy('');
      toast({ title: 'Not changed', description: (e as Error).message, variant: 'destructive' });
    }
  };
  const spin = (username: string, icon: JSX.Element) => (busy === username ? <Loader2 aria-hidden className="mr-2 h-4 w-4 animate-spin" /> : icon);
  const byUid = new Map(students.map((s) => [s.data.uid, s.data]));

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-xl gap-6 overflow-y-auto rounded-3xl">
        <DialogHeader>
          <DialogTitle className="pr-6 text-2xl">Leader board</DialogTitle>
          <DialogDescription className="text-base">First by lessons finished, then by stars. Students see the first {TOP}, and their own place. They see a first name and one letter, such as “Amina H.” Press “Hide” for a student who does not want to be on it.</DialogDescription>
        </DialogHeader>

        {board === null && <p role="status" className="flex items-center justify-center gap-3 py-10 font-semibold"><Loader2 aria-hidden className="h-5 w-5 animate-spin text-emerald-700" />Counting the lessons and stars…</p>}

        {board === 'closed' && (
          <section aria-label="One step is left" className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-slate-900">
            <h3 className="text-lg font-bold">One step is left in Firebase</h3>
            <p className="mt-1">The leader board is ready, but your database does not know it yet.{lead ? ' It needs the newest rules.' : ' Please ask the lead teacher to open this window too. It shows them what to do.'}</p>
            {lead && <RulesSteps check={() => boardIsOn(session)} works="Students see the leader board on their course page now." onWorks={() => { setBoard(null); load(); }} />}
          </section>
        )}

        {typeof board === 'string' && board !== 'closed' && (
          <div role="alert" className="space-y-3 rounded-2xl bg-red-50 p-4 text-red-900">
            <p>{board}</p>
            <Button variant="outline" className="rounded-full bg-white" onClick={() => { setBoard(null); load(); }}><RefreshCw aria-hidden className="mr-2 h-4 w-4" />Try again</Button>
          </div>
        )}

        {board !== null && typeof board !== 'string' && (
          <>
            {board.lines.length === 0 ? <Nothing>Nobody has finished a lesson yet.</Nothing> : (
              <ol className="divide-y divide-slate-200/80">
                {board.lines.map((l) => {
                  const s = byUid.get(l.id);
                  return (
                    <li key={l.id} className="flex items-center gap-3 py-2">
                      <b className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${l.place <= 3 ? 'bg-amber-300 text-amber-950' : 'bg-emerald-50 text-emerald-950'}`}>{l.place}</b>
                      <span className="min-w-0 flex-1 font-medium text-slate-900 [overflow-wrap:anywhere]">{fullName(s) || l.name}</span>
                      <span className="inline-flex shrink-0 items-center gap-1 font-bold tabular-nums text-slate-900"><BookOpen aria-hidden className="h-4 w-4 text-emerald-700" />{l.lessons}<span className="sr-only"> lessons</span></span>
                      <span className="inline-flex shrink-0 items-center gap-1 font-bold tabular-nums text-slate-900"><Star aria-hidden className="h-4 w-4 fill-amber-400 text-amber-600" />{l.stars}<span className="sr-only"> stars</span></span>
                      {s && <Button size="sm" variant="ghost" className="shrink-0 rounded-full text-slate-700" disabled={Boolean(busy)} aria-label={`Hide ${fullName(s)}`} onClick={() => leave(s, true)}>{spin(s.username, <EyeOff aria-hidden className="mr-2 h-4 w-4" />)}Hide</Button>}
                    </li>
                  );
                })}
              </ol>
            )}
            {board.waiting > 0 && <p className="text-sm text-slate-600">{board.waiting} {board.waiting === 1 ? 'student has' : 'students have'} not finished anything yet.</p>}
            {board.out.length > 0 && (
              <Group title="Hidden">
                <ul className="divide-y divide-slate-200/80">
                  {board.out.map(({ id, data: s }) => (
                    <li key={id} className="flex items-center justify-between gap-3 py-2">
                      <span className="font-medium text-slate-900">{fullName(s)}</span>
                      <Button size="sm" variant="ghost" className="rounded-full text-slate-700" disabled={Boolean(busy)} aria-label={`Show ${fullName(s)}`} onClick={() => leave(s, false)}>{spin(s.username, <Eye aria-hidden className="mr-2 h-4 w-4" />)}Show</Button>
                    </li>
                  ))}
                </ul>
              </Group>
            )}
            <Button asChild variant="outline" className="h-11 rounded-full border-2 border-amber-300 bg-white"><a href="/course?part=board" target="_blank" rel="noreferrer"><MonitorPlay aria-hidden className="mr-2 h-5 w-5" />Show it on the screen in class</a></Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default LeaderBoardWindow;
