import { useEffect, useState } from 'react';
import { HeartHandshake, KeyRound, Pencil, Plus, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { RAKAH_TOPIC, RAKAH_TOTAL } from '@/content/salah-exam';
import { useToast } from '@/hooks/use-toast';
import type { Session } from '@/lib/students/auth';
import {
  ATTENDANCE, SUBJECTS, addProgress, examMarkFrom, listProgress, removeProgress, resetStudentPassword, updateStudent,
  type Attendance, type NewLogin, type ProgressEntry, type Student,
} from '@/lib/students/api';
import type { Doc } from '@/lib/students/firestore';
import { PracticeDetails, usePractice } from './CoursePractice';
import ExamMarking from './ExamMarking';
import { attendanceTone, formatDate, scoreLabel } from './progressUi';

interface Props {
  session: Session;
  student: Student | null;
  onClose: () => void;
  onChanged: () => void;
  onNewLogin: (l: NewLogin) => void;
  onParentLink: (s: Student) => void;
}

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Melbourne' }).format(new Date());

const Detail = ({ label, value }: { label: string; value?: string }) =>
  value ? (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm">{value}</p>
    </div>
  ) : null;

const FIELDS = [
  { key: 'firstName', label: 'First name', required: true },
  { key: 'lastName', label: 'Last name', required: true },
  { key: 'dob', label: 'Date of birth' },
  { key: 'program', label: 'Program' },
  { key: 'parentName', label: 'Parent or guardian' },
  { key: 'parentPhone', label: 'Parent mobile', type: 'tel' },
  { key: 'parentEmail', label: 'Parent email', type: 'email', wide: true },
  { key: 'emergencyName', label: 'Emergency contact name' },
  { key: 'emergencyPhone', label: 'Emergency contact phone', type: 'tel' },
] as const;
const LONG_FIELDS = [{ key: 'medical', label: 'Medical / allergy' }, { key: 'notes', label: 'Notes' }] as const;
type Details = Record<(typeof FIELDS)[number]['key'] | (typeof LONG_FIELDS)[number]['key'], string>;

const EditDetails = ({ student, busy, onSave, onCancel }: { student: Student; busy: boolean; onSave: (d: Details) => void; onCancel: () => void }) => {
  const [details, setDetails] = useState(
    () => Object.fromEntries([...FIELDS, ...LONG_FIELDS].map(({ key }) => [key, student[key] ?? ''])) as Details,
  );
  // Some imported birthdays aren't in the date picker's format, so those stay as plain text.
  const [dobType] = useState(/^(\d{4}-\d{2}-\d{2})?$/.test(details.dob) ? 'date' : 'text');
  const set = (key: keyof Details, value: string) => setDetails((d) => ({ ...d, [key]: value }));
  return (
    <form
      className="space-y-4 rounded-2xl border p-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(Object.fromEntries(Object.entries(details).map(([k, v]) => [k, v.trim()])) as Details);
      }}
    >
      <h3 className="font-semibold text-lg">Edit details</h3>
      <div className="grid grid-cols-2 gap-3">
        {FIELDS.map((f) => (
          <div key={f.key} className={`space-y-1.5 ${'wide' in f ? 'col-span-2' : ''}`}>
            <Label htmlFor={`edit-${f.key}`}>{f.label}</Label>
            <Input
              id={`edit-${f.key}`}
              type={f.key === 'dob' ? dobType : 'type' in f ? f.type : 'text'}
              required={'required' in f}
              pattern={'required' in f ? '.*\\S.*' : undefined}
              maxLength={120}
              value={details[f.key]}
              onChange={(e) => set(f.key, e.target.value)}
            />
          </div>
        ))}
      </div>
      {LONG_FIELDS.map((f) => (
        <div key={f.key} className="space-y-1.5">
          <Label htmlFor={`edit-${f.key}`}>{f.label}</Label>
          <Textarea id={`edit-${f.key}`} rows={2} value={details[f.key]} onChange={(e) => set(f.key, e.target.value)} />
        </div>
      ))}
      <p className="text-sm text-muted-foreground">The username stays <span className="font-mono">{student.username}</span>, so the student signs in the same way.</p>
      <div className="flex gap-2">
        <Button type="submit" disabled={busy}>Save details</Button>
        <Button type="button" variant="outline" disabled={busy} onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
};

