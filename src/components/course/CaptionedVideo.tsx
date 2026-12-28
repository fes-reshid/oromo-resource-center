import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, Mic, Play } from 'lucide-react';
import { CAPTIONS, DUA, DUA_VIDEO, type Caption } from '@/content/wudu-course';
import { useWatched, VideoNotes } from './Watched';

// Our teacher’s video, with every word in English under it, in time with the speech.
// For a part of the du‘a, the Arabic and how it sounds are there too, and the children are asked to say it.

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** The line that is being said, or was said last. */
const lineAt = (time: number) => {
  let at = -1;
  CAPTIONS.forEach((c, i) => { if (time >= c.from) at = i; });
  return at;
};

const Words = ({ caption, yourTurn }: { caption?: Caption; yourTurn: boolean }) => {
  if (!caption) return <p className="text-lg font-semibold text-emerald-50">Tap play. The English words come here, under the video.</p>;
  const part = caption.part === undefined ? null : DUA[caption.part];
  if (!part) return <p className="text-xl font-bold leading-snug">{caption.en}</p>;
  return (
    <div>
      <p dir="rtl" lang="ar" className="font-arabic text-[1.75rem] leading-[1.7] text-amber-200">{part.ar}</p>
      <p className="text-sm italic text-emerald-100">{part.tr}</p>
      <p className="text-lg font-bold leading-snug">{part.en}</p>
      <p aria-hidden={!yourTurn} className={`mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-0.5 text-sm font-extrabold text-emerald-950 transition-opacity ${yourTurn ? '' : 'opacity-0'}`}><Mic aria-hidden className="h-4 w-4" />Your turn, say it!</p>
    </div>
  );
};

