import { useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpen, Brain, Check, Hammer, Headphones, Layers, ScrollText, Shuffle, Sparkles, Trophy,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { CourseModule, Lesson } from '@/content/course-january-2027';
import { QuizRun, shuffled } from './games';
import type { GameProgress } from './useCourseProgress';

// ---------------------------------------------------------------------------
// Week 1 · Day 1 pilot: the same lesson (the Hadith of Jibril) taught through
// seven short steps, the way a single line is taught in a Tajweed app — Matn,
// Learn, Words, Memorise, Flash Card, Build, Five Questions. Trilingual
// (Arabic / English / Oromo) like the centre's own classroom charts.
//
// The Oromo lines below are a first-pass translation for the pilot. Please
// have a teacher confirm the wording before it goes out to students, the
// same as the rest of this file's content.
// ---------------------------------------------------------------------------

const MATN = {
  arabic: 'فَإِنَّهُ جِبْرِيلُ أَتَاكُمْ يُعَلِّمُكُمْ دِينَكُمْ',
  english: 'That was Jibril. He came to teach you your religion.',
  oromo: 'Kun Jibriil ture. Inni amantaa keessan isin barsiisuuf isinitti dhufe.',
  source: 'Sahih Muslim 8 · an-Nawawi’s Forty Hadith 2',
};

const WORDS: { arabic: string; translit: string; english: string; oromo: string }[] = [
  { arabic: 'جِبْرِيلُ', translit: 'Jibril', english: 'Jibril (the angel)', oromo: 'Jibriil (Malaaykaa)' },
  { arabic: 'أَتَاكُمْ', translit: 'atakum', english: 'came to you', oromo: 'isinitti dhufe' },
  { arabic: 'يُعَلِّمُكُمْ', translit: 'yu‘allimukum', english: 'teaching you', oromo: 'isin barsiisaa' },
  { arabic: 'دِينَكُمْ', translit: 'dinakum', english: 'your religion', oromo: 'amantaa keessan' },
];

const BUILD_WORDS = ['فَإِنَّهُ', 'جِبْرِيلُ', 'أَتَاكُمْ', 'يُعَلِّمُكُمْ', 'دِينَكُمْ'];

type StepKey = 'matn' | 'learn' | 'words' | 'memorise' | 'flashcard' | 'build' | 'quiz';

const STEPS: { key: StepKey; label: string; icon: LucideIcon }[] = [
  { key: 'matn', label: 'Matn', icon: Headphones },
  { key: 'learn', label: 'Learn', icon: BookOpen },
  { key: 'words', label: 'Words', icon: Layers },
  { key: 'memorise', label: 'Memorise', icon: Brain },
  { key: 'flashcard', label: 'Flash Card', icon: Sparkles },
  { key: 'build', label: 'Build', icon: Hammer },
  { key: 'quiz', label: 'Five Questions', icon: Trophy },
];

const Panel = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-[2rem] bg-white shadow-xl p-6 md:p-8 space-y-5">{children}</div>
);

const MatnStep = () => (
  <Panel>
    <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Week 1 · Day 1 · Matn</p>
    <div className="rounded-3xl border-2 border-emerald-100 bg-emerald-50/60 p-5 md:p-6 space-y-4 text-center">
      <p dir="rtl" lang="ar" className="font-arabic text-3xl md:text-4xl leading-[2.2] text-foreground">{MATN.arabic}</p>
      <p className="text-lg text-foreground/90">“{MATN.english}”</p>
      <p className="text-lg text-emerald-800" lang="om">“{MATN.oromo}”</p>
      <p className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1.5">
        <ScrollText className="h-3.5 w-3.5 shrink-0" />{MATN.source}
      </p>
    </div>
    <p className="text-sm text-muted-foreground">Listen to your teacher say this line first, then repeat it together as a class.</p>
  </Panel>
);

