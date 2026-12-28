import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpen, Brain, Check, Hammer, Headphones, Layers, Lock, ScrollText, Shuffle, Sparkles, Trophy,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { COURSE, type CourseModule, type Lesson } from '@/content/course-january-2027';
import { QuizRun, shuffled } from './games';
import { Listen } from './Listen';
import type { GameProgress } from './useCourseProgress';

// ---------------------------------------------------------------------------
// Week/Day pilot: a lesson taught through seven short steps, the way a single
// line is taught in a Tajweed app — Matn, Learn, Words, Memorise, Flash Card,
// Build, Five Questions. The Matn line is shown trilingually (Arabic, English
// and an Oromo translation), like the centre's own classroom charts.
//
// Covers the ten lessons of the two live workshop topics (Maratib ad-Din,
// week 1; Sifat Salat an-Nabi, week 2). The Oromo lines are a first-pass
// translation for the pilot. Please have a teacher confirm the wording
// before it goes out to students, the same as the rest of this file's
// content.
// ---------------------------------------------------------------------------

interface Word { arabic: string; translit: string; english: string; oromo: string }
interface StepContent { arabic: string; english: string; oromo: string; source: string; audio?: string; words: Word[] }

const CONTENT: Record<string, StepContent> = {
  'maratib-1': {
    arabic: 'فَإِنَّهُ جِبْرِيلُ أَتَاكُمْ يُعَلِّمُكُمْ دِينَكُمْ',
    english: 'That was Jibril. He came to teach you your religion.',
    oromo: 'Kun Jibriil ture. Inni amantaa keessan isin barsiisuuf isinitti dhufe.',
    source: 'Sahih Muslim 8 · an-Nawawi’s Forty Hadith 2',
    words: [
      { arabic: 'جِبْرِيلُ', translit: 'Jibril', english: 'Jibril (the angel)', oromo: 'Jibriil (Malaaykaa)' },
      { arabic: 'أَتَاكُمْ', translit: 'atakum', english: 'came to you', oromo: 'isinitti dhufe' },
      { arabic: 'يُعَلِّمُكُمْ', translit: 'yu‘allimukum', english: 'teaching you', oromo: 'isin barsiisaa' },
      { arabic: 'دِينَكُمْ', translit: 'dinakum', english: 'your religion', oromo: 'amantaa keessan' },
    ],
  },
  'maratib-2': {
    arabic: 'بُنِيَ الإِسْلَامُ عَلَى خَمْسٍ',
    english: 'Islam is built on five.',
    oromo: 'Islaamni waan shanitti ijaarame.',
    source: 'Sahih al-Bukhari 8 · Sahih Muslim 16',
    words: [
      { arabic: 'الإِسْلَامُ', translit: 'al-Islam', english: 'Islam', oromo: 'Islaama' },
      { arabic: 'بُنِيَ', translit: 'buniya', english: 'is built', oromo: 'ijaarame' },
      { arabic: 'خَمْسٍ', translit: 'khamsin', english: 'five', oromo: 'shan' },
    ],
  },
  'maratib-3': {
    arabic: 'أَنْ تُؤْمِنَ بِاللَّهِ وَمَلَائِكَتِهِ',
    english: 'That you believe in Allah and His angels.',
    oromo: 'Akka Rabbii fi Malaaykota Isaatti amantu.',
    source: 'Sahih Muslim 8',
    words: [
      { arabic: 'تُؤْمِنَ', translit: 'tu’mina', english: 'you believe', oromo: 'amantu' },
      { arabic: 'بِاللَّهِ', translit: 'billah', english: 'in Allah', oromo: 'Rabbitti' },
      { arabic: 'مَلَائِكَتِهِ', translit: 'mala’ikatihi', english: 'His angels', oromo: 'Malaaykota Isaa' },
    ],
  },
  'maratib-4': {
    arabic: 'أَنْ تَعْبُدَ اللَّهَ كَأَنَّكَ تَرَاهُ، فَإِنْ لَمْ تَكُنْ تَرَاهُ فَإِنَّهُ يَرَاكَ',
    english: 'That you worship Allah as though you see Him, and if you do not see Him, then indeed He sees you.',
    oromo: 'Akka waan Rabbiin argituutti Isa gabbaruu kee; yoo isa arguu baatteyyuu, dhugumatti Inni si arga.',
    source: 'Sahih Muslim 8 · Sahih al-Bukhari 50',
    words: [
      { arabic: 'تَعْبُدَ', translit: 'ta‘buda', english: 'you worship', oromo: 'gabbaruu' },
      { arabic: 'تَرَاهُ', translit: 'tarahu', english: 'you see Him', oromo: 'isa argitu' },
      { arabic: 'يَرَاكَ', translit: 'yaraka', english: 'He sees you', oromo: 'si arga' },
    ],
  },
  'salah-1': {
    arabic: 'لَا تُقْبَلُ صَلَاةُ مَنْ أَحْدَثَ حَتَّى يَتَوَضَّأَ',
    english: 'The prayer of a person who has broken their wudu is not accepted until they make wudu.',
    oromo: 'Salaanni nama wudoo\'a cabse hanga wudoo\'u gaheetti hin fudhatamu.',
    source: 'Sahih al-Bukhari 135 · Sahih Muslim 225',
    words: [
      { arabic: 'صَلَاةُ', translit: 'salah', english: 'prayer', oromo: 'salaata' },
      { arabic: 'تُقْبَلُ', translit: 'tuqbalu', english: 'is accepted', oromo: 'ni fudhatama' },
      { arabic: 'يَتَوَضَّأَ', translit: 'yatawadda’a', english: 'makes wudu', oromo: 'wudoo\'u' },
    ],
  },
  'salah-2': {
    arabic: 'لَا صَلَاةَ لِمَنْ لَمْ يَقْرَأْ بِفَاتِحَةِ الْكِتَابِ',
    english: 'There is no prayer for the one who does not recite the Opening of the Book (al-Fatihah).',
    oromo: 'Nama Suuraa Faatixaa hin dubbifneef salaanni hin jiru.',
    source: 'Sahih al-Bukhari 756 · Sahih Muslim 394',
    words: [
      { arabic: 'صَلَاةَ', translit: 'salah', english: 'prayer', oromo: 'salaata' },
      { arabic: 'يَقْرَأْ', translit: 'yaqra’', english: 'recites', oromo: 'dubbisu' },
      { arabic: 'فَاتِحَةِ الْكِتَابِ', translit: 'Fatihat al-Kitab', english: 'the Opening of the Book', oromo: 'Suuraa Faatixaa' },
    ],
  },
  'salah-3': {
    arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
    english: 'Glory be to my Lord, the Most Great.',
    oromo: 'Ulfinni kan Gooftaa koo isa guddaa ti.',
    source: 'Hudhayfah · Sahih Muslim 772 (said in ruku‘) · Hisnul Muslim',
    audio: 'ruku',
    words: [
      { arabic: 'سُبْحَانَ', translit: 'subhana', english: 'Glory be to', oromo: 'Ulfinni' },
      { arabic: 'رَبِّيَ', translit: 'rabbiya', english: 'my Lord', oromo: 'Gooftaa koo' },
      { arabic: 'الْعَظِيمِ', translit: 'al-‘adhim', english: 'the Most Great', oromo: 'isa guddaa' },
    ],
  },
  'salah-4': {
    arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلَى',
    english: 'Glory be to my Lord, the Most High.',
    oromo: 'Ulfinni kan Gooftaa koo isa ol ta\'e dha.',
    source: 'Hudhayfah · Sahih Muslim 772 (said in sujud) · Hisnul Muslim',
    audio: 'sujud',
    words: [
      { arabic: 'سُبْحَانَ', translit: 'subhana', english: 'Glory be to', oromo: 'Ulfinni' },
      { arabic: 'رَبِّيَ', translit: 'rabbiya', english: 'my Lord', oromo: 'Gooftaa koo' },
      { arabic: 'الْأَعْلَى', translit: 'al-a‘la', english: 'the Most High', oromo: 'isa ol ta\'e' },
    ],
  },
  'salah-5': {
    arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ',
    english: 'Peace be upon you and the mercy of Allah.',
    oromo: 'Nagaa fi rahmanni Rabbii isin irra haa jiraatu.',
    source: 'Ibn Mas‘ud · Sunan Abi Dawud 996 · Jami‘ at-Tirmidhi 295',
    words: [
      { arabic: 'السَّلَامُ', translit: 'as-salamu', english: 'peace', oromo: 'nagaa' },
      { arabic: 'عَلَيْكُمْ', translit: 'alaykum', english: 'upon you', oromo: 'isin irratti' },
      { arabic: 'رَحْمَةُ اللَّهِ', translit: 'rahmatullah', english: 'the mercy of Allah', oromo: 'rahmata Rabbii' },
    ],
  },
  'salah-6': {
    arabic: 'ارْجِعْ فَصَلِّ فَإِنَّكَ لَمْ تُصَلِّ',
    english: 'Go back and pray, for you have not prayed.',
    oromo: 'Deebi\'ii salaati; ati salaatuu hin goone.',
    source: 'Abu Hurayrah · Sahih al-Bukhari 757 · Sahih Muslim 397',
    words: [
      { arabic: 'ارْجِعْ', translit: 'irji‘', english: 'go back', oromo: 'deebi\'i' },
      { arabic: 'فَصَلِّ', translit: 'fasalli', english: 'and pray', oromo: 'salaati' },
      { arabic: 'تُصَلِّ', translit: 'tusalli', english: 'you prayed', oromo: 'salaatte' },
    ],
  },
};

