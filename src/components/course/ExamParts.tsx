import type { ReactNode } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { RANKS, type Rank } from '@/content/salah-walk';
import { PostureMark } from './CourseArt';
import type { ExamChoice, ExamQuestion } from './examPaper';
import { Arabic } from './HiddenLine';
import { Listen } from './Listen';
import { Sound } from './Sounds';

// One question of the final examination and the ways to answer it. An answer can always be changed, and nothing says yet whether it is right.

const RANK_CARD: Record<Rank, string> = {
  condition: 'bg-sky-100 text-sky-950',
  pillar: 'bg-emerald-800 text-white',
  wajib: 'bg-amber-300 text-amber-950',
  sunnah: 'bg-violet-100 text-violet-950',
};

const CHOSEN = 'border-amber-400 ring-4 ring-amber-200';

const Badge = ({ on, children }: { on: boolean; children: ReactNode }) => (
  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-lg font-extrabold ${on ? 'bg-amber-400 text-amber-950' : 'bg-emerald-100 text-emerald-900'}`}>{on ? <Check aria-hidden className="h-6 w-6" strokeWidth={3.4} /> : children}</span>
);

const Choices = ({ options, value, onChange }: { options: ExamChoice[]; value: string; onChange: (id: string) => void }) => {
  const ranks = options.some((o) => o.rank);
  return (
    <div className={`grid gap-3 ${ranks ? 'grid-cols-2' : options[0].ar ? 'sm:grid-cols-3' : ''}`}>
      {options.map(({ id, text, ar, posture, rank }, i) => {
        const on = id === value;
        const look = 'rounded-2xl border-[3px] p-3 transition hover:-translate-y-0.5 hover:shadow-md active:scale-[.99]';
        if (rank) {
          return (
            <button key={id} type="button" aria-pressed={on} onClick={() => onChange(id)} className={`relative flex min-h-[6.5rem] flex-col items-center justify-center text-center ${look} ${RANK_CARD[rank]} ${on ? CHOSEN : 'border-white shadow'}`}>
              {on && <span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-amber-400 text-amber-950 shadow"><Check aria-hidden className="h-5 w-5" strokeWidth={3.4} /></span>}
              <span className="font-marcellus text-2xl">{RANKS[rank].name}</span>
              <span className="text-sm font-semibold leading-tight">{RANKS[rank].meaning}</span>
            </button>
          );
        }
        if (ar) {
          return (
            <button key={id} type="button" aria-pressed={on} onClick={() => onChange(id)} className={`relative ${look} ${on ? `bg-emerald-800 text-white ${CHOSEN}` : 'border-emerald-100 bg-white text-slate-900 hover:border-emerald-300'}`}>
              {on && <Check aria-hidden className="absolute left-3 top-1/2 h-6 w-6 -translate-y-1/2 text-amber-300" strokeWidth={3.4} />}
              <span dir="rtl" lang="ar" className="font-arabic text-3xl leading-[1.7]">{ar}</span>
            </button>
          );
        }
        return (
          <button key={id} type="button" aria-pressed={on} onClick={() => onChange(id)} className={`flex items-center gap-3 text-left ${look} ${on ? `bg-emerald-800 text-white ${CHOSEN}` : 'border-emerald-100 bg-white text-slate-900 hover:border-emerald-300'}`}>
            <Badge on={on}>{posture ? <PostureMark posture={posture} className="h-6 w-6" /> : 'ABCD'[i]}</Badge>
            <span className="text-lg font-semibold leading-snug">{text}</span>
          </button>
        );
      })}
    </div>
  );
};

/** Ten places to fill, and under them the steps to choose from. A step that is tapped again goes back. */
const Ordering = ({ options, value, onChange }: { options: ExamChoice[]; value: string; onChange: (ids: string) => void }) => {
  const mine = value ? value.split(' ') : [];
  const change = (ids: string[]) => onChange(ids.join(' '));
  const left = options.length - mine.length;
  return (
    <div className="space-y-4">
      <ol className="grid grid-cols-2 gap-2 sm:gap-3">
        {options.map((_, n) => {
          const step = options.find((o) => o.id === mine[n]);
          return (
            <li key={n}>
              {step ? (
                <button type="button" onClick={() => change(mine.filter((id) => id !== step.id))} aria-label={`Number ${n + 1}: ${step.text}. Take it out`} className="flex min-h-[3.5rem] w-full items-center gap-2 rounded-2xl border-[3px] border-amber-400 bg-emerald-800 px-2 py-1 text-left text-white motion-safe:animate-pop sm:gap-3 sm:px-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-400 font-extrabold text-amber-950">{n + 1}</span>
                  <span className="text-sm font-bold leading-tight sm:text-base">{step.text}</span>
                </button>
              ) : (
                <span className={`flex min-h-[3.5rem] items-center gap-2 rounded-2xl border-[3px] border-dashed px-2 sm:px-3 ${n === mine.length ? 'border-amber-400 bg-amber-50' : 'border-emerald-100 bg-white'}`}>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-50 font-extrabold text-slate-600">{n + 1}</span>
                  {n === mine.length && <span className="text-sm font-semibold text-slate-700">{n ? 'What comes next?' : 'What comes first?'}</span>}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {left > 0 ? (
        <div className="grid grid-cols-2 gap-2 rounded-3xl bg-emerald-50 p-3 sm:gap-3 sm:p-4">
          {options.map(({ id, text, posture }) => (
            <button key={id} type="button" onClick={() => change([...mine, id])} className={`flex min-h-[3.5rem] items-center gap-2 rounded-2xl border-[3px] border-emerald-100 bg-white px-2 py-1 text-left text-slate-900 shadow-sm transition hover:border-emerald-400 active:scale-[.98] sm:gap-3 sm:px-3 ${mine.includes(id) ? 'invisible' : ''}`}>
              {posture && <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-900"><PostureMark posture={posture} className="h-5 w-5" /></span>}
              <span className="text-sm font-bold leading-tight sm:text-base">{text}</span>
            </button>
          ))}
        </div>
      ) : <p role="status" className="rounded-2xl bg-emerald-50 px-4 py-3 text-center font-bold text-emerald-950">Read your rak‘ah from 1 to 10. To change a step, tap it.</p>}
      {mine.length > 0 && <div className="text-center"><button type="button" onClick={() => change([])} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold text-emerald-900 hover:bg-emerald-50"><RotateCcw aria-hidden className="h-4 w-4" />Start this one again</button></div>}
    </div>
  );
};

/** What is asked. ‘done’: the whole line, with the word that was missing in gold. */
export const Asked = ({ q, done }: { q: ExamQuestion; done?: boolean }) => {
  const { line } = q;
  return (
    <>
      {q.tag && <p className="font-bold text-amber-800">{q.tag}</p>}
      {q.story && <p className="text-lg font-semibold leading-relaxed text-slate-900 md:text-xl">{q.story}</p>}
      {line && (
        <>
          <Arabic>{line.ar.split('___').map((bit, i) => <span key={i}>{i > 0 && (done ? <b className="text-amber-700">{q.right}</b> : <span role="img" aria-label="the missing word" className="mx-1 inline-block w-20 rounded-lg border-b-4 border-amber-500 bg-amber-100 align-middle">&nbsp;</span>)}{bit}</span>)}</Arabic>
          {line.tr && <Sound>{line.tr}</Sound>}
          {line.en && <p className="mt-1 text-slate-800">{line.en}</p>}
        </>
      )}
      {q.ask && <p className="text-xl font-extrabold leading-snug text-emerald-950 md:text-2xl">{q.ask}</p>}
    </>
  );
};

export const ExamAsk = ({ q, value, onChange }: { q: ExamQuestion; value: string; onChange: (answer: string) => void }) => (
  <div className="space-y-5">
    {q.part !== 'order' && (
      <div className="rounded-3xl bg-emerald-50 px-4 py-5 text-center">
        <Asked q={q} />
        {q.line?.audio && <div className="mt-3"><Listen line={q.line} /></div>}
      </div>
    )}
    {q.part === 'order' ? <Ordering options={q.options} value={value} onChange={onChange} /> : <Choices options={q.options} value={value} onChange={onChange} />}
  </div>
);
