import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Loader2, MailPlus, MessageCircle, RefreshCw, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { LoginError, type Session } from '@/lib/students/auth';
import { SEND_FROM, joinNames } from '@/lib/students/contact';
import { lettersFor, linkSent, type Family, type Letter } from '@/lib/students/families';
import type { FamilyLink } from '@/lib/students/family';
import { SUBJECT, familyLetter, letterWithLinks, subjectFor } from '@/lib/students/letter';
import { LIMIT, MAILS_AT_ONCE, mailsLeft, newRun, sendMail, sendMails, type Mail, type MailSetup } from '@/lib/students/mail';
import { RulesNeeded } from './FamilyLink';
import MailSteps from './MailSteps';

// One message to all families, each in an email of its own with only its own links.

const BIG = 'h-12 rounded-full px-6 text-base';
const GREEN = `${BIG} bg-emerald-700 hover:bg-emerald-800`;
const WHITE = `${BIG} border-2 border-amber-300 bg-white`;

const SLOW = 'Google makes only about 100 new links in one hour. Please go on with them later.';

const families = (n: number) => `${n} ${n === 1 ? 'family' : 'families'}`;
const namesOf = ({ children }: Letter | Family) => joinNames(children.map((c) => c.data.firstName));
const nameOf = (f: Letter | Family) => f.parent || namesOf(f);

interface Props {
  session: Session;
  lead: boolean; // the lead admin does the set-ups
  all: Family[];
  mail: MailSetup | null; // null: emails cannot be sent from here yet
  onMail: (mail: MailSetup) => void;
  onSent: (usernames: string[]) => void; // their parent link is on its way
  onWhatsApp: (families: Family[]) => void;
  onGmail: () => void; // the way without the set-up: one email in Gmail, without links
  onClose: () => void;
}

interface Failed { letter: Letter; why: string }
type Step =
  | { kind: 'write' }
  | { kind: 'sending'; done: number; total: number }
  | { kind: 'rules'; link: FamilyLink }
  | { kind: 'done'; sent: Letter[]; failed: Failed[]; waiting: Letter[]; stopped: string };

/** The database lets no parents in yet, so nothing is sent. */
class Closed extends Error {
  constructor(public link: FamilyLink) {
    super('closed');
  }
}

