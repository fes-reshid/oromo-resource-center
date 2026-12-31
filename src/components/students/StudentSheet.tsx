import { useEffect, useState, type ReactNode } from 'react';
import { HeartHandshake, KeyRound, MessageCircle, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { RAKAH_TOPIC, RAKAH_TOTAL } from '@/content/salah-exam';
import { useToast } from '@/hooks/use-toast';
import { readText, writeText } from '@/lib/course/device';
import type { Session } from '@/lib/students/auth';
import {
  ATTENDANCE, SUBJECTS, addProgress, examMarkFrom, listProgress, removeProgress, resetStudentPassword, updateStudent, waitsForMark,
  type Attendance, type NewLogin, type ProgressEntry, type Student,
} from '@/lib/students/api';
import { hasWhatsApp, whatsAppLink } from '@/lib/students/contact';
import type { Doc } from '@/lib/students/firestore';
import { PracticeDetails, usePractice } from './CoursePractice';
import ExamMarking, { TEACHER } from './ExamMarking';
import { Group, Nothing, Row, Rows } from './Rows';
import { formatDate, scoreLabel } from './progressUi';

// One student, for teachers. Four quiet pages, so that there is one thing to look at at a time.

const TABS = [
  { value: 'details', label: 'Details' },
  { value: 'progress', label: 'Progress' },
  { value: 'lessons', label: 'Lessons' },
  { value: 'exam', label: 'Exam' },
] as const;
export type StudentTab = (typeof TABS)[number]['value'];

interface Props {
  session: Session;
  student: Student;
  /** What to show first. ‘record’ is a new lesson. */
  start: StudentTab | 'record';
  onClose: () => void;
  onChanged: () => void;
  onNewLogin: (l: NewLogin) => void;
  onParentLink: (s: Student) => void;
}

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Melbourne' }).format(new Date());

const FIELD = 'h-11 rounded-xl border-slate-300 bg-white text-base';
const SELECT = `${FIELD} w-full border px-3`;
const TEXT = 'rounded-xl border-slate-300 bg-white text-base';
const LINK = 'text-emerald-800 underline-offset-4 hover:underline';
const SMALL = 'rounded-full border-slate-300 bg-white hover:border-emerald-700 hover:bg-emerald-50 hover:text-emerald-900';
const BIG = 'h-12 rounded-full text-base';

const Field = ({ id, label, wide, children }: { id: string; label: string; wide?: boolean; children: ReactNode }) => (
  <div className={`space-y-1.5 ${wide ? 'sm:col-span-2' : ''}`}>
    <Label htmlFor={id} className="text-slate-700">{label}</Label>
    {children}
  </div>
);

// ---------- Details ----------

const FIELDS = [
  { key: 'firstName', label: 'First name', required: true },
  { key: 'lastName', label: 'Last name', required: true },
  { key: 'className', label: 'Class', hint: 'e.g. Level 2 boys' },
  { key: 'program', label: 'Program' },
  { key: 'dob', label: 'Date of birth' },
  { key: 'parentName', label: 'Parent or guardian' },
  { key: 'parentPhone', label: 'Parent mobile', type: 'tel' },
  { key: 'parentEmail', label: 'Parent email', type: 'email' },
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
      aria-label="Edit details"
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(Object.fromEntries(Object.entries(details).map(([k, v]) => [k, v.trim()])) as Details);
      }}
    >
      <h3 className="text-lg font-semibold">Edit details</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <Field key={f.key} id={`edit-${f.key}`} label={f.label}>
            <Input
              id={`edit-${f.key}`}
              className={FIELD}
              type={f.key === 'dob' ? dobType : 'type' in f ? f.type : 'text'}
              required={'required' in f}
              pattern={'required' in f ? '.*\\S.*' : undefined}
              placeholder={'hint' in f ? f.hint : undefined}
              maxLength={120}
              value={details[f.key]}
              onChange={(e) => set(f.key, e.target.value)}
            />
          </Field>
        ))}
        {LONG_FIELDS.map((f) => (
          <Field key={f.key} id={`edit-${f.key}`} label={f.label} wide>
            <Textarea id={`edit-${f.key}`} className={TEXT} rows={2} value={details[f.key]} onChange={(e) => set(f.key, e.target.value)} />
          </Field>
        ))}
      </div>
      <p className="text-sm text-slate-600">The username stays <span className="font-mono">{student.username}</span>, so the student signs in the same way.</p>
      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="outline" className={`${BIG} ${SMALL}`} disabled={busy} onClick={onCancel}>Cancel</Button>
        <Button type="submit" className={BIG} disabled={busy}>Save details</Button>
      </div>
    </form>
  );
};

