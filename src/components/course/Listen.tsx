import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Repeat, Square, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { LessonVideo } from '@/content/course-topics';
import { keyOf, play, stop, stopLine, stopList, useArabicVoice, useNow, type Heard } from './player';

const ON = 'bg-amber-400 text-amber-950 hover:bg-amber-300';

/** The lines that can be heard on this device. */
const useHeard = (lines: Heard[]) => {
  const voice = useArabicVoice();
  return lines.filter((l) => l.audio || (l.name && voice));
};

/** Listen to one line. Nothing is shown for a line that has no sound. */
export const Listen = ({ line, small }: { line: Heard & { tr?: string }; small?: boolean }) => {
  const now = useNow();
  const [heard] = useHeard([line]);
  const key = keyOf(line);
  const on = now.line === key;
  useEffect(() => () => stopLine(key), [key]);
  if (!heard) return null;
  const Icon = on ? Square : Volume2;
  const label = on ? 'Stop' : 'Listen';
  return (
    <button
      type="button"
      onClick={() => (on ? stop() : play([line]))}
      aria-label={line.tr ? `${label}: ${line.tr}` : label}
      className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full font-bold transition ${small ? 'w-11' : 'px-5'} ${on ? ON : 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200'}`}
    >
      <Icon aria-hidden className={`h-5 w-5 ${on ? 'fill-current' : ''}`} />{!small && label}
    </button>
  );
};

/** Listen to a whole text, or repeat each line after the reader. */
export const ListenAll = ({ id, lines }: { id: string; lines: Heard[] }) => {
  const now = useNow();
  const heard = useHeard(lines);
  useEffect(() => () => stopList(id), [id]);
  if (heard.length < 2) return null;
  const on = now.list === id;
  const ways = [
    { label: 'Listen to all', icon: Volume2, repeat: false },
    { label: 'Listen and repeat', icon: Repeat, repeat: true },
  ];
  return (
    <div className="space-y-2 text-center">
      <div className="flex flex-wrap justify-center gap-2">
        {ways.map(({ label, icon, repeat }) => {
          const playing = on && now.repeat === repeat;
          const Icon = playing ? Square : icon;
          return (
            <Button key={label} variant="ghost" className={`rounded-full px-3 font-bold sm:px-4 ${playing ? ON : 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200 hover:text-emerald-900'}`} onClick={() => (playing ? stop() : play(heard, id, repeat))}>
              <Icon aria-hidden className={`mr-1.5 h-5 w-5 ${playing ? 'fill-current' : ''}`} />{playing ? 'Stop' : label}
            </Button>
          );
        })}
      </div>
      {heard.some((l) => !l.audio) && <p className="text-sm text-slate-600">The names are said by your phone’s own voice. Say them the way your teacher does.</p>}
    </div>
  );
};

/** Lights up while its line is being read, and says when it is the student’s turn. ‘idle’ is its usual background. */
export const Reading = ({ line, idle = '', className = '', children }: { line: Heard; idle?: string; className?: string; children: ReactNode }) => {
  const now = useNow();
  const box = useRef<HTMLDivElement>(null);
  const on = now.line === keyOf(line);
  const follow = on && Boolean(now.list);
  useEffect(() => { if (follow) box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [follow]);
  return (
    <div ref={box} className={`relative scroll-mb-28 rounded-2xl transition-colors duration-300 ${on ? 'bg-amber-100' : idle} ${className}`}>
      {children}
      {on && now.yourTurn && <p role="status" className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-emerald-800 px-4 py-1 text-sm font-bold text-white shadow">Your turn, say it now</p>}
    </div>
  );
};

/** A lesson video. It counts as watched when nearly all of it has really been played, so dragging to the end is not enough. */
export const Watch = ({ video, onWatched }: { video: LessonVideo; onWatched?: () => void }) => {
  const now = useNow();
  const player = useRef<HTMLVideoElement>(null);
  const told = useRef(false);
  const waiting = useRef(0);
  const [failed, setFailed] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const watched = () => {
    if (told.current) return;
    told.current = true;
    onWatched?.();
  };
  const check = () => {
    const v = player.current;
    if (!v?.duration) return;
    let seconds = 0;
    for (let i = 0; i < v.played.length; i++) seconds += v.played.end(i) - v.played.start(i);
    if (seconds > v.duration * 0.9) watched();
    setSkipped(v.ended && !told.current);
  };
  const giveUp = () => { setFailed(true); watched(); };
  const moving = () => { window.clearTimeout(waiting.current); setFailed(false); };
  // A very slow connection gives no error, so after half a minute of waiting the lesson can go on without the video.
  const wait = () => { window.clearTimeout(waiting.current); waiting.current = window.setTimeout(giveUp, 30000); };
  useEffect(() => () => window.clearTimeout(waiting.current), []);
  useEffect(() => { if (now.line) player.current?.pause(); }, [now.line]);
  return (
    <div className="space-y-3">
      <video
        ref={player}
        controls
        playsInline
        preload="none"
        src={video.src}
        poster={video.poster}
        width={1920}
        height={1080}
        aria-label={video.title}
        onPlay={stop}
        onWaiting={wait}
        onPlaying={moving}
        onPause={() => window.clearTimeout(waiting.current)}
        onTimeUpdate={check}
        onEnded={check}
        onError={giveUp}
        className="aspect-video h-auto w-full rounded-2xl bg-emerald-950 shadow-lg"
      />
      {skipped && onWatched && <p role="status" className="rounded-2xl bg-amber-100 px-4 py-3 text-center font-semibold text-amber-950">You missed some of it. Watch the whole video to go on.</p>}
      {failed && <p role="status" className="rounded-2xl bg-amber-100 px-4 py-3 text-center font-semibold text-amber-950">The video did not load. Check your internet and open this page again, or carry on with the next step.</p>}
    </div>
  );
};
