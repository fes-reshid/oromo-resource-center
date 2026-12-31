import { useState } from 'react';
import { ClipboardCheck, Film, School } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { EXAM_PARTS, FULL_MARK, RAKAH_MARKS, RAKAH_TOTAL, WRITTEN_MARKS } from '@/content/salah-exam';
import { readText, writeText } from '@/lib/course/device';
import { sumOf, type ExamResult } from '@/lib/course/record';
import { waitsForMark, type ExamMark } from '@/lib/students/api';
import { formatDate, scoreLabel } from './progressUi';

// The final examination of one student, for teachers: the marks for the questions, and a quick way to mark the two rak‘ahs.

const GIVE = [
  { marks: FULL_MARK, label: 'Well done', on: 'bg-emerald-700 text-white' },
  { marks: 3, label: 'Nearly', on: 'bg-amber-300 text-amber-950' },
  { marks: 0, label: 'Not yet', on: 'bg-red-100 text-red-900 ring-1 ring-inset ring-red-300' },
];

const TEACHER = 'orc-teacher-name'; // so that it is typed only once on this device

/** What the student and the family read. */
const reportOf = (given: Record<string, number>, words: string) => {
  const [good, more] = [true, false].map((all) => RAKAH_MARKS.filter(({ id }) => (given[id] === FULL_MARK) === all).map(({ title }) => title).join(', '));
  return [!more ? 'Everything was well done, masha’Allah!' : good && `Well done: ${good}.`, more && `Practise: ${more}.`, words.trim()].filter(Boolean).join('\n');
};

export interface RakahReport { marks: number; comment: string; teacher: string }

const MarkForm = ({ busy, onSave, onCancel }: { busy: boolean; onSave: (r: RakahReport) => void; onCancel: () => void }) => {
  const [given, setGiven] = useState<Record<string, number>>({});
  const [words, setWords] = useState('');
  const [teacher, setTeacher] = useState(() => readText(TEACHER) ?? '');
  const left = RAKAH_MARKS.length - Object.keys(given).length;
  const total = sumOf(given);
  return (
    <form
      aria-label="Marks for the two rak‘ahs"
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        writeText(TEACHER, teacher.trim());
        onSave({ marks: total, comment: reportOf(given, words), teacher: teacher.trim() });
      }}
    >
      <ol className="divide-y">
        {RAKAH_MARKS.map(({ id, title, text }, i) => (
          <li key={id} className="space-y-2 py-3 first:pt-0">
            <p className="text-sm"><b>{i + 1}. {title}</b><span className="block text-muted-foreground">{text}</span></p>
            <div role="group" aria-label={title} className="grid grid-cols-3 gap-1.5">
              {GIVE.map(({ marks, label, on }) => (
                <button key={label} type="button" aria-pressed={given[id] === marks} onClick={() => setGiven((g) => ({ ...g, [id]: marks }))} className={`rounded-lg px-2 py-2 text-sm font-semibold ${given[id] === marks ? on : 'bg-muted text-foreground hover:bg-muted/70'}`}>{label}</button>
              ))}
            </div>
          </li>
        ))}
      </ol>
      {left > 0 && (
        <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={() => setGiven((g) => Object.fromEntries(RAKAH_MARKS.map(({ id }) => [id, g[id] ?? FULL_MARK])))}>
          {left === RAKAH_MARKS.length ? 'All ten: well done' : `The other ${left}: well done`}
        </Button>
      )}
      <div className="space-y-1.5">
        <Label htmlFor="exam-words">A few words for the student</Label>
        <Textarea id="exam-words" rows={2} maxLength={600} value={words} onChange={(e) => setWords(e.target.value)} placeholder="What was good, and one thing to practise" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="exam-teacher">Teacher</Label>
        <Input id="exam-teacher" maxLength={80} value={teacher} onChange={(e) => setTeacher(e.target.value)} placeholder="e.g. Ustaaz Ahmed" />
      </div>
      {left === 0 && <p className="whitespace-pre-line rounded-xl bg-muted p-3 text-sm"><b>The student will read:</b>{'\n'}{reportOf(given, words)}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={busy || left > 0}>{left ? `${left} more to mark` : `Save ${total} of ${RAKAH_TOTAL}`}</Button>
        <Button type="button" variant="outline" disabled={busy} onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
};

/** ‘exam’ is not known when the student has not opened a course, or when the database does not keep the courses yet. */
const ExamMarking = ({ exam, mark, busy, onSave }: { exam?: ExamResult; mark: ExamMark | null; busy: boolean; onSave: (r: RakahReport, done: () => void) => void }) => {
  const [marking, setMarking] = useState(false);
  const know = exam?.tries ? sumOf(exam.marks) : null;
  const waits = waitsForMark(exam, mark);
  return (
    <section aria-label="Final examination" className={`space-y-4 rounded-2xl border p-4 ${waits ? 'border-amber-400 bg-amber-50' : ''}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold">Final examination</h3>
        {know !== null && mark && <p className="font-semibold">{know + mark.marks} of {WRITTEN_MARKS + RAKAH_TOTAL} · {scoreLabel(know + mark.marks)}</p>}
      </div>

      <div className="space-y-2 text-sm">
        <p className="flex justify-between gap-3"><b>The questions</b><span>{know === null ? 'Not finished yet' : <><b>{know} of {WRITTEN_MARKS}</b>, {formatDate(exam!.on)}</>}</span></p>
        {know !== null && (
          <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {EXAM_PARTS.map((p) => <li key={p.id} className="flex justify-between gap-3 text-muted-foreground"><span>{p.title}</span><span className="shrink-0">{exam!.marks[p.id] ?? 0} of {p.marks}</span></li>)}
          </ul>
        )}
      </div>

      <div className="space-y-2 text-sm">
        <p className="flex justify-between gap-3"><b>Two rak‘ahs</b><span>{mark ? <><b>{mark.marks} of {RAKAH_TOTAL}</b>, {formatDate(mark.on)}</> : 'No marks yet'}</span></p>
        {exam?.prayed && (
          <p className="flex gap-2">
            {exam.way === 'class' ? <School aria-hidden className="h-5 w-5 shrink-0" /> : <Film aria-hidden className="h-5 w-5 shrink-0" />}
            {exam.way === 'class' ? `Would like to pray in front of a teacher in class (${formatDate(exam.prayed)}).` : `Sent a film on ${formatDate(exam.prayed)}. Look for it in WhatsApp.`}
          </p>
        )}
        {mark?.comment && <p className="whitespace-pre-line text-muted-foreground">{mark.comment}</p>}
      </div>

      {marking
        ? <MarkForm busy={busy} onCancel={() => setMarking(false)} onSave={(r) => onSave(r, () => setMarking(false))} />
        : <Button variant={waits ? 'default' : 'outline'} onClick={() => setMarking(true)}><ClipboardCheck className="mr-2 h-4 w-4" />{mark ? 'Mark the two rak‘ahs again' : 'Mark the two rak‘ahs'}</Button>}
    </section>
  );
};

export default ExamMarking;
