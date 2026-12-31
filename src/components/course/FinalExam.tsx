import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronRight, Film, Heart, PenLine, RotateCcw, ScrollText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BEFORE_WE_BEGIN, EXAM_DUA, EXAM_PARTS, RAKAH_TOTAL, WRITTEN_MARKS } from '@/content/salah-exam';
import { sumOf } from '@/lib/course/record';
import { waitsForMark, type ExamMark } from '@/lib/students/api';
import { formatDate, scoreLabel } from '@/components/students/progressUi';
import { StarMedal } from './CourseArt';
import type { CourseProps, PageTools } from './CourseFrame';
import { BackButton } from './CoursePanel';
import { ExamMasjid, ExamWindows } from './ExamArt';
import ExamFilm from './ExamFilm';
import { Asked, ExamAsk } from './ExamParts';
import { isAnswered, marksFor, marksOf, type ExamQuestion, type Paper } from './examPaper';
import { Confetti } from './games';
import { Arabic } from './HiddenLine';
import { Listen } from './Listen';
import { Sound, SoundSwitch } from './Sounds';
import { useExam, type ExamPaper, type ExamResult } from './useExam';

// The final examination: six parts to answer, then two rak‘ahs for the teacher.
// The address says which page is open: &play=1 to 6 is a part, ‘answers’ is what to look at again, ‘film’ is the two rak‘ahs.

interface Props extends CourseProps, Pick<PageTools, 'play' | 'open' | 'home' | 'mark'> {
  onCorrect: (key: string, i: number) => void;
  onStars: (stars: number) => void;
}

const GREEN = 'h-12 rounded-full bg-emerald-700 px-6 text-base hover:bg-emerald-800';
const GOLD = 'h-14 rounded-full bg-amber-400 px-8 text-lg font-extrabold text-amber-950 hover:bg-amber-300';

const starsFor = (percent: number) => (percent >= 90 ? 3 : percent >= 75 ? 2 : percent >= 60 ? 1 : 0);

/** A page of the examination, under the masjid. */
const Page = ({ art, above, title, below, children }: { art: ReactNode; above?: string; title: string; below?: ReactNode; children: ReactNode }) => (
  <section className="overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] shadow-xl">
    <header className="bg-emerald-950 text-center text-white">
      <div className="relative h-56 overflow-hidden sm:h-72 md:h-80">{art}</div>
      <div className="relative px-5 pb-6 pt-4">
        <span aria-hidden className="orc-pattern absolute inset-0" />
        <div className="relative">
          {above && <p dir="rtl" lang="ar" className="font-arabic text-2xl leading-[1.7] text-amber-200">{above}</p>}
          <h2 className="font-marcellus text-3xl md:text-4xl">{title}</h2>
          {below}
        </div>
      </div>
    </header>
    <div className="space-y-7 p-5 md:p-8">{children}</div>
  </section>
);

const Half = ({ icon: Icon, title, text, marks, best }: { icon: typeof Film; title: string; text: string; marks: number; best?: number }) => (
  <div className="flex items-center gap-4 rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-sm">
    <StarMedal size="h-14 w-14 sm:h-16 sm:w-16"><Icon className="h-5 w-5 sm:h-6 sm:w-6" /></StarMedal>
    <div className="min-w-0 flex-1">
      <h3 className="font-marcellus text-xl leading-tight text-emerald-950 sm:text-2xl">{title}</h3>
      <p className="text-slate-700">{text}</p>
    </div>
    <p className="shrink-0 text-center font-bold leading-none text-emerald-900"><span className="block text-2xl font-extrabold">{best ?? marks}</span><span className="text-sm">{best === undefined ? 'marks' : `of ${marks}`}</span></p>
  </div>
);

// ---------------------------------------------------------------------------
// Before it starts
// ---------------------------------------------------------------------------

