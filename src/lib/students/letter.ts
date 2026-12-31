import type { Student } from './api';
import type { Session } from './auth';
import { joinNames } from './contact';
import { familyAddress, linkToSend, type FamilyLink } from './family';

// What a family reads: once as plain text (WhatsApp, and mail programs that show no design), once as an email with buttons.

export const WHATSAPP_GROUP = 'https://chat.whatsapp.com/CSTxqbN7D5mChLLTg1uPim';

export interface ChildLink { name: string; link: FamilyLink }

interface Extras {
  subject?: string;
  words?: string; // what the teacher wrote
  group?: boolean; // the parents’ WhatsApp group
}
interface Parts extends Extras {
  parent: string;
  children?: ChildLink[]; // with their own links
}

/** The subject as long as the teacher has not written another one: it has the children’s names in it. */
export const SUBJECT = 'How your child is doing at the Oromo Resource Centre';
export const subjectFor = (names: string[], typed = SUBJECT) =>
  typed === SUBJECT && names.length ? `How ${joinNames(names)} ${names.length === 1 ? 'is' : 'are'} doing at the Oromo Resource Centre` : typed.trim();

const safe = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
/** Words that someone has typed, with links that can be tapped. */
const typed = (s: string) => s.split(/(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)])/).map((part, i) => (i % 2 ? `<a href="${safe(part)}" style="color:#047857">${safe(part)}</a>` : safe(part))).join('').replace(/\n/g, '<br>');
const line = (html: string, style = '') => `<p style="margin:0 0 18px;${style}">${html}</p>`;
const button = (href: string, label: string, colours: string) =>
  `<a href="${safe(href)}" style="display:inline-block;padding:13px 26px;border-radius:999px;font-weight:bold;text-decoration:none;${colours}">${safe(label)}</a>`;
const page = (html: string) =>
  '<div style="background:#f6f1e4;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#1f2937">' +
  '<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #ead9a8;border-radius:18px;overflow:hidden">' +
  '<div style="background:#065f46;border-bottom:4px solid #e9b949;padding:18px 24px;font-family:Georgia,serif;font-size:21px;color:#fdf3d1">Oromo Resource Centre</div>' +
  `<div style="padding:24px 24px 8px">${html}</div></div></div>`;
const GREEN = 'background:#047857;border:2px solid #047857;color:#ffffff';
const WHITE = 'background:#ffffff;border:2px solid #d9a441;color:#065f46';

export function familyLetter({ parent, children = [], words = '', group = false }: Parts): { text: string; html: string } {
  const one = children.length === 1;
  const hello = `Assalamu alaikum${parent ? ` ${parent}` : ''},`;
  const doing = `to see how ${one ? `${children[0]?.name} is` : 'your children are'} doing in the courses of the Oromo Resource Centre. You need no password.`;
  const keep = `Please keep the ${one ? 'link' : 'links'} and share ${one ? 'it' : 'them'} only in your family. ${one ? 'It always shows' : 'They always show'} the newest progress.`;
  const join = 'Please also join our parents’ WhatsApp group for updates:';

  const text = [
    hello,
    words.trim(),
    ...(children.length ? [`Tap ${one ? 'this link' : 'these links'} ${doing}`, ...children.map(({ name, link }) => `${one ? '' : `${name}:\n`}${familyAddress(link)}`), keep] : []),
    group && `${join} ${WHATSAPP_GROUP}`,
    'ORC',
  ].filter(Boolean).join('\n\n');

  const html = page(
    line(safe(hello)) +
    (words.trim() ? line(typed(words.trim())) : '') +
    (children.length ? line(safe(`Tap the ${one ? 'button' : 'buttons'} ${doing}`)) + children.map(({ name, link }) => line(button(familyAddress(link), `See how ${name} is doing`, GREEN))).join('') + line(safe(keep), 'font-size:14px;color:#4b5563') : '') +
    (group ? line(safe(join)) + line(button(WHATSAPP_GROUP, 'Join the WhatsApp group', WHITE)) : '') +
    line('ORC'),
  );

  return { text, html };
}

/** A finished text as an email in the same design. */
export const textAsEmail = (text: string) => page(line(typed(text)));

export interface ReadyLetter { subject: string; text: string; html: string; links: FamilyLink[]; closed?: FamilyLink }

/** Everything for one message. Makes the links that are missing. ‘closed’ is a link that cannot open yet: the newest database rules are not published. */
export async function letterWithLinks(s: Session, parent: string, students: Student[], extras: Extras = {}): Promise<ReadyLetter> {
  const made = await Promise.all(students.map((c) => linkToSend(s, c.username)));
  const children = made.map(({ link }, i) => ({ name: students[i].firstName, link }));
  return {
    subject: subjectFor(children.map((c) => c.name), extras.subject),
    ...familyLetter({ ...extras, parent, children }),
    links: made.map((m) => m.link),
    closed: made.find((m) => m.is === 'rules')?.link,
  };
}