// The height of the video leaves room for the site’s header above it and the words under it, all on one screen.
const CaptionedVideo = ({ onWatched }: { onWatched: () => void }) => {
  const { player, handlers, failed } = useWatched(onWatched);
  const both = useRef<HTMLDivElement>(null); // the video and its words
  const list = useRef<HTMLOListElement>(null);
  const frame = useRef(0);
  const [started, setStarted] = useState(false);
  const [at, setAt] = useState(-1);
  const [over, setOver] = useState(false); // the line has been said, and the children repeat it
  const [open, setOpen] = useState(false);

  const look = useCallback(() => {
    const time = player.current?.currentTime ?? 0;
    const i = lineAt(time);
    setAt(i);
    setOver(i >= 0 && time > CAPTIONS[i].to);
  }, [player]);

  // Followed frame by frame while it plays, because the browser itself only tells the time about four times a second.
  const follow = useCallback(() => {
    look();
    frame.current = requestAnimationFrame(follow);
  }, [look]);
  const rest = useCallback(() => { cancelAnimationFrame(frame.current); look(); }, [look]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // Full screen hides the words under the video, so there the video shows them itself.
  useEffect(() => {
    const v = player.current;
    if (!v) return;
    const show = (on: boolean) => { if (v.textTracks[0]) v.textTracks[0].mode = on ? 'showing' : 'hidden'; };
    const change = () => show(document.fullscreenElement === v);
    const begin = () => show(true);
    const end = () => show(false);
    show(false);
    document.addEventListener('fullscreenchange', change);
    v.addEventListener('webkitbeginfullscreen', begin); // iPhone
    v.addEventListener('webkitendfullscreen', end);
    return () => {
      document.removeEventListener('fullscreenchange', change);
      v.removeEventListener('webkitbeginfullscreen', begin);
      v.removeEventListener('webkitendfullscreen', end);
    };
  }, [player]);

  // Keeps the line being said in view inside the list, and never moves the page.
  useEffect(() => {
    const box = list.current;
    const row = box?.children[at] as HTMLElement | undefined;
    if (box && row) box.scrollTo({ top: row.offsetTop - box.clientHeight / 2 + row.clientHeight / 2, behavior: 'smooth' });
  }, [at]);

  const playFrom = (seconds?: number) => {
    const v = player.current;
    if (!v) return;
    if (seconds !== undefined) v.currentTime = seconds;
    both.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); // so the words can be read while it plays
    void v.play().catch(() => { /* the video’s own buttons are still there */ });
  };

  return (
    <div className="space-y-4">
      <div className="lg:grid lg:grid-cols-[23rem,1fr] lg:gap-6">
        <div ref={both} className="scroll-mb-2 space-y-3 short:flex short:items-center short:gap-3 short:space-y-0">
          <div className="relative mx-auto aspect-[576/1032] h-[calc(100svh-21rem)] max-h-[34rem] min-h-[16rem] shrink-0 overflow-hidden rounded-[1.4rem] border-[5px] border-amber-300 bg-emerald-950 shadow-xl short:h-[70svh] short:min-h-0">
            <video
              ref={player}
              controls={started}
              playsInline
              preload="metadata"
              src={DUA_VIDEO.src}
              poster={DUA_VIDEO.poster}
              width={576}
              height={1032}
              aria-label={DUA_VIDEO.title}
              {...handlers}
              onPlay={() => { handlers.onPlay(); setStarted(true); cancelAnimationFrame(frame.current); follow(); }}
              onPause={() => { handlers.onPause(); rest(); }}
              onEnded={() => { handlers.onEnded(); rest(); }}
              onSeeked={look}
              className="h-full w-full object-cover"
            >
              <track kind="captions" srcLang="en" label="English" src={DUA_VIDEO.captions} />
            </video>
            {!started && (
              <button type="button" onClick={() => playFrom()} className="absolute inset-0 flex flex-col items-center justify-end gap-3 bg-gradient-to-t from-emerald-950/80 via-transparent to-transparent pb-5">
                <span className="grid h-20 w-20 place-items-center rounded-full bg-amber-400 text-emerald-950 shadow-2xl ring-4 ring-white/80 motion-safe:animate-soft-bounce"><Play aria-hidden className="ml-1 h-10 w-10 fill-current" /></span>
                <span className="text-lg font-extrabold text-white">Play the video</span>
              </button>
            )}
          </div>
          <div data-captions className="grid min-h-[11.2rem] place-items-center short:flex-1 rounded-[1.4rem] border-[3px] border-amber-300 bg-gradient-to-br from-emerald-950 to-emerald-800 px-4 py-3 text-center text-white shadow-lg">
            <Words caption={CAPTIONS[at]} yourTurn={over} />
          </div>
        </div>

        <div className="mt-3 min-w-0 lg:relative lg:mt-0"><div className="lg:absolute lg:inset-0 lg:flex lg:flex-col">
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between rounded-2xl bg-emerald-100 px-4 py-3 text-left font-bold text-emerald-950 lg:hidden">Read all the words in English<ChevronDown aria-hidden className={`h-5 w-5 transition ${open ? 'rotate-180' : ''}`} /></button>
          <h4 className="hidden font-marcellus text-2xl text-emerald-950 lg:block">Every word in English</h4>
          <p className={`mt-1 text-sm text-slate-700 lg:block ${open ? '' : 'hidden'}`}>Tap a line to hear it in the video.</p>
          <ol ref={list} className={`relative mt-2 max-h-[24rem] space-y-1 overflow-y-auto rounded-2xl border-2 border-amber-200 bg-white p-2 lg:block lg:max-h-none lg:flex-1 ${open ? '' : 'hidden'}`}>
            {CAPTIONS.map((c, i) => (
              <li key={c.from}>
                <button type="button" aria-current={i === at ? 'true' : undefined} onClick={() => playFrom(c.from)} className={`flex w-full items-start gap-3 rounded-xl px-3 py-2 text-left transition-colors ${i === at ? 'bg-amber-200' : 'hover:bg-emerald-50'}`}>
                  <span className="mt-0.5 shrink-0 text-sm font-bold tabular-nums text-emerald-800">{clock(c.from)}</span>
                  <span className="min-w-0 flex-1">
                    {c.part !== undefined && <span dir="rtl" lang="ar" className="block font-arabic text-xl leading-[1.7] text-emerald-900">{DUA[c.part].ar}</span>}
                    <span className={c.part === undefined ? 'text-slate-900' : 'font-semibold text-slate-900'}>{c.en}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div></div>
      </div>
      <VideoNotes skipped={false} failed={failed} />
    </div>
  );
};

export default CaptionedVideo;
