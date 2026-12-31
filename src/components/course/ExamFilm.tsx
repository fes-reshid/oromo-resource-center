import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Camera, Check, Download, FolderOpen, MessageCircle, School, Send, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { FILM_CHECK, FILM_PLACE, FILM_PRAY, FILM_READY, FULL_MARK, RAKAH_MARKS, RAKAH_TOTAL, WRITTEN_MARKS } from '@/content/salah-exam';
import { formatDate } from '@/components/students/progressUi';
import { StarMedal } from './CourseArt';
import { CoursePanel } from './CoursePanel';
import { PhonePlace } from './ExamArt';
import type { ExamResult } from './useExam';

// Two rak‘ahs on film, for the teacher. The film never leaves the phone from here: the student sends it, to one person.

const BIG = 'h-14 rounded-full bg-amber-400 px-7 text-lg font-extrabold text-amber-950 hover:bg-amber-300';
const SHARE_LIMIT = 45 * 1024 * 1024; // phones do not pass on more than about 50 MB from a web page

const Step = ({ n, title, open, done, children }: { n: number; title: string; open: boolean; done?: boolean; children: ReactNode }) => (
  <section aria-label={title} className={`space-y-4 rounded-3xl border-[3px] p-4 sm:p-5 ${open ? 'border-amber-300 bg-white' : 'border-dashed border-emerald-200 bg-emerald-50/60'}`}>
    <h3 className={`flex items-center gap-3 font-marcellus text-2xl ${open ? 'text-emerald-950' : 'text-slate-600'}`}>
      <StarMedal size="h-12 w-12" dim={!open}>{done ? <Check aria-label="Done" className="h-5 w-5" strokeWidth={4} /> : <b className="font-sans text-lg">{n}</b>}</StarMedal>{title}
    </h3>
    {open && children}
  </section>
);

