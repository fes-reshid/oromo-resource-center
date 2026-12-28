import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Brain, Check, CircleStop, Eye, Info, Mic, Repeat, RotateCcw, ScrollText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { MatnLine, Topic } from '@/content/course-topics';
import { Confetti } from './games';
import { Arabic, HiddenLine } from './HiddenLine';
import { LEVELS } from './memoriseLevels';
import { isDue, useMemory } from './useMemory';

interface Item { id: string; name: string; line: MatnLine }

const READS = 3;
const SERIF = { fontFamily: 'Marcellus, serif' };
const STAGES = ['Read it', ...LEVELS.map((l) => l.name)];

/** Record yourself and listen back. The sound stays in memory and is never sent or saved. */
const Recorder = () => {
  const [state, setState] = useState<'idle' | 'recording' | 'blocked'>('idle');
  const [sound, setSound] = useState('');
  const recorder = useRef<MediaRecorder | null>(null);
  const gone = useRef(false);

  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      if (recorder.current?.state === 'recording') recorder.current.stop();
    };
  }, []);
  useEffect(() => () => { if (sound) URL.revokeObjectURL(sound); }, [sound]);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const stopMic = () => stream.getTracks().forEach((t) => t.stop());
      if (gone.current) return stopMic();
      const rec = new MediaRecorder(stream);
      const parts: Blob[] = [];
      rec.ondataavailable = (e) => parts.push(e.data);
      rec.onstop = () => {
        stopMic();
        if (gone.current) return;
        setSound(URL.createObjectURL(new Blob(parts, { type: rec.mimeType })));
        setState('idle');
      };
      recorder.current = rec;
      rec.start();
      setState('recording');
    } catch {
      setState('blocked');
    }
  };

  if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices) return null;
  return (
    <div className="rounded-2xl bg-slate-50 p-4 text-center">
      <div className="flex flex-wrap items-center justify-center gap-3">
        {state === 'recording' ? (
          <Button size="sm" className="rounded-full bg-red-700 hover:bg-red-800" onClick={() => recorder.current?.stop()}><CircleStop className="mr-1.5 h-4 w-4" />Stop recording</Button>
        ) : (
          <Button size="sm" variant="outline" className="rounded-full" onClick={start}><Mic className="mr-1.5 h-4 w-4" />{sound ? 'Record again' : 'Record yourself'}</Button>
        )}
        {sound && state !== 'recording' && <audio controls src={sound} className="h-10 max-w-full" />}
      </div>
      <p className="mt-2 text-xs text-slate-600">{state === 'blocked' ? 'The microphone is off for this page. You can still practise without it.' : 'Only you can hear it. It is not saved or sent to anyone.'}</p>
    </div>
  );
};

const Meaning = ({ line }: { line: MatnLine }) => (
  <div className="space-y-1 text-center">
    <p className="italic text-slate-600">{line.tr}</p>
    <p className="text-lg text-slate-800">{line.en}</p>
  </div>
);