const StudentSheet = ({ session, student, onClose, onChanged, onNewLogin, onParentLink }: Props) => {
  const { toast } = useToast();
  const [entries, setEntries] = useState<Doc<ProgressEntry>[]>([]);
  const [className, setClassName] = useState('');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    date: today(), subject: SUBJECTS[0] as string, topic: '', score: 80, attendance: 'present' as Attendance, comment: '', teacher: '',
  });
  const [busy, setBusy] = useState(false);
  const practice = usePractice(session, student?.username);

  useEffect(() => {
    if (!student) return;
    setEntries([]);
    setClassName(student.className ?? '');
    setEditing(false);
    listProgress(session, student.username).then(setEntries).catch(() => setEntries([]));
  }, [session, student]);

  if (!student) return null;

  const run = async (fn: () => Promise<void>, done: string) => {
    setBusy(true);
    try {
      await fn();
      toast({ title: done });
    } catch (err) {
      toast({ title: 'Not saved', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  const save = () =>
    run(async () => {
      await addProgress(session, student.username, { ...form, score: form.attendance === 'absent' ? 0 : form.score });
      setEntries(await listProgress(session, student.username));
      setForm((f) => ({ ...f, topic: '', comment: '' }));
    }, 'Lesson saved');

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-2xl">{student.firstName} {student.lastName}</SheetTitle>
          <SheetDescription className="flex flex-wrap gap-2">
            <Badge variant="outline" className="font-mono">{student.username}</Badge>
            {student.program && <Badge variant="secondary">{student.program}</Badge>}
            {!student.active && <Badge variant="destructive">Turned off</Badge>}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 py-6">
          {editing ? (
            <EditDetails
              student={student}
              busy={busy}
              onCancel={() => setEditing(false)}
              onSave={(details) => run(async () => { await updateStudent(session, student.username, details); setEditing(false); onChanged(); }, 'Details saved')}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <Detail label="Date of birth" value={student.dob} />
                <Detail label="Parent or guardian" value={student.parentName} />
                <Detail label="Parent mobile" value={student.parentPhone} />
                <Detail label="Parent email" value={student.parentEmail} />
                <Detail label="Emergency contact" value={[student.emergencyName, student.emergencyPhone].filter(Boolean).join(', ')} />
                <Detail label="Last signed in" value={student.lastLoginAt ? formatDate(student.lastLoginAt) : 'Not yet'} />
              </div>
              {student.medical && (
                <div className="rounded-lg bg-destructive/10 p-3 text-sm"><span className="font-semibold">Medical / allergy: </span>{student.medical}</div>
              )}
              {student.notes && <p className="text-sm text-muted-foreground">{student.notes}</p>}
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => setEditing(true)}><Pencil className="h-4 w-4 mr-2" />Edit details</Button>
                {student.active && <Button variant="outline" onClick={() => onParentLink(student)}><HeartHandshake className="h-4 w-4 mr-2" />Parent link</Button>}
              </div>
            </>
          )}

          <div className="flex items-end gap-3">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="class-name">Class</Label>
              <Input id="class-name" value={className} onChange={(e) => setClassName(e.target.value)} placeholder="e.g. Level 2 boys" />
            </div>
            <Button variant="outline" disabled={busy} onClick={() => run(async () => { await updateStudent(session, student.username, { className }); onChanged(); }, 'Class saved')}>Save</Button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Switch
                id="active"
                checked={student.active}
                onCheckedChange={(v) => run(async () => { await updateStudent(session, student.username, { active: v }); onChanged(); }, v ? 'Login turned on' : 'Login turned off')}
              />
              <Label htmlFor="active">Login on</Label>
            </div>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => run(async () => { onNewLogin(await resetStudentPassword(session, student)); onChanged(); }, 'New first password made')}
            >
              <KeyRound className="h-4 w-4 mr-2" />New password
            </Button>
          </div>

          {practice && <PracticeDetails practice={practice} />}

          <ExamMarking
            key={student.username}
            exam={practice && practice !== 'none' ? practice.exam : undefined}
            mark={examMarkFrom(entries.map((e) => e.data))}
            busy={busy}
            onSave={({ marks, comment, teacher }, done) => run(async () => {
              await addProgress(session, student.username, { date: today(), subject: 'Islamic studies', topic: RAKAH_TOPIC, score: Math.round((marks / RAKAH_TOTAL) * 100), attendance: 'present', comment, teacher });
              setEntries(await listProgress(session, student.username));
              done();
            }, 'Marks saved')}
          />

          <Separator />

          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Record a lesson</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="p-date">Date</Label>
                <Input id="p-date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Attendance</Label>
                <Select value={form.attendance} onValueChange={(v) => setForm({ ...form, attendance: v as Attendance })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{ATTENDANCE.map((a) => <SelectItem key={a} value={a} className="capitalize">{a}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label>Subject</Label>
                <Select value={form.subject} onValueChange={(v) => setForm({ ...form, subject: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{SUBJECTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label htmlFor="p-topic">What was covered</Label>
                <Input id="p-topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="e.g. Surah Al-Mulk 1–10, rules of noon saakin" />
              </div>
            </div>
            {form.attendance !== 'absent' && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <Label>Score</Label>
                  <span className="font-semibold">{form.score}% · {scoreLabel(form.score)}</span>
                </div>
                <Slider value={[form.score]} min={0} max={100} step={5} onValueChange={([v]) => setForm({ ...form, score: v })} />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="p-comment">Comment for the student</Label>
              <Textarea id="p-comment" rows={2} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-teacher">Teacher</Label>
              <Input id="p-teacher" value={form.teacher} onChange={(e) => setForm({ ...form, teacher: e.target.value })} placeholder="e.g. Ustaaz Ahmed" />
            </div>
            <Button className="w-full" disabled={busy} onClick={save}><Plus className="h-4 w-4 mr-2" />Save lesson</Button>
          </div>

          <Separator />

          <div className="space-y-3">
            <h3 className="font-semibold text-lg">Lessons ({entries.length})</h3>
            {entries.length === 0 && <p className="text-sm text-muted-foreground">Nothing recorded yet.</p>}
            {entries.map(({ id, data: e }) => (
              <div key={id} className="rounded-lg border p-3 flex gap-3">
                <div className="flex-1 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-muted-foreground">{formatDate(e.date)}</span>
                    <span className="font-medium">{e.subject}</span>
                    <span className={`text-xs px-2 rounded-full capitalize ${attendanceTone[e.attendance] ?? ''}`}>{e.attendance}</span>
                    {e.attendance !== 'absent' && <span className="text-xs font-semibold">{e.score}%</span>}
                  </div>
                  {e.topic && <p>{e.topic}</p>}
                  {e.comment && <p className="whitespace-pre-line text-muted-foreground italic">{e.comment}</p>}
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Delete lesson"
                  onClick={() => {
                    if (!window.confirm('Delete this lesson record?')) return;
                    run(async () => { await removeProgress(session, student.username, id); setEntries((l) => l.filter((x) => x.id !== id)); }, 'Lesson deleted');
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default StudentSheet;
