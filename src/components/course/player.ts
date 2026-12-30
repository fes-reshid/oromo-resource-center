import { useSyncExternalStore } from 'react';
import { toast } from 'sonner';
import type { MatnLine } from '@/content/course-topics';

// Plays the lines of the course, one sound at a time on the whole site.
// Du‘as and surahs are recordings of a real reader. Only names, such as the pillars, are said by the phone’s own Arabic voice.

export type Heard = Pick<MatnLine, 'ar' | 'audio' | 'name'>;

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
const fileOf = (name: string) => `/sounds/${name}.mp3`;

export function stop() {
  turn += 1;
  window.clearTimeout(timer);
  audio?.pause();
  speech?.cancel();
  if (now !== QUIET) set(QUIET);
}

/** How many seconds of the recording have been read. */
export const soundTime = () => audio?.currentTime ?? 0;

/** Stops only if this line, or this text, is what is playing. */
export const stopLine = (line: string) => { if (now.line === line) stop(); };
export const stopList = (list: string) => { if (now.list === list) stop(); };

/** Reads one line, or a whole text line by line. With repeat, it waits after each line for the student to say it. */
export function play(lines: Heard[], list?: string, repeat = false) {
  stop();
  const mine = turn;

  const read = (i: number) => {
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
      toast.error('The sound did not load. Check your internet and tap again.');
    };

    if (line.audio) {
      const player = (audio ??= new Audio());
      player.onended = () => next(player.duration || 3);
      player.onerror = failed;
      player.src = fileOf(line.audio);
      player.play().catch((e: DOMException) => { if (e.name !== 'AbortError') failed(); });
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

    const after = lines[i + 1]?.audio;
    if (after) void fetch(fileOf(after)).catch(() => { /* it is loaded again when its turn comes */ });
  };
  read(0);
}
