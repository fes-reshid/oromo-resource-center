import type { Student } from './api';
import { firstNameOf, validEmail } from './contact';
import type { Doc } from './firestore';

// Which children belong to which family, and which email goes to whom.

export interface Family {
  key: string;
  parent: string;
  emails: string[];
  phone: string;
  children: Doc<Student>[];
}

const emailOf = ({ data }: Doc<Student>) => (data.parentEmail || '').trim().toLowerCase();

/** The last nine digits. Empty when there is no number, or one that only fills the box (0400 000 000, 0412 345 678): it would join strangers. */
const phoneKey = (phone: string) => {
  const digits = (phone || '').replace(/\D/g, '').slice(-9);
  return digits.length === 9 && new Set(digits).size > 3 && !'0123456789'.includes(digits.slice(1)) ? digits : '';
};

/** Groups students into families by parent email, joining entries that share a parent phone. */
export function groupFamilies(students: Doc<Student>[]): Family[] {
  const parentOf = new Map<string, string>();
  const find = (k: string): string => {
    const p = parentOf.get(k) ?? k;
    if (p === k) return k;
    const root = find(p);
    parentOf.set(k, root);
    return root;
  };
  const join = (a: string, b: string) => {
    const ra = find(a), rb = find(b);
    if (ra !== rb) parentOf.set(rb, ra);
  };
  const live = students.filter((s) => s.data.active !== false);
  for (const s of live) {
    const me = `s:${s.id}`;
    parentOf.set(me, parentOf.get(me) ?? me);
    if (emailOf(s)) join(me, `e:${emailOf(s)}`);
    if (phoneKey(s.data.parentPhone)) join(me, `p:${phoneKey(s.data.parentPhone)}`);
  }
  const groups = new Map<string, Doc<Student>[]>();
  for (const s of live) {
    const r = find(`s:${s.id}`);
    groups.set(r, [...(groups.get(r) ?? []), s]);
  }
  return [...groups.entries()]
    .map(([key, children]) => ({
      key,
      parent: parentIn(children),
      emails: [...new Set(children.map(emailOf).filter(validEmail))],
      phone: children.map((c) => c.data.parentPhone).find(phoneKey) || '',
      children: [...children].sort((a, b) => a.data.firstName.localeCompare(b.data.firstName)),
    }))
    .sort((a, b) => a.parent.localeCompare(b.parent));
}

const parentIn = (children: Doc<Student>[]) => firstNameOf(children.map((c) => c.data.parentName).find((n) => n?.trim()) ?? '');

/** The families’ parent link was sent for all of these children. */
export const linkSent = (children: Doc<Student>[]) => children.every((c) => c.data.familySentAt);

/** One email to one address. */
export interface Letter {
  to: string;
  parent: string;
  children: Doc<Student>[];
}

/**
 * Nobody reads these before they go out, so an address gets only the children who were registered with it.
 * A child without an address goes to the family’s one address. ‘rest’ are the children no email reaches.
 */
export function lettersFor(families: Family[]): { letters: Letter[]; rest: Family[] } {
  const letters: Letter[] = [], rest: Family[] = [];
  for (const f of families) {
    const reached = f.emails.map((to) => {
      const children = f.emails.length === 1 ? f.children : f.children.filter((c) => emailOf(c) === to);
      return { to, parent: parentIn(children) || f.parent, children };
    });
    letters.push(...reached);
    const missed = f.children.filter((c) => !reached.some((l) => l.children.includes(c)));
    if (missed.length) rest.push({ ...f, emails: [], children: missed });
  }
  return { letters, rest };
}
