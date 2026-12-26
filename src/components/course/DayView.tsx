import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Eye, EyeOff, Languages, Lightbulb, Repeat, ScrollText, Star, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Minimisable from '@/components/Minimisable';
import type { Day, DayPart, MatnLine } from '@/content/week1-day1';
import { Confetti, GamePlayer, QuizRun, Stars } from './games';
import type { GameProgress } from './useCourseProgress';

// A lesson for one day, laid out like a memorisation text (matn) such as
// Tuhfat al-Atfal: numbered lines in a framed page, read three times, then
// hidden and said from memory. Each part ends with a different activity.

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const arNum = (n: number) => String(n).split('').map((d) => AR_DIGITS[Number(d)]).join('');

export const memoKey = (day: Day, part: DayPart) => `${day.id}-memo-${part.id}`;
export const reviewKey = (day: Day) => `${day.id}-review`;

export function partDone(day: Day, part: DayPart, p: GameProgress) {
  return memoKey(day, part) in p.games && part.activity.id in p.games;
}

export function dayProgress(day: Day, p: GameProgress) {
  const done = day.parts.filter((part) => partDone(day, part, p)).length + (reviewKey(day) in p.quizBest ? 1 : 0);
  return { done, total: day.parts.length + 1 };
}

type HideLevel = 0 | 1 | 2;

const HiddenWords = ({ text, level }: { text: string; level: HideLevel }) => {
  const [peek, setPeek] = useState<number[]>([]);
  useEffect(() => setPeek([]), [level, text]);
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => {
        const hidden = (level === 2 || (level === 1 && i % 2 === 1)) && !peek.includes(i);
        return (
          <span key={i}>
            {hidden ? (
              <button
                type="button"
                onClick={() => setPeek((p) => [...p, i])}
                className="rounded-lg bg-emerald-200/70 text-transparent select-none hover:bg-emerald-300/70"
                aria-label="Hidden word, tap to peek"
              >
                {w}
              </button>
            ) : (
              w
            )}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </>
  );
};

const MatnLineRow = ({ line, index, level, showTr, showEn }: { line: MatnLine; index: number; level: HideLevel; showTr: boolean; showEn: boolean }) => {
  const [reps, setReps] = useState(0);
  // Show a line with two or four comma-parts as a two-half verse, like a matn.
  const parts = line.ar.split('، ');
  const halves = parts.length === 2 ? parts : parts.length === 4 ? [parts.slice(0, 2).join('، '), parts.slice(2).join('، ')] : null;
  return (
    <li className="py-5 border-b border-amber-200/80 last:border-0 space-y-3">
      {line.label && <p className="text-center text-xs font-extrabold uppercase tracking-wider text-emerald-700">{line.label}</p>}
      <div dir="rtl" lang="ar" className="flex items-start gap-3">
        <span className="mt-2 h-9 w-9 shrink-0 rounded-full border-2 border-amber-500 text-amber-700 grid place-items-center font-arabic text-lg">{arNum(index + 1)}</span>
        <p className={`flex-1 font-arabic text-3xl md:text-4xl leading-[2.1] text-slate-900 text-center ${halves ? 'grid md:grid-cols-2 gap-x-8' : ''}`}>
          {halves
            ? halves.map((h, i) => (
                <span key={i} className={i === 0 ? 'md:border-l-2 md:border-amber-300 md:pl-6' : ''}><HiddenWords text={h} level={level} /></span>
              ))
            : <HiddenWords text={line.ar} level={level} />}
        </p>
      </div>
      {showTr && <p className="text-center italic text-slate-700">{line.tr}</p>}
      {showEn && <p className="text-center text-slate-700">“{line.en}”</p>}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setReps((r) => Math.min(r + 1, 3))}
          className={`rounded-full px-4 py-2 text-sm font-extrabold shadow inline-flex items-center gap-2 active:scale-95 ${reps >= 3 ? 'bg-emerald-500 text-white' : 'bg-white text-emerald-800 border-2 border-emerald-300'}`}
        >
          {reps >= 3 ? <Check className="h-4 w-4" /> : <Repeat className="h-4 w-4" />}
          {reps >= 3 ? 'Read 3 times' : 'I read it aloud'}
          <span className="inline-flex gap-1" aria-label={`${reps} of 3`}>
            {[0, 1, 2].map((i) => <span key={i} className={`h-2.5 w-2.5 rounded-full ${i < reps ? (reps >= 3 ? 'bg-white' : 'bg-emerald-500') : 'bg-slate-300'}`} />)}
          </span>
        </button>
        <span className="text-xs text-slate-500 inline-flex items-center gap-1"><ScrollText className="h-3.5 w-3.5" />{line.source}</span>
      </div>
    </li>
  );
};

const LEVELS: { label: string; level: HideLevel }[] = [
  { label: 'Full text', level: 0 },
  { label: 'Hide some words', level: 1 },
  { label: 'Hide all', level: 2 },
];