const LearnStep = ({ lesson }: { lesson: Lesson }) => (
  <Panel>
    <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Learn</p>
    <h3 className="text-2xl font-extrabold">{lesson.title}</h3>
    <p className="text-lg text-muted-foreground">{lesson.summary}</p>
    <ul className="space-y-3">
      {lesson.points.map((p) => (
        <li key={p} className="flex gap-3 leading-relaxed text-lg">
          <Check className="h-5 w-5 text-emerald-600 mt-1 shrink-0" /><span>{p}</span>
        </li>
      ))}
    </ul>
  </Panel>
);

const WordsStep = () => (
  <Panel>
    <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Words in this line</p>
    <div className="grid sm:grid-cols-2 gap-3">
      {WORDS.map((w) => (
        <div key={w.arabic} className="rounded-2xl bg-slate-50 p-4 space-y-1">
          <p dir="rtl" lang="ar" className="font-arabic text-2xl">{w.arabic}</p>
          <p className="text-sm text-muted-foreground italic">{w.translit}</p>
          <p className="font-semibold">{w.english}</p>
          <p className="text-emerald-800" lang="om">{w.oromo}</p>
        </div>
      ))}
    </div>
  </Panel>
);

const MemoriseStep = () => {
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const chunks = [
    { arabic: 'فَإِنَّهُ جِبْرِيلُ أَتَاكُمْ', hint: 'That was Jibril, he came to you' },
    { arabic: 'يُعَلِّمُكُمْ دِينَكُمْ', hint: 'teaching you your religion' },
  ];
  return (
    <Panel>
      <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Memorise</p>
      <p className="text-muted-foreground">Cover each part, say it from memory, then tap to check.</p>
      <div className="space-y-3">
        {chunks.map((c, i) => (
          <button
            key={c.arabic}
            type="button"
            onClick={() => setRevealed((prev) => { const n = new Set(prev); if (n.has(i)) n.delete(i); else n.add(i); return n; })}
            className="w-full text-center rounded-2xl bg-emerald-50 hover:bg-emerald-100 transition p-5"
          >
            <p dir="rtl" lang="ar" className="font-arabic text-2xl md:text-3xl">{c.arabic}</p>
            {revealed.has(i) && <p className="text-sm text-emerald-800 mt-2">{c.hint}</p>}
          </button>
        ))}
      </div>
    </Panel>
  );
};

const FlashCardStep = () => {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const w = WORDS[i];
  const next = () => { setFlipped(false); setI((v) => (v + 1) % WORDS.length); };
  return (
    <Panel>
      <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Flash Card {i + 1} of {WORDS.length}</p>
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="w-full rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white p-10 text-center shadow-lg min-h-[180px] grid place-items-center"
      >
        {flipped ? (
          <div className="space-y-1">
            <p className="text-2xl font-extrabold">{w.english}</p>
            <p className="text-white/85" lang="om">{w.oromo}</p>
          </div>
        ) : (
          <p dir="rtl" lang="ar" className="font-arabic text-4xl">{w.arabic}</p>
        )}
      </button>
      <p className="text-center text-sm text-muted-foreground">Tap the card to flip it.</p>
      <div className="flex justify-center">
        <Button className="rounded-full" onClick={next}>Next card<ArrowRight className="h-4 w-4 ml-1" /></Button>
      </div>
    </Panel>
  );
};

