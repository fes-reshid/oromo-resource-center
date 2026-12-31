import { type Session, validSession } from './auth';
import { FirestoreError, getDoc, replaceDoc } from './firestore';
import sender from './gmail-sender.gs?raw';

// Emails that the teachers’ page sends by itself, from the centre’s own Gmail.
// A browser cannot send emails. A small program in that Google account does it (gmail-sender.gs, put there once by the lead admin):
// this page hands it the finished emails, together with a secret key.

/** Kept with a student who does not exist: only teachers can open that, also with the rules of today. No username starts with a _. */
const PLACE = 'students/_centre/progress/email';

export interface MailSetup {
  key: string;
  url: string; // where the program answers. Empty until the set-up is finished
}

const token = async (s: Session) => (await validSession(s)).idToken;
const LETTERS = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const getMailSetup = async (s: Session) => (await getDoc<MailSetup>(PLACE, await token(s)))?.data ?? null;

/** Before the set-up starts. The key stays the same if someone stops half-way and comes back later. */
export async function startMailSetup(s: Session): Promise<MailSetup> {
  const old = await getMailSetup(s);
  if (old) return old;
  const fresh = { key: Array.from(crypto.getRandomValues(new Uint32Array(32)), (n) => LETTERS[n % LETTERS.length]).join(''), url: '' };
  try {
    await replaceDoc(PLACE, fresh, await token(s));
    return fresh;
  } catch (e) {
    if (e instanceof FirestoreError && [400, 409].includes(e.status)) return (await getMailSetup(s)) ?? fresh; // someone else was a moment faster
    throw e;
  }
}

export async function saveMailSetup(s: Session, setup: MailSetup) {
  const t = await token(s);
  await replaceDoc(PLACE, { ...setup }, t, (await getDoc(PLACE, t))?.version);
}

/** What the lead admin pastes in Google. */
export const senderText = (key: string) => sender.replace('%KEY%', key);

/** The address that Google shows at the end, also out of a longer text or from its “Deployment ID”. The emails go nowhere else. */
export const readSenderAddress = (text: string) =>
  text.match(/https:\/\/script\.google\.com\/(?:macros|a\/macros\/[\w.-]+|a\/[\w.-]+\/macros)\/s\/[\w-]+\/exec\b/)?.[0] ??
  (/^AKfy[\w-]{20,}$/.test(text.trim()) ? `https://script.google.com/macros/s/${text.trim()}/exec` : '');

export interface Mail { id: string; to: string[]; subject: string; text: string; html: string }

interface Answer { problem?: string; sent?: string[]; failed?: { id: string; problem: string }[]; left?: number }

export type MailProblem = 'offline' | 'silent' | 'key' | 'other';
export class MailError extends Error {
  constructor(public code: MailProblem, message: string) {
    super(message);
  }
}

const SAYS: Record<MailProblem, string> = {
  offline: 'There is no internet at the moment.',
  silent: 'Google did not answer.',
  key: 'The text in Google is not the newest one from this page.',
  other: 'Google could not send it.',
};
const problem = (code: MailProblem, more = '') => new MailError(code, `${SAYS[code]}${more && ` It says: ${more}`}`);

async function ask({ url, key }: MailSetup, mails: Mail[]): Promise<Answer> {
  const to = readSenderAddress(url);
  if (!to) throw problem('silent');
  const stop = new AbortController();
  const clock = setTimeout(() => stop.abort(), 90_000);
  let answer: Answer;
  try {
    // Sent as plain text on purpose: before it sends JSON to another website, a browser first asks for permission, and Google does not answer that.
    const res = await fetch(to, { method: 'POST', body: JSON.stringify({ key, mails }), signal: stop.signal });
    answer = await res.json();
  } catch {
    throw problem(navigator.onLine === false ? 'offline' : 'silent');
  } finally {
    clearTimeout(clock);
  }
  if (answer.problem) throw answer.problem === 'key' ? problem('key') : problem('other', answer.problem);
  return answer;
}

/** So many emails go in one request: few enough to see that it moves on. */
export const MAILS_AT_ONCE = 5;

export interface Sent { sent: string[]; failed: Record<string, string>; left: number }

/** Sends a few emails. Without an answer it asks again: the program knows the ids, and sends nothing twice. */
export async function sendMails(setup: MailSetup, mails: Mail[]): Promise<Sent> {
  for (let tries = 1; ; tries++) {
    try {
      const { sent = [], failed = [], left = 0 } = await ask(setup, mails);
      return { sent, failed: Object.fromEntries(failed.map((f) => [f.id, f.problem])), left };
    } catch (e) {
      if (tries === 3 || !(e instanceof MailError) || e.code === 'key' || e.code === 'other') throw e;
      await new Promise((done) => setTimeout(done, tries * 2000));
    }
  }
}

/** Asks the program whether it is there. The answer: to how many addresses Gmail still sends today. */
export const mailsLeft = async (setup: MailSetup) => (await sendMails(setup, [])).left;

/** A name for emails that belong together. */
export const newRun = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const LIMIT = 'Gmail has sent as many emails as it allows in one day, about 100 addresses. It goes on tomorrow.';

const unsure = new Map<string, string>(); // emails without an answer from Google. When they are tried again, they keep their id

/** Sends one email, or throws an error that says why not. */
export async function sendMail(setup: MailSetup, { to, subject, text, html }: Omit<Mail, 'id'>) {
  const what = [to, subject, text].join('|');
  const id = unsure.get(what) ?? newRun();
  unsure.set(what, id);
  const { sent, failed } = await sendMails(setup, [{ id, to, subject, text, html }]);
  unsure.delete(what);
  if (!sent.length) throw failed[id] ? problem('other', failed[id]) : new MailError('other', LIMIT);
}