const Phone = ({ number }: { number: string }) => (
  <span className="inline-flex items-center gap-3">
    <a href={`tel:${number.replace(/[^\d+]/g, '')}`} className={LINK}>{number}</a>
    {hasWhatsApp(number) && (
      <a href={whatsAppLink('', number)} target="_blank" rel="noreferrer" aria-label={`Write to ${number} in WhatsApp`} title="WhatsApp" className="grid h-9 w-9 place-items-center rounded-full bg-emerald-50 text-emerald-800 hover:bg-emerald-100"><MessageCircle aria-hidden className="h-4 w-4" /></a>
    )}
  </span>
);

// ---------- Lessons ----------

const ATTENDED: Record<Attendance, { on: string; dot: string }> = {
  present: { on: 'bg-emerald-700 text-white', dot: 'bg-emerald-600' },
  late: { on: 'bg-amber-300 text-amber-950', dot: 'bg-amber-400' },
  absent: { on: 'bg-red-700 text-white', dot: 'bg-red-600' },
};

type NewLesson = Omit<ProgressEntry, 'createdAt'>;

const LessonForm = ({ form, busy, onChange, onSave, onCancel }: { form: NewLesson; busy: boolean; onChange: (f: NewLesson) => void; onSave: () => void; onCancel: () => void }) => (
  <form aria-label="Record a lesson" className="space-y-5" onSubmit={(e) => { e.preventDefault(); onSave(); }}>
    <h3 className="text-lg font-semibold">Record a lesson</h3>
    <div role="group" aria-label="Attendance" className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1">
      {ATTENDANCE.map((a) => (
        <button key={a} type="button" aria-pressed={form.attendance === a} onClick={() => onChange({ ...form, attendance: a })} className={`h-11 rounded-xl font-semibold capitalize ${form.attendance === a ? ATTENDED[a].on : 'text-slate-700 hover:bg-white'}`}>{a}</button>
      ))}
    </div>
    <div className="grid gap-4 sm:grid-cols-2">
      <Field id="p-date" label="Date"><Input id="p-date" type="date" required className={FIELD} value={form.date} onChange={(e) => onChange({ ...form, date: e.target.value })} /></Field>
      <Field id="p-subject" label="Subject">
        <select id="p-subject" className={SELECT} value={form.subject} onChange={(e) => onChange({ ...form, subject: e.target.value })}>
          {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </Field>
      <Field id="p-topic" label="What was covered" wide><Input id="p-topic" className={FIELD} value={form.topic} onChange={(e) => onChange({ ...form, topic: e.target.value })} placeholder="e.g. Surah Al-Mulk 1–10" /></Field>
    </div>
    {form.attendance !== 'absent' && (
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <Label htmlFor="p-score" className="text-slate-700">Score</Label>
          <span className="font-semibold">{form.score}% · {scoreLabel(form.score)}</span>
        </div>
        <input id="p-score" type="range" min={0} max={100} step={5} value={form.score} onChange={(e) => onChange({ ...form, score: Number(e.target.value) })} className="mt-1 h-8 w-full cursor-pointer accent-emerald-700" />
      </div>
    )}
    <Field id="p-comment" label="Comment for the student"><Textarea id="p-comment" rows={2} className={TEXT} value={form.comment} onChange={(e) => onChange({ ...form, comment: e.target.value })} /></Field>
    <Field id="p-teacher" label="Teacher"><Input id="p-teacher" className={FIELD} value={form.teacher} onChange={(e) => onChange({ ...form, teacher: e.target.value })} placeholder="e.g. Ustaaz Ahmed" /></Field>
    <div className="grid grid-cols-2 gap-3">
      <Button type="button" variant="outline" className={`${BIG} ${SMALL}`} disabled={busy} onClick={onCancel}>Cancel</Button>
      <Button type="submit" className={BIG} disabled={busy}>Save lesson</Button>
    </div>
  </form>
);

// ---------- The panel ----------

const StudentSheet = ({ session, student, start, onClose, onChanged, onNewLogin, onParentLink }: Props) => {
  const { toast } = useToast();
  const [tab, setTab] = useState<StudentTab>(start === 'record' ? 'lessons' : start);
  const [entries, setEntries] = useState<Doc<ProgressEntry>[]>([]);
  const [editing, setEditing] = useState(false);
  const [recording, setRecording] = useState(start === 'record');
  const [form, setForm] = useState<NewLesson>(() => ({
    date: today(), subject: SUBJECTS[0], topic: '', score: 80, attendance: 'present', comment: '', teacher: readText(TEACHER) ?? '',
  }));
  const [busy, setBusy] = useState(false);
  const { username } = student;
  const practice = usePractice(session, username);
  const exam = practice && practice !== 'none' && practice !== 'loading' ? practice.exam : undefined;
  const mark = examMarkFrom(entries.map((e) => e.data));

  useEffect(() => {
    let left = false;
    listProgress(session, username).then((list) => { if (!left) setEntries(list); }).catch(() => undefined);
    return () => { left = true; };
  }, [session, username]);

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

  const saveLesson = () =>
    run(async () => {
      writeText(TEACHER, form.teacher.trim());
      await addProgress(session, username, { ...form, score: form.attendance === 'absent' ? 0 : form.score });
      setEntries(await listProgress(session, username));
      setForm((f) => ({ ...f, topic: '', comment: '' }));
      setRecording(false);
    }, 'Lesson saved');

  const page = 'mt-0 min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-10 pt-6 data-[state=inactive]:hidden sm:px-7';
  const emergency = [student.emergencyName, student.emergencyPhone].filter(Boolean).join(', ');

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full bg-white p-0 text-base text-slate-900 sm:max-w-xl [&>button]:right-3 [&>button]:top-3 [&>button]:rounded-full [&>button]:p-3 [&>button]:opacity-100 [&>button]:hover:bg-slate-100">
        <Tabs value={tab} onValueChange={(v) => setTab(v as StudentTab)} className="flex h-full flex-col">
          <header className="shrink-0 border-b border-slate-200 px-5 pt-6 sm:px-7">
            <div className="flex items-center gap-4 pr-8">
              <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-emerald-50 text-xl font-semibold uppercase text-emerald-900">{student.firstName.charAt(0)}{student.lastName.charAt(0)}</span>
              <div className="min-w-0">
                <SheetTitle className="text-xl font-semibold leading-tight text-slate-900 [overflow-wrap:anywhere]">{student.firstName} {student.lastName}</SheetTitle>
                <SheetDescription className="mt-0.5 text-slate-600">{student.className || student.program || 'No class yet'}</SheetDescription>
                {!student.active && <p className="text-sm font-semibold text-red-700">The login is off</p>}
              </div>
            </div>
            <TabsList className="-mb-px mt-5 grid h-auto w-full grid-cols-4 rounded-none bg-transparent p-0">
              {TABS.map(({ value, label }) => (
                <TabsTrigger key={value} value={value} className="gap-1.5 rounded-none border-b-[3px] border-transparent px-1 pb-3 pt-2 text-base font-medium text-slate-600 hover:text-slate-900 data-[state=active]:border-emerald-700 data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-emerald-900 data-[state=active]:shadow-none">
                  {label}
                  {value === 'exam' && waitsForMark(exam, mark) && <span className="h-2.5 w-2.5 rounded-full bg-amber-500"><span className="sr-only">(two rak‘ahs to mark)</span></span>}
                </TabsTrigger>
              ))}
            </TabsList>
          </header>

          <TabsContent value="details" forceMount className={page}>
            {editing ? (
              <EditDetails
                student={student}
                busy={busy}
                onCancel={() => setEditing(false)}
                onSave={(details) => run(async () => { await updateStudent(session, username, details); setEditing(false); onChanged(); }, 'Details saved')}
              />
            ) : (
              <div className="space-y-8">
                {student.medical && (
                  <div className="rounded-2xl bg-red-50 p-4 text-red-950"><p className="font-semibold">Medical / allergy</p><p className="whitespace-pre-line">{student.medical}</p></div>
                )}
                <Group title="Family" action={<Button variant="outline" size="sm" className={SMALL} onClick={() => setEditing(true)}><Pencil className="mr-2 h-4 w-4" />Edit details</Button>}>
                  <Rows>
                    <Row label="Parent">{student.parentName || '–'}</Row>
                    <Row label="Mobile">{student.parentPhone ? <Phone number={student.parentPhone} /> : '–'}</Row>
                    <Row label="Email">{student.parentEmail ? <a href={`mailto:${student.parentEmail}`} className={LINK}>{student.parentEmail}</a> : '–'}</Row>
                    {emergency && <Row label="Emergency">{emergency}</Row>}
                  </Rows>
                </Group>
                {(student.dob || student.program || student.notes) && (
                  <Group title="Student">
                    <Rows>
                      {student.dob && <Row label="Born">{/^\d{4}-\d\d-\d\d$/.test(student.dob) ? formatDate(student.dob) : student.dob}</Row>}
                      {student.program && <Row label="Program">{student.program}</Row>}
                      {student.notes && <Row label="Notes"><span className="whitespace-pre-line font-normal">{student.notes}</span></Row>}
                    </Rows>
                  </Group>
                )}
                <Group title="Login">
                  <Rows>
                    <Row label="Username"><span className="font-mono">{username}</span></Row>
                    <Row label="Last signed in">{student.lastLoginAt ? formatDate(student.lastLoginAt) : 'Not yet'}</Row>
                    <Row label={<label htmlFor="active">Can sign in</label>}>
                      <span className="inline-flex items-center gap-3">
                        {student.active ? 'Yes' : 'No'}
                        <Switch
                          id="active"
                          disabled={busy}
                          checked={student.active}
                          onCheckedChange={(v) => run(async () => { await updateStudent(session, username, { active: v }); onChanged(); }, v ? 'Login turned on' : 'Login turned off')}
                        />
                      </span>
                    </Row>
                    <Row label="Password">
                      <Button variant="outline" size="sm" className={SMALL} disabled={busy} onClick={() => run(async () => { onNewLogin(await resetStudentPassword(session, student)); onChanged(); }, 'New first password made')}>
                        <KeyRound className="mr-2 h-4 w-4" />New password
                      </Button>
                    </Row>
                    {student.active && (
                      <Row label={<>For the parents{student.familySentAt && <span className="block text-sm">sent {formatDate(student.familySentAt)}</span>}</>}>
                        <Button variant="outline" size="sm" className={SMALL} onClick={() => onParentLink(student)}><HeartHandshake className="mr-2 h-4 w-4" />Parent link</Button>
                      </Row>
                    )}
                  </Rows>
                </Group>
              </div>
            )}
          </TabsContent>

          <TabsContent value="progress" forceMount className={page}><PracticeDetails practice={practice} /></TabsContent>

          <TabsContent value="lessons" forceMount className={page}>
            {recording ? <LessonForm form={form} busy={busy} onChange={setForm} onSave={saveLesson} onCancel={() => setRecording(false)} /> : (
              <div className="space-y-6">
                <Button className={`${BIG} w-full`} onClick={() => setRecording(true)}><Plus className="mr-2 h-5 w-5" />Record a lesson</Button>
                {entries.length === 0 ? <Nothing>No lessons recorded yet.</Nothing> : (
                  <ul aria-label="Lessons" className="divide-y divide-slate-200/80">
                    {entries.map(({ id, data: e }) => (
                      <li key={id} className="flex gap-3 py-4 first:pt-0">
                        <span aria-hidden className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${ATTENDED[e.attendance]?.dot ?? 'bg-slate-300'}`} />
                        <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                          <p className="flex justify-between gap-3 font-semibold"><span>{e.subject}</span>{e.attendance !== 'absent' && <span>{e.score}%</span>}</p>
                          <p className="text-sm text-slate-600">{formatDate(e.date)}, {e.attendance}</p>
                          {e.topic && <p className="mt-1">{e.topic}</p>}
                          {e.comment && <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{e.comment}</p>}
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="-mr-2 -mt-1.5 shrink-0 text-slate-500 hover:bg-red-50 hover:text-red-700"
                          aria-label={`Delete the lesson of ${formatDate(e.date)}`}
                          disabled={busy}
                          onClick={() => {
                            if (!window.confirm('Delete this lesson record?')) return;
                            run(async () => { await removeProgress(session, username, id); setEntries((l) => l.filter((x) => x.id !== id)); }, 'Lesson deleted');
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="exam" forceMount className={page}>
            <ExamMarking
              exam={exam}
              mark={mark}
              busy={busy}
              onSave={({ marks, comment, teacher }, done) => run(async () => {
                await addProgress(session, username, { date: today(), subject: 'Islamic studies', topic: RAKAH_TOPIC, score: Math.round((marks / RAKAH_TOTAL) * 100), attendance: 'present', comment, teacher });
                setEntries(await listProgress(session, username));
                done();
              }, 'Marks saved')}
            />
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
};

export default StudentSheet;