const Points = ({ items }: { items: string[] }) => (
  <ol className="space-y-2">{items.map((t, i) => <li key={t} className="flex gap-3 text-lg leading-snug text-slate-900"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-800 text-sm font-extrabold text-white">{i + 1}</span>{t}</li>)}</ol>
);

const ExamFilm = ({ name, marks, result, ticks, onTick, onSent }: {
  name: string; marks?: number; result: ExamResult; ticks: Record<string, string>; onTick: (id: string, value: string) => void; onSent: (way: 'film' | 'class') => void;
}) => {
  const input = useRef<HTMLInputElement>(null);
  const [film, setFilm] = useState<{ file: File; url: string } | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [passing, setPassing] = useState(false);
  useEffect(() => () => { if (film) URL.revokeObjectURL(film.url); }, [film]);

  const tickList = (group: string, items: string[]) => (
    <ul className="space-y-2">
      {items.map((t, i) => {
        const id = `film-${group}-${i}`;
        const on = ticks[id] === 'yes';
        return (
          <li key={id}>
            <button type="button" role="checkbox" aria-checked={on} onClick={() => onTick(id, on ? '' : 'yes')} className={`flex w-full items-center gap-3 rounded-2xl border-[3px] px-3 py-2.5 text-left font-semibold leading-snug transition ${on ? 'border-amber-400 bg-amber-50 text-slate-900' : 'border-emerald-100 bg-white text-slate-900 hover:border-emerald-300'}`}>
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 ${on ? 'border-amber-500 bg-amber-400 text-amber-950' : 'border-emerald-300 bg-white'}`}>{on && <Check aria-hidden className="h-5 w-5" strokeWidth={3.6} />}</span>{t}
            </button>
          </li>
        );
      })}
    </ul>
  );
  const all = (group: string, items: string[]) => items.every((_, i) => ticks[`film-${group}-${i}`] === 'yes');
  const ready = all('ready', FILM_READY);
  const filmed = ticks['film-done'] === 'yes';
  const checked = all('check', FILM_CHECK);

  const words = `Assalamu alaikum. This is ${name || '…'}. I finished the final examination of the Salah Course${marks === undefined ? '' : `, with ${marks} of ${WRITTEN_MARKS} for the questions`}. Here is the film of my two rak‘ahs.`;
  const canPass = film && film.file.size < SHARE_LIMIT && navigator.canShare?.({ files: [film.file] });
  const pass = async () => {
    if (!film) return;
    setPassing(true);
    try {
      await navigator.share({ files: [film.file], text: words });
    } catch (e) {
      if ((e as DOMException).name !== 'AbortError') toast.error('Your phone could not pass the film on from here. Open WhatsApp and attach it there.');
    } finally {
      setPassing(false);
    }
  };

  return (
    <CoursePanel title="My two rak‘ahs" arabic="صَلُّوا كَمَا رَأَيْتُمُونِي أُصَلِّي" below={<p className="mx-auto mt-1 max-w-lg text-white/90">“Pray as you have seen me praying.” Film yourself praying two rak‘ahs, for {RAKAH_TOTAL} marks. The Prophet ﷺ watched a man pray and then helped him to pray better. Your teacher will do that for you.</p>}>
      <div className="space-y-4 p-4 sm:p-6 md:p-8">
        {result.prayed && <p className="flex items-center gap-3 rounded-2xl bg-emerald-100 px-4 py-3 font-bold text-emerald-950"><Check aria-hidden className="h-6 w-6 shrink-0" strokeWidth={3.4} />{result.way === 'class' ? 'You chose to pray in front of your teacher. You can still send a film.' : `You sent a film on ${formatDate(result.prayed)}. You can send a new one.`}</p>}

        <Step n={1} title="Get ready" open done={ready}>{tickList('ready', FILM_READY)}</Step>

        <Step n={2} title="Film it" open={ready || filmed} done={filmed}>
          <PhonePlace />
          <Points items={FILM_PLACE} />
          <h4 className="pt-2 font-marcellus text-xl text-emerald-950">Then pray</h4>
          <Points items={FILM_PRAY} />
          {!filmed && <Button size="lg" className={BIG} onClick={() => onTick('film-done', 'yes')}><Camera className="mr-2 h-5 w-5" />I have filmed it</Button>}
        </Step>

        <Step n={3} title="Watch it first" open={filmed} done={checked}>
          <input ref={input} type="file" accept="video/*" className="hidden" aria-label="Choose my film" onChange={(e) => { const file = e.target.files?.[0]; if (file) { setSeconds(0); setFilm({ file, url: URL.createObjectURL(file) }); } e.target.value = ''; }} />
          {film && (
            <video key={film.url} src={film.url} controls playsInline onLoadedMetadata={(e) => setSeconds(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)} className="aspect-video h-auto w-full rounded-2xl bg-emerald-950 object-contain shadow-lg" />
          )}
          {seconds > 0 && seconds < 90 && <p role="status" className="rounded-2xl bg-amber-100 px-4 py-3 font-semibold text-amber-950">This film is only {Math.round(seconds)} seconds long. Two calm rak‘ahs take longer than that. Is it the whole salah?</p>}
          <div className="flex flex-wrap gap-3">
            <Button size="lg" variant={film ? 'outline' : 'default'} className={film ? 'h-12 rounded-full' : 'h-12 rounded-full bg-emerald-700 hover:bg-emerald-800'} onClick={() => input.current?.click()}><FolderOpen className="mr-2 h-5 w-5" />{film ? 'Choose another film' : 'Choose my film'}</Button>
            {film && <Button asChild size="lg" variant="ghost" className="h-12 rounded-full"><a href={film.url} download={film.file.name || 'my-two-rakahs.mp4'}><Download className="mr-2 h-5 w-5" />Keep a copy</a></Button>}
          </div>
          <p className="flex gap-2 text-sm text-slate-700"><ShieldCheck aria-hidden className="h-5 w-5 shrink-0 text-emerald-700" />The film stays on your phone. This page does not keep it or send it anywhere.</p>
          {tickList('check', FILM_CHECK)}
          {!checked && <p className="text-slate-700">Is something missing? Film it again. You can try as often as you like.</p>}
        </Step>

        <Step n={4} title="Send it to your teacher" open={filmed && checked}>
          <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-slate-900"><b>Your message is ready:</b> {words}</p>
          <div className="flex flex-wrap gap-3">
            {canPass && <Button size="lg" className={BIG} disabled={passing} onClick={pass}><Send className="mr-2 h-5 w-5" />Send my film</Button>}
            <Button asChild size="lg" className={canPass ? 'h-14 rounded-full bg-emerald-700 px-7 text-lg hover:bg-emerald-800' : BIG}><a href={`https://wa.me/?text=${encodeURIComponent(words)}`} target="_blank" rel="noreferrer"><MessageCircle className="mr-2 h-5 w-5" />Open WhatsApp</a></Button>
          </div>
          <Points items={['Choose your teacher in WhatsApp, and send the message.', 'Add your film from your phone to the same chat, and send it too.', 'Send it only to your teacher, not to a group.']} />
          <Button size="lg" className="h-12 rounded-full bg-emerald-700 px-6 text-base hover:bg-emerald-800" onClick={() => onSent('film')}><Check className="mr-2 h-5 w-5" />I have sent it</Button>
        </Step>

        <section aria-label="What my teacher looks at" className="space-y-3 rounded-3xl bg-emerald-50 p-4 sm:p-5">
          <h3 className="font-marcellus text-2xl text-emerald-950">What my teacher looks at</h3>
          <ol className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {RAKAH_MARKS.map((m, i) => <li key={m.id} className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-400 font-extrabold text-amber-950">{i + 1}</span><span><b className="block leading-tight text-slate-900">{m.title}</b><span className="text-sm text-slate-700">{m.text}</span></span></li>)}
          </ol>
          <p className="text-sm text-slate-700">{FULL_MARK} marks for each one.</p>
        </section>

        <section aria-label="Without a film" className="flex flex-wrap items-center gap-4 rounded-3xl border-2 border-emerald-200 bg-white p-4 sm:p-5">
          <School aria-hidden className="h-9 w-9 shrink-0 text-emerald-700" />
          <p className="min-w-0 flex-1 basis-60 text-slate-800"><b className="block text-slate-900">Would you rather not be filmed?</b>That is fine. Pray your two rak‘ahs in front of your teacher in class, for the same marks.</p>
          <Button variant="outline" className="h-11 rounded-full" onClick={() => onSent('class')}>I will pray in class<ArrowRight className="ml-2 h-4 w-4" /></Button>
        </section>
      </div>
    </CoursePanel>
  );
};

export default ExamFilm;
