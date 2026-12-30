import { useSyncExternalStore } from 'react';
import { loadSession, validSession, type Session } from '@/lib/students/auth';
import { FirestoreError, getDoc, replaceDoc } from '@/lib/students/firestore';
import { watchTexts } from './device';
import { addToDevice, recordText } from './record';

// Saves what someone does in the courses to their own account, so that it is there on every phone and computer.
// The device always has it first, so a lesson never waits for the internet and nothing is lost without it.
// In the account only the student and the teachers can open it: see “course” in firestore.rules.

/** waiting: it is on this device, and goes to the account as soon as that works. device: the account does not take it. */
export type Saving = 'saving' | 'saved' | 'waiting' | 'device';

export interface SavedCourse { record: string } // the text of a CourseRecord

const SAVE_AFTER = 20_000; // opening another page saves straight away
const READ_AGAIN = 120_000; // another device may have saved something, so read the account again after a longer break
const FIRST_RETRY = 20_000;
const LAST_RETRY = 300_000;

let status = { state: 'device' as Saving, news: 0 }; // news: how often the account brought something from another device
const watchers = new Set<() => void>();
const tell = (next: Partial<typeof status>) => {
  if (Object.entries(next).every(([k, v]) => status[k as keyof typeof status] === v)) return;
  status = { ...status, ...next };
  watchers.forEach((w) => w());
};
const watch = (w: () => void) => {
  watchers.add(w);
  return () => { watchers.delete(w); };
};
export const useAccount = () => useSyncExternalStore(watch, () => status);

interface Account { ready: Promise<void>; save: (leaving?: boolean) => void; close: () => void }
let open: Account | null = null;

/** Gives up on a request that hangs, so that a later one can try. */
const within = (ms: number) => {
  const c = new AbortController();
  window.setTimeout(() => c.abort(), ms);
  return c.signal;
};

function start(first: Session, path: string, key: string): Account {
  let session = first;
  let version: string | undefined; // of the document, as this device last saw it
  let inAccount = ''; // its text
  let readAt = 0; // 0: read the account before saving
  let running = false;
  let refused = false;
  let timer = 0;
  let retry = FIRST_RETRY;
  let firstRead: () => void;
  const ready = new Promise<void>((done) => { firstRead = done; });
  const mine = () => open === account;

  const token = async () => {
    if (Date.now() < session.expiresAt) return session.idToken;
    const now = loadSession();
    if (now?.uid !== session.uid) throw new Error('Someone else is signed in on this device now.');
    session = await validSession(now);
    return session.idToken;
  };

  const read = async () => {
    const doc = await getDoc<SavedCourse>(path, await token(), within(20_000));
    version = doc?.version;
    inAccount = doc?.data.record ?? '';
    readAt = Date.now();
    if (inAccount && addToDevice(key, inAccount) && mine()) tell({ news: status.news + 1 });
    firstRead();
  };

  const run = async (leaving = false) => {
    if (running || refused) return;
    running = true;
    window.clearTimeout(timer);
    timer = 0;
    try {
      for (let tries = 1; ; tries++) {
        if (!readAt) await read();
        const record = recordText(key, inAccount);
        if (record === inAccount) break;
        if (mine()) tell({ state: 'saving' });
        try {
          version = await replaceDoc(path, { record }, await token(), version, { keepalive: leaving, signal: within(20_000) });
          inAccount = record;
        } catch (e) {
          // Another device has saved something since. Read that first, and save both together.
          if (tries > 3 || !(e instanceof FirestoreError) || ![400, 404, 409].includes(e.status)) throw e;
          readAt = 0;
        }
      }
      retry = FIRST_RETRY;
      if (mine()) tell({ state: 'saved' });
    } catch (e) {
      refused = e instanceof FirestoreError && e.status === 403;
      if (mine()) {
        tell({ state: refused ? 'device' : 'waiting' });
        if (!refused) timer = window.setTimeout(run, retry);
        retry = Math.min(retry * 2, LAST_RETRY);
      }
    } finally {
      running = false;
      firstRead();
    }
  };

  const onChange = () => {
    if (running || refused || timer || recordText(key, inAccount) === inAccount) return;
    tell({ state: 'saving' });
    timer = window.setTimeout(run, SAVE_AFTER);
  };
  const onShow = () => {
    if (document.visibilityState === 'hidden') return void run(true);
    if (Date.now() - readAt < READ_AGAIN) return;
    refused = false;
    readAt = 0;
    run();
  };
  const onLeave = () => run(true);
  const onLine = () => run();
  const stopWatching = watchTexts(onChange);
  document.addEventListener('visibilitychange', onShow);
  window.addEventListener('pagehide', onLeave);
  window.addEventListener('online', onLine);

  const account: Account = {
    ready,
    save: run,
    close: () => {
      stopWatching();
      document.removeEventListener('visibilitychange', onShow);
      window.removeEventListener('pagehide', onLeave);
      window.removeEventListener('online', onLine);
      window.clearTimeout(timer);
      run(true);
    },
  };
  return account;
}

/** Joins this device with the account at ‘path’, and keeps saving to it until closeAccount. It is ready when the account has been read, or after three seconds. */
export async function openAccount(session: Session, path: string, key: string) {
  closeAccount();
  open = start(session, path, key);
  tell({ state: 'saving' });
  open.save();
  await Promise.race([open.ready, new Promise((done) => { window.setTimeout(done, 3000); })]);
}

export function closeAccount() {
  open?.close();
  open = null;
  tell({ state: 'device' });
}

/** Saves now, if there is anything new. */
export const saveNow = () => open?.save();