const EmailFamilies = ({ session, lead, all, mail, onMail, onSent, onWhatsApp, onGmail, onClose }: Props) => {
  const { toast } = useToast();
  const { letters, rest } = useMemo(() => lettersFor(all), [all]);
  const fresh = letters.filter((l) => !linkSent(l.children));
  const mixed = fresh.length > 0 && fresh.length < letters.length; // some have their link already

  const [step, setStep] = useState<Step>({ kind: 'write' });
  const [onlyFresh, setOnlyFresh] = useState(true);
  const [without, setWithout] = useState<Set<string>>(new Set());
  const [subject, setSubject] = useState(SUBJECT);
  const [words, setWords] = useState('');
  const [links, setLinks] = useState(true);
  const [group, setGroup] = useState(true);
  const [look, setLook] = useState(0);
  const [left, setLeft] = useState<number | null>(null);
  const [problem, setProblem] = useState('');
  const [again, setAgain] = useState(false); // the set-up is done once more
  const [trying, setTrying] = useState(false);
  const ids = useRef<Record<string, string>>({}); // of this message: whoever is tried again keeps the id, and gets nothing twice

  useEffect(() => {
    if (!mail) return;
    setProblem('');
    mailsLeft(mail).then(setLeft).catch((e: Error) => setProblem(e.message));
  }, [mail]);

  // Closing the page in the middle would leave some families without their email.
  const sending = step.kind === 'sending';
  useEffect(() => {
    if (!sending) return;
    const stay = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', stay);
    return () => window.removeEventListener('beforeunload', stay);
  }, [sending]);

  const list = links && mixed && onlyFresh ? fresh : letters;
  const chosen = list.filter((l) => !without.has(l.to));
  const shown = chosen.length ? chosen[look % chosen.length] : undefined;
  const canSend = Boolean(shown && subject.trim() && (links || words.trim())) && !trying && !problem;

  const mailFor = async (letter: Letter): Promise<Omit<Mail, 'id' | 'to'>> => {
    const students = letter.children.map((c) => c.data);
    if (!links) return { subject: subject.trim(), ...familyLetter({ parent: letter.parent, words, group }) };
    const { closed, ...made } = await letterWithLinks(session, letter.parent, students, { subject, words, group });
    if (closed) throw new Closed(closed);
    return { subject: made.subject, text: made.text, html: made.html };
  };

  const send = async (to: Letter[], before: Letter[] = []) => {
    const sent = [...before], failed: Failed[] = [];
    let stopped = '';
    setStep({ kind: 'sending', done: 0, total: to.length });
    try {
      for (let i = 0; i < to.length && !stopped; i += MAILS_AT_ONCE) {
        const few = (await Promise.all(to.slice(i, i + MAILS_AT_ONCE).map(async (letter) => {
          try {
            const id = (ids.current[letter.to] ??= newRun());
            return [{ letter, mail: { id, to: [letter.to], ...(await mailFor(letter)) } }];
          } catch (e) {
            if (e instanceof Closed) throw e;
            if (e instanceof LoginError && e.code === 'TOO_MANY_ATTEMPTS_TRY_LATER') stopped = SLOW;
            else failed.push({ letter, why: (e as Error).message });
            return [];
          }
        }))).flat();
        const answer = await sendMails(mail!, few.map((m) => m.mail));
        for (const { letter, mail: { id } } of few) {
          if (answer.sent.includes(id)) { sent.push(letter); if (links) onSent(letter.children.map((c) => c.data.username)); }
          else if (answer.failed[id]) failed.push({ letter, why: answer.failed[id] });
          else stopped = LIMIT;
        }
        setLeft(answer.left);
        setStep({ kind: 'sending', done: Math.min(i + MAILS_AT_ONCE, to.length), total: to.length });
      }
    } catch (e) {
      if (e instanceof Closed) return setStep({ kind: 'rules', link: e.link });
      stopped = (e as Error).message;
    }
    setStep({ kind: 'done', sent, failed, stopped, waiting: to.filter((l) => !sent.includes(l) && !failed.some((f) => f.letter === l)) });
  };

  const start = () => {
    if (window.confirm(`Send ${chosen.length === 1 ? '1 email' : `${chosen.length} emails`} now? Every family gets its own.`)) send(chosen);
  };

  const sendToMe = async (letter: Letter) => {
    setTrying(true);
    try {
      await sendMail(mail!, { to: [SEND_FROM], ...(await mailFor(letter)) });
      setLeft((n) => n && n - 1);
      toast({ title: 'Sent to you', description: `Look in the inbox of ${SEND_FROM}. It is the email for ${nameOf(letter)}.` });
    } catch (e) {
      if (e instanceof Closed) setStep({ kind: 'rules', link: e.link });
      else toast({ title: 'Not sent', description: (e as Error).message, variant: 'destructive' });
    } finally {
      setTrying(false);
    }
  };

  const later = step.kind === 'done' ? [...step.waiting, ...step.failed.map((f) => f.letter)] : [];
  const setUp = !mail || again;
  const write = !setUp && step.kind === 'write';
  return (
    <Dialog open onOpenChange={(open) => !open && !sending && onClose()}>
      <DialogContent className={`max-h-[92vh] overflow-y-auto rounded-3xl p-5 sm:p-7 ${write ? 'max-w-5xl' : 'max-w-2xl'}`}>
        <DialogHeader>
          <DialogTitle className="pr-6 text-2xl">{setUp ? 'Send emails with one press' : 'Email all families'}</DialogTitle>
          <DialogDescription className="text-base">
            {!setUp ? 'You write one message. Every family gets its own email, and only its own link is in it.'
              : lead ? `${SEND_FROM} needs one set-up first. It is easiest on a computer. After that, one press sends every family its own email with its own link.`
                : 'This needs one set-up. Please ask the lead teacher to press “Email all families” too. It shows them what to do.'}
          </DialogDescription>
        </DialogHeader>

        {setUp && lead && <MailSteps session={session} onReady={(m) => { setAgain(false); onMail(m); }} />}
        {!mail && <button type="button" className="justify-self-start text-left font-semibold text-emerald-800 underline underline-offset-4" onClick={onGmail}>Not now: open one email to all families in Gmail, without links</button>}
        {mail && again && <button type="button" className="justify-self-start font-semibold text-emerald-800 underline underline-offset-4" onClick={() => setAgain(false)}>Back</button>}

        {write && (
          <>
            {problem && (
              <div role="alert" className="flex flex-wrap items-center gap-3 rounded-2xl bg-red-50 p-4 text-red-900">
                <p className="flex-1 basis-60">Emails cannot be sent at the moment. {problem}</p>
                <Button variant="outline" className="rounded-full bg-white" onClick={() => { setProblem(''); mailsLeft(mail).then(setLeft).catch((e: Error) => setProblem(e.message)); }}><RefreshCw className="mr-2 h-4 w-4" />Try again</Button>
                {lead && <Button variant="outline" className="rounded-full bg-white" onClick={() => setAgain(true)}>See the set-up</Button>}
              </div>
            )}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="min-w-0 space-y-5">
                <fieldset>
                  <legend className="mb-2 text-lg font-bold text-slate-900">Who gets it</legend>
                  {links && mixed ? (
                    <div className="grid grid-cols-2 gap-2">
                      {([[true, 'No link yet', fresh.length], [false, 'All families', letters.length]] as const).map(([value, label, n]) => (
                        <button key={label} type="button" aria-pressed={onlyFresh === value} onClick={() => setOnlyFresh(value)} className={`rounded-2xl border-2 px-3 py-2.5 text-left ${onlyFresh === value ? 'border-emerald-700 bg-emerald-50' : 'border-slate-200 bg-white'}`}>
                          <span className="block text-2xl font-bold text-slate-900">{n}</span><span className="font-semibold text-slate-700">{label}</span>
                        </button>
                      ))}
                    </div>
                  ) : <p className="rounded-2xl border-2 border-emerald-700 bg-emerald-50 px-4 py-2.5 text-slate-900"><b className="text-2xl">{letters.length}</b> {letters.length === 1 ? 'family' : 'families'} with an email address{links && letters.length > 0 && !fresh.length && '. All of them have got their link before'}</p>}
                  {list.length > 0 && (
                    <details className="mt-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5">
                      <summary className="cursor-pointer font-semibold text-emerald-800">See the names, or leave someone out</summary>
                      <ul className="mt-2 max-h-60 space-y-1 overflow-y-auto pr-1">
                        {list.map((l, i) => (
                          <li key={l.to} className="flex items-start gap-3 py-1.5">
                            <Checkbox id={`gets-${i}`} className="mt-0.5 h-5 w-5" checked={!without.has(l.to)} onCheckedChange={(on) => setWithout((w) => { const n = new Set(w); if (on) n.delete(l.to); else n.add(l.to); return n; })} />
                            <label htmlFor={`gets-${i}`} className="min-w-0 flex-1 cursor-pointer leading-snug"><b>{l.parent || 'Family'}</b> · {namesOf(l)}<span className="block break-all text-sm text-slate-600">{l.to}</span></label>
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                  {rest.length > 0 && <p className="mt-2 text-sm text-slate-700">{families(rest.length)} {rest.length === 1 ? 'has' : 'have'} no email address: {joinNames(rest.map(nameOf))}. <button type="button" className="font-semibold text-emerald-800 underline underline-offset-4" onClick={() => onWhatsApp(rest)}>Send {rest.length === 1 ? 'this one' : 'theirs'} on WhatsApp</button></p>}
                </fieldset>
                <div className="space-y-1.5">
                  <Label htmlFor="mail-subject" className="text-base font-bold">Subject</Label>
                  <Input id="mail-subject" className="h-11 text-base" value={subject} maxLength={150} onChange={(e) => setSubject(e.target.value)} placeholder="Such as: Workshop update" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="mail-words" className="text-base font-bold">Your message</Label>
                  <Textarea id="mail-words" rows={6} className="text-base" value={words} maxLength={5000} onChange={(e) => setWords(e.target.value)} placeholder={links ? 'Write what you want to tell the families. If you leave this empty, they get the greeting and their link.' : 'Write what you want to tell the families.'} />
                </div>
                <div className="space-y-3">
                  {([
                    ['mail-links', links, (on: boolean) => { setLinks(on); setSubject((s) => (on ? s || SUBJECT : s === SUBJECT ? '' : s)); }, 'Every family’s own parent link', 'They see only their own children.'],
                    ['mail-group', group, setGroup, 'The parents’ WhatsApp group', 'A button to join it.'],
                  ] as const).map(([id, on, set, label, more]) => (
                    <div key={id} className="flex items-start gap-3">
                      <Checkbox id={id} className="mt-0.5 h-6 w-6" checked={on} onCheckedChange={(c) => set(c === true)} />
                      <label htmlFor={id} className="cursor-pointer leading-snug"><b className="text-slate-900">{label}</b><span className="block text-sm text-slate-600">{more}</span></label>
                    </div>
                  ))}
                </div>
              </div>

              <section aria-label="How it looks" className="min-w-0">
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <h3 className="text-lg font-bold text-slate-900">{shown ? `For ${nameOf(shown)}` : 'Nobody is chosen'}</h3>
                  {chosen.length > 1 && <button type="button" className="inline-flex shrink-0 items-center gap-1 font-semibold text-emerald-800 underline underline-offset-4" onClick={() => setLook((n) => (n + 1) % chosen.length)}>Next family<ArrowRight aria-hidden className="h-4 w-4" /></button>}
                </div>
                {shown && (
                  <div className="overflow-hidden rounded-2xl border-2 border-amber-200">
                    <p className="break-words border-b border-amber-200 bg-white px-4 py-2.5 text-sm text-slate-700">To: {shown.to}<br />Subject: <b className="text-slate-900">{subjectFor(links ? shown.children.map((c) => c.data.firstName) : [], subject) || '…'}</b></p>
                    {/* The words in it were made safe in letter.ts. Its buttons are only to look at. */}
                    <div className="pointer-events-none" {...{ inert: '' }} dangerouslySetInnerHTML={{ __html: familyLetter({ parent: shown.parent, words, group, children: links ? shown.children.map(({ data }) => ({ name: data.firstName, link: { username: data.username, key: data.familyKey ?? '' } })) : [] }).html }} />
                  </div>
                )}
              </section>
            </div>
            <div className="sticky -bottom-5 -mx-5 -mb-5 grid grid-cols-2 gap-2 border-t border-amber-200 bg-[#fffdf6] px-5 py-3 sm:-bottom-7 sm:-mx-7 sm:-mb-7 sm:flex sm:items-center sm:px-7 sm:py-4">
              <p className="col-span-2 text-sm text-slate-700 sm:flex-1">
                {left !== null && (left < chosen.length ? `Gmail sends to only ${left} more addresses today. The others stay on the list for tomorrow. ` : `Gmail sends to ${left} more addresses today. `)}
                {lead && <button type="button" className="underline underline-offset-4" onClick={() => setAgain(true)}>See the set-up</button>}
              </p>
              <Button variant="outline" className={`${WHITE} max-sm:px-2 max-sm:text-sm`} disabled={!canSend} onClick={() => shown && sendToMe(shown)}>{trying ? <Loader2 className="h-5 w-5 animate-spin sm:mr-2" /> : <MailPlus className="h-5 w-5 max-sm:hidden sm:mr-2" />}Send it to me first</Button>
              <Button className={`${GREEN} max-sm:px-2 max-sm:text-sm`} disabled={!canSend} onClick={start}><Send className="h-5 w-5 max-sm:hidden sm:mr-2" />Send to {families(chosen.length)}</Button>
            </div>
          </>
        )}

        {!setUp && step.kind === 'sending' && (
          <div role="status" className="space-y-4 py-8 text-center">
            <p className="flex items-center justify-center gap-3 text-xl font-bold text-slate-900"><Loader2 aria-hidden className="h-6 w-6 animate-spin text-emerald-700" />{step.done} of {families(step.total)}</p>
            <div className="h-4 overflow-hidden rounded-full bg-emerald-100"><div className="h-full rounded-full bg-gradient-to-r from-emerald-700 to-amber-400 transition-all" style={{ width: `${Math.max(4, (step.done / step.total) * 100)}%` }} /></div>
            <p className="text-slate-700">Please keep this page open until it is finished.</p>
          </div>
        )}

        {!setUp && step.kind === 'rules' && <RulesNeeded link={step.link} lead={lead} onWorks={() => setStep({ kind: 'write' })} />}

        {!setUp && step.kind === 'done' && (
          <div className="space-y-4">
            {step.sent.length > 0 && (
              <div role="status" className="flex items-center gap-4 rounded-2xl bg-emerald-50 p-4 text-emerald-950">
                <CheckCircle2 aria-hidden className="h-10 w-10 shrink-0 text-emerald-700" />
                <p><b className="block text-xl">Sent to {families(step.sent.length)}, alhamdulillah</b>{links ? 'Every family got its own email with its own link.' : 'Every family got its own email.'}</p>
              </div>
            )}
            {step.waiting.length > 0 && (
              <div role="alert" className="space-y-3 rounded-2xl bg-amber-50 p-4 text-slate-900">
                <p><b>{families(step.waiting.length)} {step.waiting.length === 1 ? 'is' : 'are'} still waiting: {joinNames(step.waiting.map(nameOf))}.</b> {step.stopped}</p>
                {step.stopped === LIMIT ? <p>{links ? 'Open this window again tomorrow. “No link yet” shows who is left.' : 'Open this window again tomorrow, and choose only these families.'}</p> : <Button variant="outline" className="rounded-full bg-white" onClick={() => send(later, step.sent)}><RefreshCw className="mr-2 h-4 w-4" />Go on with them</Button>}
              </div>
            )}
            {step.failed.length > 0 && (
              <div role="alert" className="space-y-3 rounded-2xl bg-red-50 p-4 text-red-900">
                <p className="font-bold">Not sent to {families(step.failed.length)}</p>
                <ul className="list-disc space-y-1 pl-5">{step.failed.map(({ letter, why }) => <li key={letter.to}><b>{nameOf(letter)}</b> ({letter.to}): {why}</li>)}</ul>
                <Button variant="outline" className="rounded-full bg-white" onClick={() => send(later, step.sent)}><RefreshCw className="mr-2 h-4 w-4" />Try them again</Button>
              </div>
            )}
            {rest.length > 0 && links && (
              <div className="space-y-3 rounded-2xl border-2 border-amber-200 bg-white p-4 text-slate-900">
                <p><b>{families(rest.length)} {rest.length === 1 ? 'has' : 'have'} no email address:</b> {joinNames(rest.map(nameOf))}.</p>
                <Button className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={() => onWhatsApp(rest)}><MessageCircle className="mr-2 h-4 w-4" />Send {rest.length === 1 ? 'this one' : 'theirs'} on WhatsApp</Button>
              </div>
            )}
            <div className="flex flex-wrap justify-between gap-2">
              <Button variant="outline" className={WHITE} onClick={() => { ids.current = {}; setWords(''); setStep({ kind: 'write' }); }}>Write another message</Button>
              <Button className={GREEN} onClick={onClose}>Close</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default EmailFamilies;
