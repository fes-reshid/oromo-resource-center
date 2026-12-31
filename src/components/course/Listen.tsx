import { useEffect, useRef, type ReactNode } from 'react';
import { Repeat, Square, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { soundOf } from '@/content/ayat';
import type { LessonVideo } from '@/content/course-topics';
import { isReading, keyOf, play, stop, stopLine, stopList, useArabicVoice, useNow, type Heard } from './player';
import { useWatched, VideoNotes } from './Watched';

const ON = 'bg-amber-400 text-amber-950 hover:bg-amber-300';

/** The lines that can be heard on this device. */
const useHeard = (lines: Heard[]) => {
  const voice = useArabicVoice();
  return lines.filter((l) => l.audio || (l.name && voice));
};

type Say = [listen: string, stop: string];

const SoundButton = ({ on, name, small, say = ['Listen', 'Stop'], onClick }: { on: boolean; name?: string; small?: boolean; say?: Say; onClick: () => void }) => {
  const Icon = on ? Square : Volume2;
  const label = say[on ? 1 : 0];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={name ? `${label}: ${name}` : label}
      className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full font-bold transition ${small ? 'w-11' : 'px-5'} ${on ? ON : 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200'}`}
    >
      <Icon aria-hidden className={`h-5 w-5 ${on ? 'fill-current' : ''}`} />{!small && label}
    </button>
  );
};

interface ListenProps { line: Heard & { tr?: string }; small?: boolean; say?: Say }

const ListenOne = ({ line, small, say }: ListenProps) => {
  const now = useNow();
  const [heard] = useHeard([line]);
  const key = keyOf(line);
  const on = now.line === key;
  useEffect(() => () => stopLine(key), [key]);
  return heard ? <SoundButton on={on} name={line.parts?.[0].tr ?? line.tr} small={small} say={say} onClick={() => (on ? stop() : play([line]))} /> : null;
};

/** Listen to one line, or to an ayah and its golden part. Nothing is shown for a line that has no sound. */
export const Listen = ({ line, small, say }: ListenProps) => (line.golden && !small ? (
  <span className="inline-flex flex-wrap justify-center gap-2">
    <ListenOne line={line} say={['Whole ayah', 'Stop']} />
    <ListenOne line={{ ...line, audio: soundOf(line, ...line.golden) }} say={['Golden part', 'Stop']} />
  </span>
) : <ListenOne line={line} small={small} say={say} />);

/** An ayah is read in its parts, so that a student can say each one after the reader. */
const inParts = (line: Heard): Heard[] => line.parts?.map(({ ar }, i) => ({ ar, audio: soundOf(line, i) })) ?? [line];

/** A small button for a whole text that is not shown in full. */
export const ListenText = ({ id, name, lines }: { id: string; name: string; lines: Heard[] }) => {
  const on = useNow().list === id;
  const heard = useHeard(lines);
  useEffect(() => () => stopList(id), [id]);
  return heard.length ? <SoundButton small on={on} name={name} onClick={() => (on ? stop() : play(heard, id))} /> : null;
};

/** Listen to a whole text, or repeat each line after the reader. */
export const ListenAll = ({ id, lines }: { id: string; lines: Heard[] }) => {
  const now = useNow();
  const heard = useHeard(lines).flatMap(inParts);
  useEffect(() => () => stopList(id), [id]);
  if (heard.length < 2) return null;
  const on = now.list === id;
  const ways = [
    { label: lines.length > 1 ? 'Listen to all' : 'Listen to the ayah', icon: Volume2, repeat: false },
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
  const on = isReading(now.line, line);
  const follow = on && Boolean(now.list);
  useEffect(() => { if (follow) box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [follow]);
  return (
    <div ref={box} className={`relative scroll-mb-28 rounded-2xl transition-colors duration-300 ${on ? 'bg-amber-100' : idle} ${className}`}>
      {children}
      {on && now.yourTurn && <p role="status" className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-emerald-800 px-4 py-1 text-sm font-bold text-white shadow">Your turn, say it now</p>}
    </div>
  );
};

/** A lesson video, on a wide screen. */
export const Watch = ({ video, onWatched }: { video: LessonVideo; onWatched?: () => void }) => {
  const { player, handlers, skipped, failed } = useWatched(onWatched);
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
        {...handlers}
        className="aspect-video h-auto w-full rounded-2xl bg-emerald-950 shadow-lg"
      />
      <VideoNotes skipped={skipped && Boolean(onWatched)} failed={failed} />
    </div>
  );
};
