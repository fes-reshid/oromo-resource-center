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
import { Group, Row, Rows } from './Rows';
import { formatDate, scoreLabel } from './progressUi';

// The final examination of one student, for teachers: the marks for the questions, and a quick way to mark the two rak‘ahs.

const GIVE = [
  { marks: FULL_MARK, label: 'Well done', on: 'bg-emerald-700 text-white' },
  { marks: 3, label: 'Nearly', on: 'bg-amber-300 text-amber-950' },
  { marks: 0, label: 'Not yet', on: 'bg-red-100 text-red-900 ring-1 ring-inset ring-red-300' },
];

export const TEACHER = 'orc-teacher-name'; // so that it is typed only once on this device

/** What the student and the family read. */
const reportOf = (given: Record<string, number>, words: string) => {
  const [good, more] = [true, false].map((all) => RAKAH_MARKS.filter(({ id }) => (given[id] === FULL_MARK) === all).map(({ title }) => title).join(', '));
  return [!more ? 'Everything was well done, masha’Allah!' : good && `Well done: ${good}.`, more && `Practise: ${more}.`, words.trim()].filter(Boolean).join('\n');
};

const Not = ({ children }: { children: string }) => <span className="font-normal text-slate-600">{children}</span>;
const On = ({ children }: { children: string }) => <span className="block text-sm font-normal text-slate-600">{formatDate(children)}</span>;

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
      <ol className="divide-y divide-slate-200/80">
        {RAKAH_MARKS.map(({ id, title, text }, i) => (
          <li key={id} className="space-y-2 py-3 first:pt-0">
            <p className="text-sm"><b>{i + 1}. {title}</b><span className="block text-slate-600">{text}</span></p>
            <div role="group" aria-label={title} className="grid grid-cols-3 gap-1.5">
              {GIVE.map(({ marks, label, on }) => (
                <button key={label} type="button" aria-pressed={given[id] === marks} onClick={() => setGiven((g) => ({ ...g, [id]: marks }))} className={`h-10 rounded-xl px-2 text-sm font-semibold ${given[id] === marks ? on : 'bg-slate-100 text-slate-800 hover:bg-slate-200'}`}>{label}</button>
              ))}
            </div>
          </li>
        ))}
      </ol>
      {left > 0 && (
        <Button type="button" variant="outline" size="sm" className="rounded-full border-slate-300 bg-white" onClick={() => setGiven((g) => Object.fromEntries(RAKAH_MARKS.map(({ id }) => [id, g[id] ?? FULL_MARK])))}>
          {left === RAKAH_MARKS.length ? 'All ten: well done' : `The other ${left}: well done`}
        </Button>
      )}
      <div className="space-y-1.5">
        <Label htmlFor="exam-words">A few words for the student</Label>
        <Textarea id="exam-words" className="rounded-xl border-slate-300 bg-white text-base" rows={2} maxLength={600} value={words} onChange={(e) => setWords(e.target.value)} placeholder="What was good, and one thing to practise" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="exam-teacher">Teacher</Label>
        <Input id="exam-teacher" className="h-11 rounded-xl border-slate-300 bg-white text-base" maxLength={80} value={teacher} onChange={(e) => setTeacher(e.target.value)} placeholder="e.g. Ustaaz Ahmed" />
      </div>
      {left === 0 && <p className="whitespace-pre-line rounded-2xl bg-slate-50 p-4 text-sm"><b>The student will read:</b>{'\n'}{reportOf(given, words)}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" className="h-12 flex-1 rounded-full border-slate-300 bg-white text-base" disabled={busy} onClick={onCancel}>Cancel</Button>
        <Button type="submit" className="h-12 flex-1 rounded-full text-base" disabled={busy || left > 0}>{left ? `${left} more to mark` : `Save ${total} of ${RAKAH_TOTAL}`}</Button>
      </div>
    </form>
  );
};

/** ‘exam’ is not known when the student has not opened a course, or when the database does not keep the courses yet. */
const ExamMarking = ({ exam, mark, busy, onSave }: { exam?: ExamResult; mark: ExamMark | null; busy: boolean; onSave: (r: RakahReport, done: () => void) => void }) => {
  const [marking, setMarking] = useState(false);
  const know = exam?.tries ? sumOf(exam.marks) : null;
  const waits = waitsForMark(exam, mark);
  const Way = exam?.way === 'class' ? School : Film;
  const prayed = exam?.prayed && (exam.way === 'class' ? `Would like to pray in front of a teacher in class (${formatDate(exam.prayed)}).` : `Sent a film on ${formatDate(exam.prayed)}. Look for it in WhatsApp.`);
  if (marking) {
    return (
      <section aria-label="Final examination" className="space-y-4">
        <h3 className="text-lg font-semibold">Mark the two rak‘ahs</h3>
        {prayed && <p className="text-slate-600">{prayed}</p>}
        <MarkForm busy={busy} onCancel={() => setMarking(false)} onSave={(r) => onSave(r, () => setMarking(false))} />
      </section>
    );
  }
  return (
    <section aria-label="Final examination" className="space-y-6">
      {know !== null && mark && (
        <div className="rounded-3xl bg-emerald-50 px-5 py-6 text-center text-emerald-950">
          <p className="text-3xl font-bold">{know + mark.marks} of {WRITTEN_MARKS + RAKAH_TOTAL}</p>
          <p className="mt-1">{scoreLabel(know + mark.marks)}</p>
        </div>
      )}
      <Rows>
        <Row label="The questions">{know === null ? <Not>Not finished yet</Not> : <>{know} of {WRITTEN_MARKS}<On>{exam!.on}</On></>}</Row>
        <Row label="Two rak‘ahs">{mark ? <>{mark.marks} of {RAKAH_TOTAL}<On>{mark.on}</On></> : <Not>No marks yet</Not>}</Row>
      </Rows>
      {prayed && <p className={`flex gap-3 rounded-2xl p-4 ${waits ? 'bg-amber-100 text-amber-950' : 'bg-slate-50 text-slate-700'}`}><Way aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />{prayed}</p>}
      <Button variant={waits || !mark ? 'default' : 'outline'} className="h-12 w-full rounded-full text-base" onClick={() => setMarking(true)}><ClipboardCheck className="mr-2 h-5 w-5" />{mark ? 'Mark the two rak‘ahs again' : 'Mark the two rak‘ahs'}</Button>
      {mark?.comment && (
        <div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm font-semibold">What the student reads</p><p className="mt-1 whitespace-pre-line text-slate-700">{mark.comment}</p></div>
      )}
      {know !== null && (
        <Group title="Marks for the questions">
          <Rows>{EXAM_PARTS.map((p) => <Row key={p.id} label={p.title}>{exam!.marks[p.id] ?? 0} of {p.marks}</Row>)}</Rows>
        </Group>
      )}
    </section>
  );
};

export default ExamMarking;