const LearnLine = ({ item, onLearned, onClose }: { item: Item; onLearned: () => void; onClose: () => void }) => {
  const [stage, setStage] = useState(0); // 0 is reading, then one stage per level
  const [reads, setReads] = useState(0);
  const [help, setHelp] = useState(false);
  const move = (to: number) => { setStage(to); setHelp(false); };
  const pass = () => (stage === LEVELS.length ? onLearned() : move(stage + 1));

  return (
    <div className="space-y-6">
      <ol className="grid grid-cols-4 gap-1.5 text-center text-xs font-bold sm:text-sm">
        {STAGES.map((s, i) => (
          <li key={s} aria-current={i === stage ? 'step' : undefined} className={`grid place-items-center rounded-xl px-1 py-2 ${i < stage ? 'bg-emerald-700 text-white' : i === stage ? 'bg-amber-400 text-amber-950' : 'bg-slate-100 text-slate-600'}`}>{s}</li>
        ))}
      </ol>
      <p className="text-center font-bold text-amber-800">{item.name}</p>
      {stage === 0 ? <Arabic>{item.line.ar}</Arabic> : <HiddenLine key={stage} line={item.line} level={stage - 1} />}
      {stage === 0 || help ? <Meaning line={item.line} /> : (
        <p className="text-center text-slate-700">{LEVELS[stage - 1].help} Tap a word to peek.</p>
      )}
      <div className="flex flex-wrap justify-center gap-3">
        {stage === 0 ? (
          reads < READS ? (
            <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={() => setReads(reads + 1)}><Repeat className="mr-2 h-5 w-5" />I said it aloud ({reads} of {READS})</Button>
          ) : (
            <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={pass}>Hide some words<ArrowRight className="ml-2 h-5 w-5" /></Button>
          )
        ) : (
          <>
            <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={pass}><Check className="mr-2 h-5 w-5" />I can say it</Button>
            <Button size="lg" variant="outline" className="rounded-full" onClick={() => move(stage - 1)}><RotateCcw className="mr-2 h-5 w-5" />Go back a step</Button>
            {!help && <Button size="lg" variant="ghost" className="rounded-full" onClick={() => setHelp(true)}><Eye className="mr-2 h-5 w-5" />Show the meaning</Button>}
          </>
        )}
      </div>
      <Recorder />
      <button type="button" onClick={onClose} className="mx-auto block text-sm font-semibold text-slate-700 underline">Stop for now</button>
    </div>
  );
};

const TestMe = ({ items, onKnew, onForgot, onClose }: { items: Item[]; onKnew: (id: string) => void; onForgot: (id: string) => void; onClose: () => void }) => {
  const [queue, setQueue] = useState(items);
  const [shown, setShown] = useState(false);
  const [missed, setMissed] = useState<string[]>([]);
  const item = queue[0];

  if (!item) {
    const first = items.length - missed.length;
    return (
      <div className="space-y-4 py-6 text-center">
        <p className="text-2xl font-extrabold text-emerald-800">Masha’Allah, you said them all!</p>
        <p className="text-slate-700">You remembered {first} of {items.length} the first time.{missed.length > 0 && ' The others will come back tomorrow for another look.'}</p>
        <Button size="lg" className="rounded-full" onClick={onClose}>Finish</Button>
      </div>
    );
  }

  const answer = (knew: boolean) => {
    if (knew && !missed.includes(item.id)) onKnew(item.id);
    if (!knew) {
      onForgot(item.id);
      setMissed((m) => (m.includes(item.id) ? m : [...m, item.id]));
    }
    // A forgotten line goes to the back, so it comes round again before the end.
    setQueue(knew ? queue.slice(1) : [...queue.slice(1), item]);
    setShown(false);
  };

  return (
    <div className="space-y-6 text-center">
      <p className="text-sm font-semibold text-slate-700">{queue.length} left to say</p>
      <p className="font-bold text-amber-800">{item.name}</p>
      <p className="text-xl text-slate-900">{item.line.en}</p>
      {shown ? (
        <>
          <Arabic>{item.line.ar}</Arabic>
          <p className="italic text-slate-600">{item.line.tr}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={() => answer(true)}><Check className="mr-2 h-5 w-5" />I knew it</Button>
            <Button size="lg" variant="outline" className="rounded-full" onClick={() => answer(false)}><RotateCcw className="mr-2 h-5 w-5" />Not yet</Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-slate-700">Say it in Arabic from your heart, then check.</p>
          <Button size="lg" className="rounded-full bg-amber-400 text-amber-950 hover:bg-amber-300" onClick={() => setShown(true)}><Eye className="mr-2 h-5 w-5" />Show the Arabic</Button>
        </>
      )}
      <button type="button" onClick={onClose} className="mx-auto block text-sm font-semibold text-slate-700 underline">Stop for now</button>
    </div>
  );
};