const Start = ({ onBegin }: { onBegin: () => void }) => (
  <Page art={<ExamMasjid lit={0} />} above="الِاخْتِبَارُ النِّهَائِيّ" title="The final examination" below={<p className="mx-auto mt-1 max-w-lg text-white/90">Every part you finish lights a window of the masjid. Your two rak‘ahs open its door.</p>}>
    <div className="grid gap-3 md:grid-cols-2">
      <Half icon={PenLine} title="The questions" text="Six parts to answer" marks={WRITTEN_MARKS} />
      <Half icon={Film} title="My two rak‘ahs" text="On film, for my teacher" marks={RAKAH_TOTAL} />
    </div>
    <section aria-label="Before you begin" className="space-y-3">
      <h3 className="font-marcellus text-2xl text-emerald-950">Before you begin</h3>
      <ul className="space-y-2">
        {BEFORE_WE_BEGIN.map((t) => <li key={t} className="flex gap-3 rounded-2xl bg-emerald-50 px-4 py-3 font-semibold text-slate-900"><Check aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" strokeWidth={3.4} />{t}</li>)}
      </ul>
    </section>
    <section aria-label="A du‘a to begin with" className="rounded-3xl border-[3px] border-amber-300 bg-amber-50 px-4 py-5 text-center md:px-8">
      <p className="font-bold text-amber-800">Ask Allah to make it easy</p>
      <Arabic>{EXAM_DUA.ar}</Arabic>
      <Sound>{EXAM_DUA.tr}</Sound>
      <p className="mb-4 mt-2 text-lg text-slate-800">{EXAM_DUA.en}</p>
      <Listen line={EXAM_DUA} />
      <p className="mt-3 text-sm text-slate-600">{EXAM_DUA.source}</p>
    </section>
    <div className="text-center"><Button size="lg" className={GOLD} onClick={onBegin}>Bismillah, I am ready<ArrowRight className="ml-2 h-5 w-5" /></Button></div>
  </Page>
);

// ---------------------------------------------------------------------------
// While it is being written
// ---------------------------------------------------------------------------

/** All six parts, with what is left in each. */
const Hall = ({ questions, paper, lit, best, onPart, onFinish }: { questions: Paper; paper: ExamPaper; lit: boolean[]; best?: number; onPart: (n: number) => void; onFinish: () => void }) => {
  const next = lit.indexOf(false);
  const windows = lit.filter(Boolean).length;
  return (
    <Page
      art={<ExamMasjid lit={windows} />}
      title="The final examination"
      below={<p className="mt-1 text-white/90">{next < 0 ? 'All six windows are lit. You can still look at your answers again.' : `${windows} of 6 windows are lit.`}{best !== undefined && ` Your best so far: ${best} of ${WRITTEN_MARKS}.`}</p>}
    >
      <ol className="space-y-2.5">
        {EXAM_PARTS.map((p, i) => {
          const [done, all] = [questions[p.id].filter((q) => isAnswered(q, paper.answers[q.id])).length, questions[p.id].length];
          return (
            <li key={p.id}>
              <button type="button" onClick={() => onPart(i + 1)} className={`flex w-full items-center gap-4 rounded-2xl border-[3px] px-3 py-2.5 text-left transition hover:-translate-y-0.5 hover:shadow-md sm:px-4 ${i === next ? 'border-amber-400 bg-amber-50' : 'border-emerald-100 bg-white'}`}>
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-xl font-extrabold ${lit[i] ? 'bg-amber-400 text-amber-950' : 'bg-emerald-800 text-white'}`}>{lit[i] ? <Check aria-label="Finished" className="h-6 w-6" strokeWidth={3.4} /> : i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-marcellus text-xl leading-tight text-emerald-950 sm:text-2xl">{p.title}</span>
                  <span className="block text-sm font-semibold text-slate-700">{lit[i] ? 'Finished' : all === 1 ? 'Ten steps to put in order' : done ? `${done} of ${all} answered` : `${all} questions`} · {p.marks} marks</span>
                </span>
                <ChevronRight aria-hidden className="h-6 w-6 shrink-0 text-amber-600" />
              </button>
            </li>
          );
        })}
      </ol>
      <div className="text-center">
        {next < 0 ? (
          <>
            <Button size="lg" className={GOLD} onClick={onFinish}>Finish and see my marks<ArrowRight className="ml-2 h-5 w-5" /></Button>
            <p className="mt-3 text-slate-700">After this, you cannot change these answers.</p>
          </>
        ) : <Button size="lg" className={GOLD} onClick={() => onPart(next + 1)}>{Object.keys(paper.answers).length ? 'Carry on with' : 'Start'} part {next + 1}<ArrowRight className="ml-2 h-5 w-5" /></Button>}
      </div>
    </Page>
  );
};

/** One part, one question at a time. */
const Part = ({ n, questions, paper, lit, onAnswer, onPart, onHall }: { n: number; questions: Paper; paper: ExamPaper; lit: boolean[]; onAnswer: (id: string, value: string) => void; onPart: (n: number) => void; onHall: () => void }) => {
  const part = EXAM_PARTS[n - 1];
  const list = questions[part.id];
  const isDone = (x: ExamQuestion) => isAnswered(x, paper.answers[x.id]);
  const [at, setAt] = useState(() => Math.max(0, list.findIndex((x) => !isDone(x))));
  const [lookingOver] = useState(() => list.every(isDone)); // it was finished before, and is opened again
  const [ended, setEnded] = useState(false);
  const q = list[at];
  const waiting = [...list.slice(at + 1), ...list.slice(0, at)].find((x) => !isDone(x)); // another question that still has no answer
  const last = at === list.length - 1;
  const ends = lookingOver ? last : !waiting;

  if (ended) {
    const next = lit.indexOf(false);
    return (
      <section role="status" className="overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-emerald-950 text-center text-white shadow-xl">
        <div className="relative h-72 overflow-hidden md:h-[25rem]"><ExamMasjid lit={lit.filter(Boolean).length} justLit /></div>
        <div className="relative space-y-4 p-6 md:p-8">
          <span aria-hidden className="orc-pattern absolute inset-0" />
          <div className="relative space-y-4">
            <div>
              <p className="font-bold text-amber-200">Part {n} is finished</p>
              <h2 className="font-marcellus text-3xl md:text-4xl">{next < 0 ? 'All six windows are lit!' : 'You lit a window!'}</h2>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {next < 0
                ? <Button size="lg" className={GOLD} onClick={onHall}>Look over it and finish<ArrowRight className="ml-2 h-5 w-5" /></Button>
                : <Button size="lg" className={GOLD} onClick={() => onPart(next + 1)}>Part {next + 1}: {EXAM_PARTS[next].title}<ArrowRight className="ml-2 h-5 w-5" /></Button>}
              {next >= 0 && <Button size="lg" variant="ghost" className="h-14 rounded-full px-6 text-base font-bold text-white hover:bg-white/15 hover:text-white" onClick={onHall}>Rest for now</Button>}
            </div>
          </div>
        </div>
      </section>
    );
  }

  const go = () => {
    if (ends) return lookingOver ? onHall() : setEnded(true);
    setAt(last ? list.indexOf(waiting!) : at + 1);
  };
  return (
    <section className="overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] shadow-xl">
      <header className="relative bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 px-5 pb-5 pt-5 text-center text-white">
        <span aria-hidden className="orc-pattern absolute inset-0" />
        <div className="relative">
          <ExamWindows done={lit} now={n - 1} />
          <p className="mt-3 text-sm font-semibold text-amber-200">Part {n} of 6</p>
          <h2 className="font-marcellus text-3xl leading-tight">{part.title}</h2>
          <p className="text-white/90">{part.help}</p>
        </div>
      </header>
      {list.length > 1 && (
        <nav aria-label="Questions" className="flex flex-wrap justify-center gap-1.5 border-b-2 border-amber-200 bg-amber-50 px-3 py-3 sm:gap-2">
          {list.map((x, i) => {
            const done = isDone(x);
            return <button key={x.id} type="button" aria-label={`Question ${i + 1}${done ? ', answered' : ''}`} aria-current={i === at ? 'step' : undefined} onClick={() => setAt(i)} className={`grid h-8 w-8 place-items-center rounded-full border-2 text-sm font-extrabold sm:h-9 sm:w-9 ${done ? 'border-amber-500 bg-amber-400 text-amber-950' : 'border-emerald-200 bg-white text-emerald-900'} ${i === at ? 'ring-[3px] ring-emerald-700' : ''}`}>{i + 1}</button>;
          })}
        </nav>
      )}
      <div key={q.id} className="p-5 motion-safe:animate-in motion-safe:fade-in md:p-8"><ExamAsk q={q} value={paper.answers[q.id] ?? ''} onChange={(value) => onAnswer(q.id, value)} /></div>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-amber-200 bg-amber-50 px-4 py-4 sm:px-5">
        {at > 0 ? <Button variant="outline" size="lg" aria-label="Back" className="h-12 rounded-full px-4 sm:px-6" onClick={() => setAt(at - 1)}><ArrowLeft className="h-5 w-5 sm:mr-1" /><span className="hidden sm:inline">Back</span></Button> : <span />}
        <div className="flex items-center gap-1 sm:gap-3">
          {!isDone(q) && waiting && <button type="button" onClick={() => setAt(list.indexOf(waiting))} className="rounded-full px-3 py-2 text-sm font-bold text-emerald-900 underline underline-offset-4 hover:bg-amber-100">Leave it for later</button>}
          <Button size="lg" disabled={!isDone(q)} className={GREEN} onClick={go}>{ends ? <>{lookingOver ? 'Done' : `Finish part ${n}`}<Check className="ml-1 h-5 w-5" /></> : <>Next<ArrowRight className="ml-1 h-5 w-5" /></>}</Button>
        </div>
      </footer>
    </section>
  );
};

// ---------------------------------------------------------------------------
// Afterwards
// ---------------------------------------------------------------------------

const Bars = ({ marks }: { marks: Record<string, number> }) => (
  <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
    {EXAM_PARTS.map((p) => (
      <li key={p.id}>
        <p className="flex items-baseline justify-between gap-3 font-semibold text-slate-900"><span>{p.title}</span><b className="whitespace-nowrap">{marks[p.id] ?? 0} of {p.marks}</b></p>
        <span aria-hidden className="mt-1 block h-3 overflow-hidden rounded-full bg-emerald-100"><span className="block h-full rounded-full bg-amber-400" style={{ width: `${((marks[p.id] ?? 0) / p.marks) * 100}%` }} /></span>
      </li>
    ))}
  </ul>
);

const PRAISE: Record<string, string> = { Excellent: 'Excellent, masha’Allah!', 'Very good': 'Very good, masha’Allah!', Good: 'Good work!' };

const Result = ({ result, now, teacher, celebrate, onAnswers, onFilm, onAgain }: { result: ExamResult; now?: Record<string, number>; teacher: ExamMark | null; celebrate: boolean; onAnswers?: () => void; onFilm: () => void; onAgain: () => void }) => {
  const best = sumOf(result.marks);
  const latest = now && sumOf(now) < best ? sumOf(now) : undefined;
  const whole = teacher ? best + teacher.marks : undefined;
  const label = scoreLabel(whole ?? best * 2);
  const sent = result.way === 'class' ? 'You will pray them in front of your teacher in class.' : `You sent your film on ${formatDate(result.prayed)}. Your teacher will watch it and give you your marks.`;
  const said = teacher
    ? `${teacher.teacher || 'Your teacher'} watched you pray${teacher.on ? ` on ${formatDate(teacher.on)}` : ''}.${waitsForMark(result, teacher) ? ` ${sent}` : ''}`
    : result.prayed ? sent : 'Now show your salah. Film yourself praying two rak‘ahs, and send the film to your teacher. It opens the door of the masjid.';
  return (
    <Page
      art={<><ExamMasjid lit={6} open={Boolean(result.prayed || teacher)} />{celebrate && <Confetti burst={1} />}</>}
      title={whole === undefined ? `${best} of ${WRITTEN_MARKS}` : `${whole} of ${WRITTEN_MARKS + RAKAH_TOTAL}`}
      below={<p className="mt-1 text-lg font-bold text-amber-200">{PRAISE[label] ?? 'You finished it. Practise a little more, then try again.'}</p>}
    >
      <section aria-label="My two rak‘ahs" className="overflow-hidden rounded-3xl border-[3px] border-amber-300 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 p-5 text-white md:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <StarMedal size="h-20 w-20">{teacher ? <b className="text-2xl">{teacher.marks}</b> : <Film className="h-7 w-7" />}</StarMedal>
          <div className="min-w-0 flex-1 basis-56">
            <h3 className="font-marcellus text-2xl md:text-3xl">{teacher ? `Two rak‘ahs: ${teacher.marks} of ${RAKAH_TOTAL}` : 'My two rak‘ahs'}</h3>
            <p className="text-emerald-50">{said}</p>
          </div>
          {teacher?.comment && <p className="order-1 basis-full whitespace-pre-line rounded-2xl bg-white/10 px-4 py-3 text-lg sm:order-2">{teacher.comment}</p>}
          {teacher?.marks !== RAKAH_TOTAL && <Button size="lg" className={`order-2 w-full sm:order-1 sm:w-auto ${result.prayed || teacher ? 'h-12 rounded-full border-2 border-amber-300 bg-transparent px-6 text-base font-bold text-white hover:bg-white/15' : GOLD}`} onClick={onFilm}>{teacher ? 'Film them again' : result.prayed ? 'Open it again' : 'Film my two rak‘ahs'}<ArrowRight className="ml-2 h-5 w-5" /></Button>}
        </div>
      </section>
      <section aria-label="The questions" className="space-y-4">
        <h3 className="font-marcellus text-2xl text-emerald-950">The questions: {best} of {WRITTEN_MARKS}</h3>
        {latest !== undefined && <p className="rounded-2xl bg-sky-50 px-4 py-3 text-sky-950">This time you had {latest}. Your best is still {best}.</p>}
        <Bars marks={result.marks} />
        <div className="flex flex-wrap gap-3 pt-2">
          {onAnswers && <Button size="lg" className={GREEN} onClick={onAnswers}><ScrollText className="mr-2 h-5 w-5" />Look at my answers</Button>}
          <Button size="lg" variant="outline" className="h-12 rounded-full" onClick={onAgain}><RotateCcw className="mr-2 h-5 w-5" />Take it again</Button>
        </div>
        <p className="text-slate-700">You get new questions each time, and your best marks are the ones that count.</p>
      </section>
    </Page>
  );
};

/** What was not right, with the right answer, and where to learn it again. */
const Answers = ({ questions, paper, open }: { questions: Paper; paper: ExamPaper; open: Props['open'] }) => {
  const missed = (q: ExamQuestion) => marksFor(q, paper.answers[q.id]) < (q.part === 'order' ? q.options.length : 1);
  const nameOf = (q: ExamQuestion, id: string) => q.options.find((o) => o.id === id)?.text ?? id;
  const again = [...new Map(EXAM_PARTS.flatMap((p) => questions[p.id]).filter(missed).map((q) => [q.learn.name, q.learn])).values()];
  return (
    <section className="overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] shadow-xl">
      <header className="relative bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 px-5 py-6 text-center text-white">
        <span aria-hidden className="orc-pattern absolute inset-0" />
        <div className="relative"><h2 className="font-marcellus text-3xl">{again.length ? 'What to look at again' : 'Every answer was right'}</h2><p className="text-white/90">{again.length ? 'Every mistake shows you what to learn next.' : 'Masha’Allah! Thank Allah for what He has taught you.'}</p></div>
      </header>
      <div className="space-y-7 p-5 md:p-8">
        {EXAM_PARTS.map((p, i) => {
          const wrong = questions[p.id].filter(missed);
          return (
            <section key={p.id} aria-label={p.title} className="space-y-3">
              <h3 className="flex items-center gap-3 font-marcellus text-2xl text-emerald-950"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-800 font-sans text-base font-extrabold text-white">{i + 1}</span>{p.title}</h3>
              {!wrong.length && <p className="flex items-center gap-2 font-bold text-emerald-800"><Check aria-hidden className="h-5 w-5" strokeWidth={3.4} />All right</p>}
              {wrong.map((q) => (
                <div key={q.id} className="rounded-3xl border-2 border-amber-200 bg-white p-4 text-center">
                  <Asked q={q} done />
                  {q.part === 'order'
                    ? <ol className="grid gap-x-6 gap-y-1.5 text-left sm:grid-cols-2">{q.right.split(' ').map((id, n) => <li key={id} className="flex items-center gap-3 font-semibold text-slate-900"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-400 font-extrabold text-amber-950">{n + 1}</span>{nameOf(q, id)}</li>)}</ol>
                    : q.part !== 'words' && <p className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-emerald-100 px-4 py-2 text-left font-bold text-emerald-950"><Check aria-label="The right answer" className="h-5 w-5 shrink-0 text-emerald-700" strokeWidth={3.4} /><span className={q.part === 'kind' ? 'capitalize' : ''}>{nameOf(q, q.right)}</span></p>}
                </div>
              ))}
            </section>
          );
        })}
        {again.length > 0 && (
          <section aria-label="Learn it again" className="space-y-3 rounded-3xl bg-emerald-50 p-5">
            <h3 className="font-marcellus text-2xl text-emerald-950">Learn it again</h3>
            <div className="flex flex-wrap gap-2">{again.map(({ name, to }) => <Button key={name} variant="outline" className="h-11 rounded-full border-2 border-emerald-300 bg-white font-bold text-emerald-900" onClick={() => open(to)}>{name}<ArrowRight className="ml-1.5 h-4 w-4" /></Button>)}</div>
          </section>
        )}
      </div>
    </section>
  );
};

// ---------------------------------------------------------------------------

const FinalExam = ({ progressKey, studentName, isAdmin, findMark, play, open, home, mark, onCorrect, onStars }: Props) => {
  const { result, paper, stage, questions, lit, begin, answer, finish, prayed } = useExam(progressKey);
  const [teacher, setTeacher] = useState<ExamMark | null>(null);
  const [celebrate, setCelebrate] = useState(false); // only when something has just been finished
  useEffect(() => {
    let left = false;
    if (findMark) findMark().then((m) => { if (!left) setTeacher(m); }).catch(() => undefined); // without the internet it shows the next time
    return () => { left = true; };
  }, [findMark]);

  const go = (to?: string) => open({ part: 'final', play: to });
  const n = Number(play);
  const written = stage !== 'new' && stage !== 'writing';
  // The questions of a paper can change with the course. Then the old answers no longer belong to them, and only the marks are shown.
  const kept = paper.finished && EXAM_PARTS.every((p) => questions[p.id].every((q) => isAnswered(q, paper.answers[q.id])));

  const end = () => {
    const marks = marksOf(questions, paper.answers);
    EXAM_PARTS.flatMap((p) => questions[p.id]).forEach((q) => { if (q.bank && marksFor(q, paper.answers[q.id])) onCorrect(...q.bank); });
    onStars(starsFor(sumOf(marks) * 2));
    mark('lesson');
    finish(marks);
    setCelebrate(sumOf(marks) * 2 >= 60);
    window.scrollTo({ top: 0 });
  };

  const page = () => {
    if (play === 'film' && (written || isAdmin)) return <ExamFilm name={studentName} marks={written ? sumOf(result.marks) : undefined} result={result} ticks={paper.answers} onTick={answer} onSent={(way) => { prayed(way); mark('salah'); setCelebrate(way === 'film'); go(); window.scrollTo({ top: 0 }); }} />;
    if (play === 'answers' && kept) return <Answers questions={questions} paper={paper} open={open} />;
    if (stage === 'writing' && n >= 1 && n <= 6) return <Part key={n} n={n} questions={questions} paper={paper} lit={lit} onAnswer={answer} onPart={(to) => go(`${to}`)} onHall={() => go()} />;
    if (stage === 'writing') return <Hall questions={questions} paper={paper} lit={lit} best={result.tries ? sumOf(result.marks) : undefined} onPart={(to) => go(`${to}`)} onFinish={end} />;
    if (stage === 'new') return <Start onBegin={() => { begin(); go('1'); }} />;
    return <Result result={result} now={kept ? marksOf(questions, paper.answers) : undefined} teacher={teacher} celebrate={celebrate} onAnswers={kept ? () => go('answers') : undefined} onFilm={() => go('film')} onAgain={() => { begin(); go('1'); }} />;
  };
  const inside = play !== undefined && (stage === 'writing' ? n >= 1 : true) && stage !== 'new';

  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <BackButton onClick={inside ? () => go() : home}>{inside ? 'The examination' : 'The course'}</BackButton>
        {stage === 'writing' && (n === 3 || n === 5) && <SoundSwitch />}
      </div>
      {page()}
      {isAdmin && play !== 'film' && (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-white px-5 py-3 text-slate-800 shadow"><Heart aria-hidden className="h-5 w-5 text-amber-600" /><span className="flex-1 basis-60"><b>Teacher view.</b> A student gets here after the last topic, and sees the film page after the six parts.</span><Button variant="outline" className="rounded-full" onClick={() => go('film')}>See the film page</Button></p>
      )}
    </article>
  );
};

export default FinalExam;