const PartView = ({ day, part, index, progress, onMemorised, onActivity, onNext, nextLabel }: {
  day: Day; part: DayPart; index: number; progress: GameProgress;
  onMemorised: () => void; onActivity: (best: number) => void; onNext: () => void; nextLabel: string;
}) => {
  const [level, setLevel] = useState<HideLevel>(0);
  const [showTr, setShowTr] = useState(true);
  const [showEn, setShowEn] = useState(true);
  const [burst, setBurst] = useState(0);
  const memorised = memoKey(day, part) in progress.games;
  const best = progress.games[part.activity.id];

  useEffect(() => {
    setLevel(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [part.id]);

  return (
    <div className="space-y-6">
      <Confetti burst={burst} />
      <header className="text-center space-y-1">
        <p className="text-sm font-extrabold uppercase tracking-wider text-amber-700">Part {index + 1} of {day.parts.length}</p>
        <p dir="rtl" lang="ar" className="font-arabic text-4xl text-emerald-800">{part.arabicTitle}</p>
        <h2 className="text-3xl md:text-4xl font-extrabold">{part.title}</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{part.intro}</p>
      </header>

      {/* The memorisation page */}
      <Minimisable id="day-memorise" title="Memorise the text">
      <section className="rounded-[2rem] bg-[#fdf8ec] p-2 shadow-xl">
        <div className="rounded-[1.6rem] border-4 border-double border-amber-500/70 p-4 md:p-8">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
            {LEVELS.map((l) => (
              <button
                key={l.level}
                type="button"
                onClick={() => setLevel(l.level)}
                className={`rounded-full px-4 py-1.5 text-sm font-bold inline-flex items-center gap-1.5 ${level === l.level ? 'bg-emerald-700 text-white' : 'bg-white text-emerald-800 border border-emerald-300'}`}
              >
                {l.level === 0 ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />} {l.label}
              </button>
            ))}
            <button type="button" onClick={() => setShowTr((v) => !v)} className={`rounded-full px-4 py-1.5 text-sm font-bold inline-flex items-center gap-1.5 ${showTr ? 'bg-amber-500 text-white' : 'bg-white text-amber-800 border border-amber-300'}`}>
              <Languages className="h-4 w-4" /> Sound
            </button>
            <button type="button" onClick={() => setShowEn((v) => !v)} className={`rounded-full px-4 py-1.5 text-sm font-bold inline-flex items-center gap-1.5 ${showEn ? 'bg-amber-500 text-white' : 'bg-white text-amber-800 border border-amber-300'}`}>
              <BookOpen className="h-4 w-4" /> Meaning
            </button>
          </div>
          <ol>
            {part.lines.map((line, i) => (
              <MatnLineRow key={`${part.id}-${i}`} line={line} index={i} level={level} showTr={showTr} showEn={showEn} />
            ))}
          </ol>
          <div className="text-center pt-4 space-y-2">
            <p className="text-sm text-slate-600">Read each line aloud 3 times. Then hide the words and say it from memory. Tap a hidden word to peek.</p>
            <Button
              size="lg"
              className={`rounded-full px-6 ${memorised ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100' : 'bg-emerald-700 hover:bg-emerald-800'}`}
              onClick={() => {
                if (memorised) return;
                setBurst((b) => b + 1);
                onMemorised();
              }}
            >
              <Star className={`h-5 w-5 mr-2 ${memorised ? 'fill-amber-400 text-amber-400' : ''}`} />
              {memorised ? 'Memorised! +30 XP' : 'I can say it from memory'}
            </Button>
          </div>
        </div>
      </section>
      </Minimisable>

      {part.points && (
        <Minimisable id="day-steps" title="Step by step">
        <section className="rounded-[2rem] bg-white shadow-md p-6">
          <h3 className="text-2xl font-extrabold mb-3">Step by step</h3>
          <ol className="grid sm:grid-cols-2 gap-3">
            {part.points.map((p, i) => (
              <li key={p} className="flex gap-3 rounded-2xl bg-emerald-50 p-3">
                <span className="h-8 w-8 shrink-0 rounded-full bg-emerald-600 text-white font-extrabold grid place-items-center">{i + 1}</span>
                <span className="font-semibold">{p}</span>
              </li>
            ))}
          </ol>
        </section>
        </Minimisable>
      )}

      {part.note && (
        <Minimisable id="day-note" title="Good to know">
        <div className="rounded-[2rem] bg-gradient-to-br from-yellow-100 to-amber-100 p-5 flex gap-3">
          <Lightbulb className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
          <p>{part.note}</p>
        </div>
        </Minimisable>
      )}

      <Minimisable id="day-activity" title={`Activity: ${part.activity.title}`}>
      <section className="rounded-[2rem] bg-white shadow-xl p-5 md:p-8 border-4 border-sky-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-wider text-sky-700">Activity</p>
            <h3 className="text-2xl font-extrabold">{part.activity.title}</h3>
            <p className="text-muted-foreground">{part.activity.intro}</p>
          </div>
          {best !== undefined && <Stars count={best} />}
        </div>
        <GamePlayer key={part.id} game={part.activity} onResult={onActivity} onBack={onNext} backLabel={nextLabel} />
      </section>
      </Minimisable>
    </div>
  );
};

const DayView = ({ day, part, progress, onPart, onHome, onMemorised, onActivity, onCorrect, onReview, showHome = true }: {
  day: Day;
  showHome?: boolean;
  part: number; // 0..parts.length (the last one is the review)
  progress: GameProgress;
  onPart: (n: number) => void;
  onHome: () => void;
  onMemorised: (key: string) => void;
  onActivity: (gameId: string, best: number) => void;
  onCorrect: (i: number) => void;
  onReview: (stars: number) => void;
}) => {
  const isReview = part >= day.parts.length;
  const { done, total } = dayProgress(day, progress);
  const current = day.parts[Math.min(part, day.parts.length - 1)];

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [part]);

  return (
    <article className="max-w-4xl mx-auto space-y-8">
      {showHome && (
        <button type="button" onClick={onHome} className="inline-flex items-center gap-2 rounded-full bg-white shadow px-4 py-2 text-sm font-bold text-emerald-800 hover:shadow-md">
          <ArrowLeft className="h-4 w-4" /> Back to my map
        </button>
      )}

      <header className="rounded-[2rem] bg-gradient-to-br from-emerald-700 to-emerald-900 text-white p-6 md:p-8 shadow-xl text-center space-y-2">
        <p dir="rtl" lang="ar" className="font-arabic text-2xl md:text-3xl text-amber-200">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
        <p className="text-sm font-bold uppercase tracking-wider text-amber-200">Week {day.week} · Day {day.day} · {day.date}</p>
        <h1 className="text-3xl md:text-4xl font-extrabold">{day.title}</h1>
        <p className="text-white/85">Memorise it like Tuhfat al-Atfal: read each line 3 times, hide the words, then say it from memory.</p>
        <div className="mx-auto max-w-sm h-3 rounded-full bg-white/20 overflow-hidden mt-3">
          <div className="h-full bg-amber-300 transition-all" style={{ width: `${(done / total) * 100}%` }} />
        </div>
        <p className="text-sm text-white/85">{done} of {total} parts done</p>
      </header>

      <nav aria-label="Parts of today's lesson" className="flex flex-wrap justify-center gap-2">
        {day.parts.map((p, i) => {
          const isDone = partDone(day, p, progress);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onPart(i)}
              title={p.title}
              className={`h-12 min-w-[3rem] px-3 rounded-full font-extrabold shadow inline-flex items-center justify-center gap-1 ${
                i === part ? 'bg-emerald-700 text-white ring-4 ring-emerald-200' : isDone ? 'bg-amber-400 text-white' : 'bg-white text-slate-600'
              }`}
            >
              {isDone ? <Star className="h-5 w-5 fill-white" /> : i + 1}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onPart(day.parts.length)}
          className={`h-12 px-4 rounded-full font-extrabold shadow inline-flex items-center gap-1 ${isReview ? 'bg-emerald-700 text-white ring-4 ring-emerald-200' : reviewKey(day) in progress.quizBest ? 'bg-amber-400 text-white' : 'bg-white text-slate-600'}`}
        >
          <Trophy className="h-5 w-5" /> Review
        </button>
      </nav>

      {isReview ? (
        <Minimisable id="day-review" title="Review quiz">
        <section className="rounded-[2rem] bg-white shadow-xl p-6 md:p-8 border-4 border-violet-200 space-y-4">
          <div className="text-center">
            <p className="text-sm font-extrabold uppercase tracking-wider text-violet-700">Day {day.day} review</p>
            <h2 className="text-3xl font-extrabold">Test yourself on today</h2>
          </div>
          <QuizRun lessonId={reviewKey(day)} questions={day.review} onCorrect={onCorrect} onFinish={onReview} onBack={onHome} />
        </section>
        </Minimisable>
      ) : (
        <PartView
          day={day}
          part={current}
          index={part}
          progress={progress}
          onMemorised={() => onMemorised(memoKey(day, current))}
          onActivity={(best) => onActivity(current.activity.id, best)}
          onNext={() => onPart(part + 1)}
          nextLabel={part + 1 < day.parts.length ? 'Next part' : 'Go to the review'}
        />
      )}

      <div className="flex justify-between gap-2">
        {part > 0 ? <Button variant="outline" className="rounded-full" onClick={() => onPart(part - 1)}><ArrowLeft className="h-4 w-4 mr-1" />Back</Button> : <span />}
        {!isReview && <Button className="rounded-full" onClick={() => onPart(part + 1)}>{part + 1 < day.parts.length ? 'Next part' : 'Review'}<ArrowRight className="h-4 w-4 ml-1" /></Button>}
      </div>

      <p className="text-center text-sm text-muted-foreground">Your teacher’s explanation in class always comes first. Where scholars differ on a detail, follow your teacher.</p>
    </article>
  );
};

export default DayView;