export const STEP_LESSON_IDS = Object.keys(CONTENT);

const stopLabel = (module: CourseModule, lesson: Lesson) => `Lesson ${module.lessons.indexOf(lesson) + 1}`;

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

const MatnStep = ({ content, dayLabel }: { content: StepContent; dayLabel: string | null }) => (
  <Panel>
    <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">{dayLabel ? `${dayLabel} · Matn` : 'Matn'}</p>
    <div className="rounded-3xl border-2 border-emerald-100 bg-emerald-50/60 p-5 md:p-6 space-y-4 text-center">
      <p dir="rtl" lang="ar" className="font-arabic text-3xl md:text-4xl leading-[2.2] md:leading-[2.2] text-foreground">{content.arabic}</p>
      <Listen line={{ ar: content.arabic, audio: content.audio }} />
      <p className="text-lg text-foreground/90">“{content.english}”</p>
      <p className="text-lg text-emerald-800" lang="om">“{content.oromo}”</p>
      <p className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1.5">
        <ScrollText className="h-3.5 w-3.5 shrink-0" />{content.source}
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

const WordsStep = ({ words }: { words: Word[] }) => (
  <Panel>
    <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Words in this line</p>
    <div className="grid sm:grid-cols-2 gap-3">
      {words.map((w) => (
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

const MemoriseStep = ({ content, onComplete }: { content: StepContent; onComplete: (done: boolean) => void }) => {
  const [revealed, setRevealed] = useState(false);
  useEffect(() => { onComplete(revealed); }, [revealed, onComplete]);
  return (
    <Panel>
      <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Memorise</p>
      <p className="text-muted-foreground">Cover the line, say it from memory, then tap to check.</p>
      <button
        type="button"
        onClick={() => setRevealed((r) => !r)}
        className="w-full text-center rounded-2xl bg-emerald-50 hover:bg-emerald-100 transition p-6"
      >
        <p dir="rtl" lang="ar" className="font-arabic text-2xl md:text-3xl leading-[1.8] md:leading-[1.8]">{content.arabic}</p>
        {revealed && (
          <div className="mt-3 space-y-1">
            <p className="text-sm text-emerald-800">{content.english}</p>
            <p className="text-sm text-emerald-800" lang="om">{content.oromo}</p>
          </div>
        )}
      </button>
    </Panel>
  );
};

const FlashCardStep = ({ words, onComplete }: { words: Word[]; onComplete: (done: boolean) => void }) => {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [seen, setSeen] = useState<Set<number>>(new Set([0]));
  const w = words[i];
  const next = () => { setFlipped(false); setI((v) => (v + 1) % words.length); setSeen((s) => new Set(s).add((i + 1) % words.length)); };
  useEffect(() => { onComplete(seen.size >= words.length); }, [seen, words.length, onComplete]);
  return (
    <Panel>
      <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Flash Card {i + 1} of {words.length}</p>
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

const BuildStep = ({ content, lessonId, onComplete }: { content: StepContent; lessonId: string; onComplete: (done: boolean) => void }) => {
  const buildWords = useMemo(() => content.arabic.split(' '), [content.arabic]);
  const tiles = useMemo(() => shuffled(buildWords.map((w, idx) => ({ w, idx })), `${lessonId}-build`), [buildWords, lessonId]);
  const [picked, setPicked] = useState<number[]>([]);
  const done = picked.length === buildWords.length;
  const correct = done && picked.every((idx, pos) => idx === pos);
  const pick = (idx: number) => { if (!picked.includes(idx)) setPicked((p) => [...p, idx]); };
  const reset = () => setPicked([]);
  useEffect(() => { onComplete(correct); }, [correct, onComplete]);
  return (
    <Panel key={lessonId}>
      <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Build the line</p>
      <p className="text-muted-foreground">Tap the words in the right order to build the line.</p>
      <div dir="rtl" className="min-h-[4rem] rounded-2xl bg-slate-50 p-4 flex flex-wrap gap-2 justify-end">
        {picked.map((idx) => (
          <span key={idx} className="font-arabic text-2xl rounded-xl bg-emerald-100 px-3 py-1">{buildWords[idx]}</span>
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

// Steps with an actual task to do, which must be done before "Next step" unlocks.
const NEEDS_COMPLETION = new Set<StepKey>(['memorise', 'flashcard', 'build']);

const StepLesson = ({ module, lesson, progress, onCorrect, onQuizDone, onSetDone, onHome }: Props) => {
  const [step, setStep] = useState<StepKey>('matn');
  const [passed, setPassed] = useState<Set<StepKey>>(new Set());
  const [stepReady, setStepReady] = useState(false);
  const index = STEPS.findIndex((s) => s.key === step);
  const isDone = progress.done.includes(lesson.id);
  const content = CONTENT[lesson.id];
  const dayLabel = stopLabel(module, lesson);

  // Reset to the first step whenever a different lesson is opened.
  useEffect(() => { setStep('matn'); setPassed(new Set()); }, [lesson.id]);
  // Each step starts locked again until its own task reports it's done.
  useEffect(() => { setStepReady(false); }, [step]);

  if (!content) return null;

  const canAdvance = !NEEDS_COMPLETION.has(step) || stepReady;

  const advance = () => {
    setPassed((p) => new Set(p).add(step));
    if (step === 'quiz') { onSetDone(true); onHome(); return; }
    setStep(STEPS[index + 1].key);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <button type="button" onClick={onHome} className="inline-flex items-center gap-2 rounded-full bg-white shadow px-4 py-2 text-sm font-bold text-emerald-700 hover:shadow-md">
        <ArrowLeft className="h-4 w-4" /> Back to the course
      </button>

      <header className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 text-white p-6 md:p-8 shadow-xl">
        <p className="text-amber-300 text-sm font-bold tracking-wide">{module.title}{dayLabel ? ` · ${dayLabel}` : ''}</p>
        <h2 className="text-2xl md:text-3xl font-extrabold mt-1">{lesson.title}</h2>
        {isDone && <span className="inline-flex items-center gap-1 mt-2 rounded-full bg-white text-emerald-800 px-3 py-1 text-xs font-bold"><Check className="h-3 w-3" />Finished</span>}
      </header>

      <div className="grid lg:grid-cols-[200px_1fr] gap-6 items-start">
        <nav className="space-y-1 lg:sticky lg:top-24">
          {STEPS.map((s, i) => {
            const unlocked = i <= passed.size;
            return (
              <button
                key={s.key}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && setStep(s.key)}
                title={unlocked ? undefined : 'Finish the steps before this one first'}
                className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                  !unlocked
                    ? 'text-foreground/30 cursor-not-allowed'
                    : step === s.key ? 'bg-emerald-100 text-emerald-800' : passed.has(s.key) ? 'text-emerald-700' : 'text-foreground/70 hover:bg-muted'
                }`}
              >
                <span className="w-5 text-xs text-muted-foreground">{i + 1}.</span>
                <s.icon className="h-4 w-4 shrink-0" />
                <span className="flex-1 text-left">{s.label}</span>
                {passed.has(s.key) ? <Check className="h-4 w-4 text-emerald-600" /> : !unlocked ? <Lock className="h-3.5 w-3.5" /> : null}
              </button>
            );
          })}
        </nav>

        <div className="min-w-0 space-y-4">
          {step === 'matn' && <MatnStep content={content} dayLabel={dayLabel} />}
          {step === 'learn' && <LearnStep lesson={lesson} />}
          {step === 'words' && <WordsStep words={content.words} />}
          {step === 'memorise' && <MemoriseStep content={content} onComplete={setStepReady} />}
          {step === 'flashcard' && <FlashCardStep words={content.words} onComplete={setStepReady} />}
          {step === 'build' && <BuildStep content={content} lessonId={lesson.id} onComplete={setStepReady} />}
          {step === 'quiz' && (
            <Panel>
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Five Questions</p>
              <QuizRun
                key={lesson.id}
                lessonId={lesson.id}
                questions={lesson.quiz}
                onCorrect={onCorrect}
                onFinish={onQuizDone}
                onBack={onHome}
              />
            </Panel>
          )}

          {step !== 'quiz' && (
            <div className="flex items-center justify-end gap-3">
              {!canAdvance && <p className="text-sm text-muted-foreground">Finish this step first</p>}
              <Button className="rounded-full" onClick={advance} disabled={!canAdvance}>Next step<ArrowRight className="h-4 w-4 ml-1" /></Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StepLesson;