const MemoriseHelper = ({ topic, progressKey, onBack }: { topic: Topic; progressKey: string; onBack: () => void }) => {
  const { memory, learned, recalled } = useMemory(progressKey);
  const [learning, setLearning] = useState<Item | null>(null);
  const [testing, setTesting] = useState<Item[] | null>(null);
  const [burst, setBurst] = useState(0);
  const top = useRef<HTMLElement>(null);

  const items = useMemo<Item[]>(() => topic.lessons.flatMap((l) => l.lines.map((line, i) => ({
    id: `${l.memo}:${i}`, line, name: line.label?.startsWith('Part ') ? `${l.title}, ${line.label.toLowerCase()}` : line.label ?? (l.lines.length > 1 ? `${l.title}, line ${i + 1}` : l.title),
  }))), [topic]);
  const known = items.filter((i) => memory[i.id]);
  const due = known.filter((i) => isDue(memory[i.id]));
  const next = items.find((i) => !memory[i.id]);
  const show = (go: () => void) => {
    go();
    top.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <article ref={top} className="mx-auto max-w-3xl scroll-mt-24 space-y-5">
      <Confetti burst={burst} />
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-emerald-800 shadow hover:shadow-md"><ArrowLeft className="h-4 w-4" /> Back to the lessons</button>
      <section className="overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] shadow-xl">
        <header className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 px-5 py-6 text-center text-white">
          <h2 className="text-3xl" style={SERIF}>Memorising helper</h2>
          <p className="text-amber-200">{topic.title}</p>
          <div className="mx-auto mt-4 max-w-sm">
            <div className="h-3 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${(known.length / items.length) * 100}%` }} /></div>
            <p className="mt-1.5 text-sm font-bold">{known.length} of {items.length} by heart</p>
          </div>
        </header>
        {topic.important && <p className="flex gap-2 border-b-2 border-sky-100 bg-sky-50 px-5 py-3 text-sm text-sky-950"><Info className="h-5 w-5 shrink-0 text-sky-700" /><span><b>Important note:</b> {topic.important}</span></p>}

        <div className="p-5 md:p-8">
          {learning ? (
            <LearnLine key={learning.id} item={learning} onClose={() => show(() => setLearning(null))} onLearned={() => show(() => { learned(learning.id); setLearning(null); setBurst((b) => b + 1); })} />
          ) : testing ? (
            <TestMe items={testing} onKnew={recalled} onForgot={learned} onClose={() => show(() => setTesting(null))} />
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap justify-center gap-3">
                {next && <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={() => show(() => setLearning(next))}><Brain className="mr-2 h-5 w-5" />{known.length ? 'Learn the next line' : 'Start memorising'}</Button>}
                {known.length > 0 && <Button size="lg" className="rounded-full bg-amber-400 text-amber-950 hover:bg-amber-300" onClick={() => show(() => setTesting(due.length ? due : known))}><ScrollText className="mr-2 h-5 w-5" />{due.length ? `Review ${due.length} ready today` : `Test me on ${known.length}`}</Button>}
              </div>
              {!next && !due.length && <p className="text-center font-bold text-emerald-800">Masha’Allah, you know the whole topic. Come back when a line is ready to review.</p>}
              <ol className="divide-y-2 divide-amber-100">
                {items.map((i) => (
                  <li key={i.id}>
                    <button type="button" onClick={() => show(() => setLearning(i))} className="flex w-full items-center gap-3 px-1 py-3 text-left hover:bg-amber-50">
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${!memory[i.id] ? 'bg-slate-200 text-slate-600' : isDue(memory[i.id]) ? 'bg-amber-400 text-amber-950' : 'bg-emerald-700 text-white'}`}>
                        {!memory[i.id] ? <Brain className="h-4 w-4" /> : isDue(memory[i.id]) ? <RotateCcw className="h-4 w-4" /> : <Check className="h-5 w-5" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold text-slate-900">{i.name}</span>
                        <span dir="rtl" lang="ar" className="block text-right font-arabic text-xl leading-[1.8] text-emerald-900">{i.line.ar}</span>
                        <span className="block text-sm text-slate-700">{!memory[i.id] ? 'Not learned yet' : isDue(memory[i.id]) ? 'Ready to review' : 'By heart'}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </section>
      <p className="text-center text-sm text-muted-foreground">Say each line to your teacher too, so they can check how you say it.</p>
    </article>
  );
};

export default MemoriseHelper;