const BuildStep = () => {
  const tiles = useMemo(() => shuffled(BUILD_WORDS.map((w, idx) => ({ w, idx })), 'day1-build'), []);
  const [picked, setPicked] = useState<number[]>([]);
  const done = picked.length === BUILD_WORDS.length;
  const correct = done && picked.every((idx, pos) => idx === pos);
  const pick = (idx: number) => { if (!picked.includes(idx)) setPicked((p) => [...p, idx]); };
  const reset = () => setPicked([]);
  return (
    <Panel>
      <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Build the line</p>
      <p className="text-muted-foreground">Tap the words in the right order to build the line.</p>
      <div dir="rtl" className="min-h-[4rem] rounded-2xl bg-slate-50 p-4 flex flex-wrap gap-2 justify-end">
        {picked.map((idx) => (
          <span key={idx} className="font-arabic text-2xl rounded-xl bg-emerald-100 px-3 py-1">{BUILD_WORDS[idx]}</span>
        ))}
      </div>
      <div dir="rtl" className="flex flex-wrap gap-2 justify-end">
        {tiles.map(({ w, idx }) => (
          <button
            key={idx}
            type="button"
            disabled={picked.includes(idx)}
            onClick={() => pick(idx)}
            className="font-arabic text-2xl rounded-xl bg-white shadow px-3 py-1 disabled:opacity-30"
          >
            {w}
          </button>
        ))}
      </div>
      {done && (
        <div className={`rounded-2xl p-4 flex items-center justify-between gap-3 ${correct ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
          <p className="font-bold">{correct ? 'Masha’Allah, that’s right!' : 'Not quite the right order yet.'}</p>
          <Button size="sm" variant="outline" className="rounded-full" onClick={reset}><Shuffle className="h-4 w-4 mr-1" />Try again</Button>
        </div>
      )}
    </Panel>
  );
};

interface Props {
  module: CourseModule;
  lesson: Lesson;
  progress: GameProgress;
  onCorrect: (i: number) => void;
  onQuizDone: (stars: number) => void;
  onSetDone: (v: boolean) => void;
  onHome: () => void;
}

const DayOneLesson = ({ module, lesson, progress, onCorrect, onQuizDone, onSetDone, onHome }: Props) => {
  const [step, setStep] = useState<StepKey>('matn');
  const [passed, setPassed] = useState<Set<StepKey>>(new Set());
  const index = STEPS.findIndex((s) => s.key === step);
  const isDone = progress.done.includes(lesson.id);

  const advance = () => {
    setPassed((p) => new Set(p).add(step));
    if (step === 'quiz') { onSetDone(true); onHome(); return; }
    setStep(STEPS[index + 1].key);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <button type="button" onClick={onHome} className="inline-flex items-center gap-2 rounded-full bg-white shadow px-4 py-2 text-sm font-bold text-emerald-700 hover:shadow-md">
        <ArrowLeft className="h-4 w-4" /> Back to my map
      </button>

      <header className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 text-white p-6 md:p-8 shadow-xl">
        <p className="text-amber-300 text-sm font-bold tracking-wide">{module.title} · Week 1 · Day 1</p>
        <h2 className="text-2xl md:text-3xl font-extrabold mt-1">{lesson.title}</h2>
        {isDone && <span className="inline-flex items-center gap-1 mt-2 rounded-full bg-white text-emerald-800 px-3 py-1 text-xs font-bold"><Check className="h-3 w-3" />Finished</span>}
      </header>

      <div className="grid lg:grid-cols-[200px_1fr] gap-6 items-start">
        <nav className="space-y-1 lg:sticky lg:top-24">
          {STEPS.map((s, i) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setStep(s.key)}
              className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                step === s.key ? 'bg-emerald-100 text-emerald-800' : passed.has(s.key) ? 'text-emerald-700' : 'text-foreground/70 hover:bg-muted'
              }`}
            >
              <span className="w-5 text-xs text-muted-foreground">{i + 1}.</span>
              <s.icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 text-left">{s.label}</span>
              {passed.has(s.key) && <Check className="h-4 w-4 text-emerald-600" />}
            </button>
          ))}
        </nav>

        <div className="min-w-0 space-y-4">
          {step === 'matn' && <MatnStep />}
          {step === 'learn' && <LearnStep lesson={lesson} />}
          {step === 'words' && <WordsStep />}
          {step === 'memorise' && <MemoriseStep />}
          {step === 'flashcard' && <FlashCardStep />}
          {step === 'build' && <BuildStep />}
          {step === 'quiz' && (
            <Panel>
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Five Questions</p>
              <QuizRun
                lessonId={lesson.id}
                questions={lesson.quiz}
                onCorrect={onCorrect}
                onFinish={onQuizDone}
                onBack={onHome}
              />
            </Panel>
          )}

          {step !== 'quiz' && (
            <div className="flex justify-end">
              <Button className="rounded-full" onClick={advance}>Next step<ArrowRight className="h-4 w-4 ml-1" /></Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DayOneLesson;
