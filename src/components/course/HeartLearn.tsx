import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CircleStop, Eye, Mic, Repeat, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { PassageItem } from '@/content/course-passages';
import type { MatnLine } from '@/content/course-topics';
import { heartOf } from '@/content/ayat';
import { ArabicLine, AyahHint, HeartSwitch, Words } from './Ayah';
import { HiddenLine } from './HiddenLine';
import { LinePhoto } from './LinePhoto';
import { Listen } from './Listen';
import { LEVELS, readsFor } from './memoriseLevels';
import { stop } from './player';
import { Sound } from './Sounds';

const STAGES = ['Read it', ...LEVELS.map((l) => l.name)];

/** Record yourself and listen back. The sound stays in memory and is never sent or saved. */
export const Recorder = () => {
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
    stop();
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
    <Sound><Words line={line} of="tr" /></Sound>
    <p className="text-lg text-slate-800"><Words line={line} of="en" /></p>
  </div>
);

/** Learn one line: read it aloud, then say it with more and more of it hidden. An ayah is read whole, and then its golden part is learned. */
export const LearnLine = ({ item: { name, whole }, onLearned, onClose }: { item: PassageItem; onLearned: () => void; onClose: () => void }) => {
  const [stage, setStage] = useState(0); // 0 is reading, then one stage per level
  const [reads, setReads] = useState(0);
  const [help, setHelp] = useState(false);
  const [all, setAll] = useState(false);
  const need = readsFor(whole);
  const move = (to: number) => { setStage(to); setHelp(false); };
  const pass = () => (stage === LEVELS.length ? onLearned() : move(stage + 1));

  return (
    <div className="space-y-6">
      <ol className="grid grid-cols-4 gap-1.5 text-center text-xs font-bold sm:text-sm">
        {STAGES.map((s, i) => (
          <li key={s} aria-current={i === stage ? 'step' : undefined} className={`grid place-items-center rounded-xl px-1 py-2 ${i < stage ? 'bg-emerald-700 text-white' : i === stage ? 'bg-amber-400 text-amber-950' : 'bg-slate-100 text-slate-600'}`}>{s}</li>
        ))}
      </ol>
      <p className="text-center font-bold text-amber-800">{name}</p>
      <LinePhoto line={whole} className="mx-auto w-32 sm:w-40" />
      {stage > 0 && whole.golden && <HeartSwitch all={all} onChange={setAll} />}
      {stage === 0 ? <ArabicLine line={whole} tap /> : <HiddenLine key={`${stage}-${all}`} line={whole} level={stage - 1} all={all} />}
      {stage === 0 && <AyahHint line={whole} className="text-center" />}
      {stage === 0 || help ? <Meaning line={whole} /> : (
        <p className="text-center text-slate-700">{LEVELS[stage - 1].help} Tap a word to peek.</p>
      )}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Listen line={stage === 0 ? whole : all ? { ...whole, golden: undefined } : heartOf(whole)} />
        {stage === 0 ? (
          reads < need ? (
            <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={() => setReads(reads + 1)}><Repeat className="mr-2 h-5 w-5" />I said it aloud{need > 1 && ` (${reads} of ${need})`}</Button>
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

/** Say each line from its meaning, then check. A forgotten line comes round again. */
export const TestMe = ({ items, onKnew, onForgot, onFinish, onClose }: {
  items: PassageItem[]; onKnew: (id: string) => void; onForgot: (id: string) => void; onFinish: () => void; onClose: () => void;
}) => {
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
        <Button size="lg" className="rounded-full" onClick={onFinish}>Finish</Button>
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
      <p className={`text-slate-900 ${item.whole.golden ? 'text-lg' : 'text-xl'}`}><Words line={item.whole} of="en" /></p>
      {shown ? (
        <>
          <ArabicLine line={item.whole} tap />
          <Sound><Words line={item.whole} of="tr" /></Sound>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Listen line={item.whole} />
            <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={() => answer(true)}><Check className="mr-2 h-5 w-5" />I knew it</Button>
            <Button size="lg" variant="outline" className="rounded-full" onClick={() => answer(false)}><RotateCcw className="mr-2 h-5 w-5" />Not yet</Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-slate-700">Say {item.whole.golden ? 'the golden part' : 'it'} in Arabic from your heart, then check.</p>
          <Button size="lg" className="rounded-full bg-amber-400 text-amber-950 hover:bg-amber-300" onClick={() => setShown(true)}><Eye className="mr-2 h-5 w-5" />Show the Arabic</Button>
        </>
      )}
      <button type="button" onClick={onClose} className="mx-auto block text-sm font-semibold text-slate-700 underline">Stop for now</button>
    </div>
  );
};
