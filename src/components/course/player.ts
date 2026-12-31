import { useSyncExternalStore } from 'react';
import { toast } from 'sonner';
import type { MatnLine } from '@/content/course-topics';

// Plays the lines of the course, one sound at a time on the whole site.
// Du‘as and surahs are recordings of a real reader. Only names, such as the pillars, are said by the phone’s own Arabic voice.

export type Heard = Pick<MatnLine, 'ar' | 'audio' | 'name' | 'parts' | 'golden'>;

interface Now {
  line?: string; // the line being read
  list?: string; // the text it belongs to, when the whole text is playing
  repeat?: boolean; // with a quiet moment after each line, to say it
  yourTurn?: boolean; // that quiet moment
}

const QUIET: Now = {};
let now = QUIET;
let voice: SpeechSynthesisVoice | undefined;
let audio: HTMLAudioElement | undefined; // always the same one: phones only let a sound follow another by itself in the player that was tapped
let speaking: SpeechSynthesisUtterance | undefined; // kept here, or some browsers forget to say when it has ended
let turn = 0; // goes up with every tap, so a sound that was stopped can never carry on
let timer = 0;
let clock = 0; // looks out for the end of a part of a recording
let loaded = ''; // the recording the player holds now

const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => { listeners.delete(l); };
};
const set = (next: Now) => { now = next; tell(); };

export const useNow = () => useSyncExternalStore(subscribe, () => now);

const speech = typeof window === 'undefined' ? undefined : window.speechSynthesis;
if (speech) {
  const find = () => {
    const arabic = speech.getVoices().filter((v) => /^ar([-_]|$)/i.test(v.lang));
    voice = arabic.find((v) => /sa$/i.test(v.lang)) ?? arabic[0];
    tell();
  };
  find();
  speech.onvoiceschanged = find; // many phones load their voices a moment later
}
export const useArabicVoice = () => useSyncExternalStore(subscribe, () => voice);

export const keyOf = (line: Heard) => line.audio ?? line.ar;

/** ‘dua-16-1’ is a whole recording. ‘dua-16-1#3.41-6.93’ is the part between these two seconds, and ‘#6.93-’ goes on to the end. */
export const cutOf = (name: string) => {
  const [file, part = ''] = name.split('#');
  const [from, to] = part.split('-').map(Number);
  return { src: `/sounds/${file}.mp3`, from: from || 0, to: to || Infinity };
};

export function stop() {
  turn += 1;
  window.clearTimeout(timer);
  window.clearInterval(clock);
  audio?.pause();
  speech?.cancel();
  if (now !== QUIET) set(QUIET);
}

/** How many seconds of the recording have been read. */
export const soundTime = () => audio?.currentTime ?? 0;

/** Stops only if this line, or this text, is what is playing. */
export const stopLine = (line: string) => { if (now.line === line) stop(); };
/** Is this line being read, or a part of this ayah? */
export const isReading = (playing: string | undefined, line: Heard) =>
  playing === keyOf(line) || Boolean(line.parts && playing?.split('#')[0] === line.audio?.split('#')[0]);
export const stopAyah = (line: Heard) => { if (line.parts && isReading(now.line, line)) stop(); };
export const stopList = (list: string) => { if (now.list === list) stop(); };

/** Reads one line, or a whole text line by line. With repeat, it waits after each line for the student to say it.
 *  Parts of one recording that follow each other are read in one go, without a gap between them. */
export function play(lines: Heard[], list?: string, repeat = false) {
  stop();
  const mine = turn;

  const read = (i: number, running = false) => { // running: the recording has gone on into this line by itself
    const line = lines[i];
    if (!line) return stop();
    const state: Now = { line: keyOf(line), list, repeat };
    set(state);

    const next = (seconds: number) => {
      if (mine !== turn) return;
      if (repeat) set({ ...state, yourTurn: true });
      timer = window.setTimeout(() => read(i + 1), repeat ? seconds * 1250 + 800 : 250);
    };
    const failed = () => {
      if (mine !== turn) return;
      stop();
      loaded = '';
      toast.error('The sound did not load. Check your internet and tap again.');
    };

    window.clearInterval(clock);
    const after = lines[i + 1]?.audio;
    if (line.audio) {
      const player = (audio ??= new Audio());
      const { src, from, to } = cutOf(line.audio);
      player.onended = () => { window.clearInterval(clock); next((player.duration || 3) - from); };
      player.onerror = failed;
      if (!running) {
        if (loaded === src && player.readyState > 0) {
          player.currentTime = from;
        } else {
          loaded = src;
          player.onloadedmetadata = () => { if (Math.abs(player.currentTime - from) > 0.2) player.currentTime = from; };
          player.src = from ? `${src}#t=${from}` : src;
        }
        player.play().catch((e: DOMException) => { if (e.name !== 'AbortError') failed(); });
      }
      if (to < Infinity) {
        clock = window.setInterval(() => {
          if (mine !== turn || player.currentTime < to - 0.03) return;
          window.clearInterval(clock);
          const then = after ? cutOf(after) : undefined;
          if (!repeat && then?.src === src && then.from === to) return read(i + 1, true);
          player.pause();
          next(to - from);
        }, 25);
      }
    } else if (speech && voice) {
      const start = Date.now();
      speaking = new SpeechSynthesisUtterance(line.ar.replace(/ﷺ/g, 'صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ').replace(/[\u064B-\u0650\u0652]$/, '')); // we stop on the last letter without its vowel
      speaking.voice = voice;
      speaking.lang = voice.lang;
      speaking.rate = 0.85;
      speaking.onend = () => next((Date.now() - start) / 1000);
      speaking.onerror = failed;
      speech.speak(speaking);
    } else {
      next(0);
    }

    if (after && cutOf(after).src !== loaded) void fetch(cutOf(after).src).catch(() => { /* it is loaded again when its turn comes */ });
  };
  read(0);
}
