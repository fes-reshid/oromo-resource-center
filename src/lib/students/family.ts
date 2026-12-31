import { readText, writeText } from '@/lib/course/device';
import type { Practice } from '@/lib/course/summary';
import { getStudent, listPractice, listProgress, updateStudent, type ProgressEntry } from './api';
import { LoginError, createLogin, deleteLogin, openLogin, type Session } from './auth';
import { STUDENT_EMAIL_DOMAIN } from './config';
import { FirestoreError } from './firestore';

// The family link: whoever has it sees what one student has learnt, without a password.
// A sign-in of its own is inside the link. It can only look, and only at this student: see isFamily in firestore.rules.

const PAGE = 'https://oromorc.org/family';
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789'; // none of them looks like another one
const LENGTH = 34;
const NAME = 10; // the first letters name the sign-in, the others are its password

export interface FamilyLink { username: string; key: string }

const makeKey = () => Array.from(crypto.getRandomValues(new Uint32Array(LENGTH)), (n) => LETTERS[n % LETTERS.length]).join('');
const signInOf = (key: string) => [`family.${key.slice(0, NAME)}@${STUDENT_EMAIL_DOMAIN}`, key.slice(NAME)] as const;
const removeSignIn = (key: string) => openLogin(...signInOf(key)).then(({ session }) => deleteLogin(session)).catch(() => undefined);

/** The secret part comes after the #, which a browser never sends to a website. */
export const familyHash = ({ username, key }: FamilyLink) => `#${username}/${key}`;
export const familyAddress = (link: FamilyLink) => PAGE + familyHash(link);

export function readFamilyAddress(hash: string): FamilyLink | null {
  const [, username, key] = hash.match(/^#([\w.-]+)\/([a-z0-9]+)$/i) ?? [];
  return key?.length === LENGTH ? { username, key: key.toLowerCase() } : null;
}

/**
 * The key of a student's family link, made now when there is none yet.
 * With ‘renew’ there is always a new one, and the old link stops working. Only a teacher can do that.
 */
export async function familyKeyOf(s: Session, username: string, renew = false): Promise<string> {
  const student = await getStudent(s, username); // read again: someone else may have made one in the meantime
  if (!student) throw new Error('This student is not on the list any more.');
  if (student.familyKey && !renew) return student.familyKey;
  const key = makeKey();
  const familyUid = await createLogin(...signInOf(key), student.firstName);
  try {
    await updateStudent(s, username, { familyUid, familyKey: key });
  } catch (err) {
    void removeSignIn(key);
    throw err;
  }
  if (student.familyKey) void removeSignIn(student.familyKey);
  return key;
}

export interface FamilyView {
  name: string;
  practice: Practice | null; // null: has not opened a course yet
  lessons: ProgressEntry[]; // what teachers have written, newest first
}

/** What the family sees. */
export async function openFamilyLink({ username, key }: FamilyLink): Promise<FamilyView> {
  const { session, name } = await openLogin(...signInOf(key));
  const [practices, lessons] = await Promise.all([listPractice(session, [username]), listProgress(session, username)]);
  return { name: name || 'Your child', practice: practices[username] ?? null, lessons: lessons.map((d) => d.data) };
}

export type LinkState = 'works' | 'gone' | 'rules';

/** ‘gone’: the sign-in inside it was deleted. ‘rules’: the newest firestore.rules are not published yet, and before that the database lets no family in. */
export async function checkFamilyLink(link: FamilyLink): Promise<LinkState> {
  try {
    await openFamilyLink(link);
    return 'works';
  } catch (e) {
    if (e instanceof FirestoreError && e.status === 403) return 'rules';
    if (e instanceof LoginError && e.code !== 'TOO_MANY_ATTEMPTS_TRY_LATER') return 'gone';
    throw e;
  }
}

/** The message a teacher sends. */
export function familyMessage(parent: string, children: { name: string; link: FamilyLink }[]) {
  const one = children.length === 1;
  return `Assalamu alaikum${parent ? ` ${parent}` : ''},\n\n` +
    `Tap ${one ? 'this link' : 'these links'} to see how ${one ? children[0].name : 'your children'} ${one ? 'is' : 'are'} doing in the courses of the Oromo Resource Centre. You need no password.\n\n` +
    children.map(({ name, link }) => `${one ? '' : `${name}:\n`}${familyAddress(link)}\n\n`).join('') +
    `Please keep the ${one ? 'link' : 'links'} and share ${one ? 'it' : 'them'} only in your family. ${one ? 'It always shows' : 'They always show'} the newest progress.\n\nORC`;
}

/** The message a student sends to their own family. */
export const myFamilyMessage = (link: FamilyLink) =>
  `Assalamu alaikum! Tap this link to see what I have learnt in my courses at the Oromo Resource Centre. You need no password.\n\n${familyAddress(link)}`;

// ---------------------------------------------------------------------------
// The links opened on this phone, so that a parent finds every child again
// ---------------------------------------------------------------------------

export interface KeptFamily extends FamilyLink { name: string }

const KEPT = 'orc-families';

export function keptFamilies(): KeptFamily[] {
  try {
    const list: unknown = JSON.parse(readText(KEPT) ?? '[]');
    return Array.isArray(list) ? list.filter((f) => f && [f.username, f.key, f.name].every((x) => typeof x === 'string')) : [];
  } catch {
    return [];
  }
}
const others = (username: string) => keptFamilies().filter((f) => f.username !== username);
export const keepFamily = (f: KeptFamily) => writeText(KEPT, JSON.stringify([f, ...others(f.username)]));
export const forgetFamily = ({ username }: FamilyLink) => writeText(KEPT, JSON.stringify(others(username)));
