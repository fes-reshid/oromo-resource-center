import { useEffect, useRef, useState } from 'react';
import { stop, useNow } from './player';

/**
 * Knows when a video has been watched: nearly all of it has really been played, so dragging to the end is not enough.
 * Only one sound plays at a time: the video stops the reader, and the reader stops the video.
 */
export function useWatched(onWatched?: () => void) {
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
  const calm = () => window.clearTimeout(waiting.current);
  useEffect(() => calm, []);
  useEffect(() => { if (now.line) player.current?.pause(); }, [now.line]);
  return {
    player,
    skipped,
    failed,
    handlers: {
      onPlay: stop,
      // A very slow connection gives no error, so after half a minute of waiting the lesson can go on without the video.
      onWaiting: () => { calm(); waiting.current = window.setTimeout(giveUp, 30000); },
      onPlaying: () => { calm(); setFailed(false); },
      onPause: calm,
      onTimeUpdate: check,
      onEnded: check,
      onError: giveUp,
    },
  };
}

const NOTE = 'rounded-2xl bg-amber-100 px-4 py-3 text-center font-semibold text-amber-950';

export const VideoNotes = ({ skipped, failed }: { skipped: boolean; failed: boolean }) => (
  <>
    {skipped && <p role="status" className={NOTE}>You missed some of it. Watch the whole video to go on.</p>}
    {failed && <p role="status" className={NOTE}>The video did not load. Check your internet and open this page again, or carry on with the next step.</p>}
  </>
);
