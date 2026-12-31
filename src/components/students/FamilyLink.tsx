import { useEffect, useState } from 'react';
import { ArrowRight, Copy, ExternalLink, HeartHandshake, Loader2, Mail, MessageCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import type { Session } from '@/lib/students/auth';
import type { Student } from '@/lib/students/api';
import { SEND_FROM, firstNameOf, gmailLink, joinNames, validEmail, whatsAppLink } from '@/lib/students/contact';
import { checkFamilyLink, familyAddress, familyKeyOf, linkToSend, myFamilyMessage, type FamilyLink } from '@/lib/students/family';
import { FirestoreError } from '@/lib/students/firestore';
import { letterWithLinks, type ReadyLetter } from '@/lib/students/letter';
import { sendMail, type MailSetup } from '@/lib/students/mail';
import { RulesSteps } from './RulesNotice';

// Sending a family the link to their child’s progress: by a teacher, or by the student.

const BIG = 'h-12 rounded-full text-base';
const GREEN = `${BIG} bg-emerald-700 hover:bg-emerald-800`;
const WHITE = `${BIG} border-2 border-amber-300 bg-white`;

const useCopy = () => {
  const { toast } = useToast();
  return async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: 'Copied', description: what });
    } catch {
      toast({ title: 'Not copied', description: 'This browser does not allow it. Press on the text for a moment, and copy it there.', variant: 'destructive' });
    }
  };
};

/** Shown instead of a message while the database does not let parents in. Only the lead admin can publish its rules. */
export const RulesNeeded = ({ link, lead, onWorks }: { link: FamilyLink; lead: boolean; onWorks: () => void }) => (
  <section aria-label="One step is left" className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-slate-900">
    <h3 className="text-lg font-bold">One step is left in Firebase</h3>
    <p className="mt-1">The link is ready, but your database does not let parents in yet.{lead ? ' It needs the newest rules.' : ' Please ask the lead teacher to press “Parent link” too. It shows them what to do.'}</p>
    {lead && <RulesSteps check={async () => (await checkFamilyLink(link)) === 'works'} works="Parents can open their links now." onWorks={onWorks} />}
  </section>
);

interface Props {
  session: Session;
  lead: boolean; // the lead admin can publish the database rules
  mail: MailSetup | null; // when emails can be sent from here
  students: Student[]; // the children of one family
  next?: { name: string; onOpen: () => void }; // the next family that has no link yet
  onSent: (usernames: string[]) => void;
  onClose: () => void;
}

type State = { kind: 'making' } | { kind: 'failed'; text: string } | { kind: 'ready'; letter: ReadyLetter };

export const FamilyLinkDialog = ({ session, lead, mail, students, next, onSent, onClose }: Props) => {
  const copy = useCopy();
  const [state, setState] = useState<State>({ kind: 'making' });
  const [note, setNote] = useState<{ text: string; bad?: boolean } | null>(null);
  const [sending, setSending] = useState(false);

  const find = (key: 'parentName' | 'parentPhone') => students.map((s) => s[key]).find((v) => v?.trim()) ?? '';
  const parent = firstNameOf(find('parentName'));
  const phone = find('parentPhone');
  const emails = [...new Set(students.map((s) => (s.parentEmail ?? '').trim().toLowerCase()).filter(validEmail))];
  const names = joinNames(students.map((s) => s.firstName));

  const make = async (renew = false) => {
    setState({ kind: 'making' });
    setNote(null);
    try {
      if (renew) await Promise.all(students.map((s) => linkToSend(session, s.username, true)));
      setState({ kind: 'ready', letter: await letterWithLinks(session, parent, students) });
    } catch (err) {
      setState({ kind: 'failed', text: (err as Error).message });
    }
  };
  // Once for each family: this window is made anew for the next one.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { make(); }, []);

  const sent = (text = '') => {
    setNote(text ? { text } : null);
    onSent(students.map((s) => s.username));
  };

  const emailNow = async (letter: ReadyLetter) => {
    setSending(true);
    setNote(null);
    try {
      await sendMail(mail as MailSetup, { ...letter, to: emails });
      sent(`Sent to ${emails.join(' and ')}.`);
    } catch (err) {
      setNote({ text: (err as Error).message, bad: true });
    } finally {
      setSending(false);
    }
  };

  const ready = state.kind === 'ready' && !state.letter.closed ? state.letter : null;
  const message = ready?.text ?? '';
  const inGmail = ready && gmailLink(emails, ready.subject, message);
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-3xl">
        <DialogHeader>
          <DialogTitle className="fd pr-6 text-2xl">Parent link for {names}</DialogTitle>
          <DialogDescription className="text-base">{parent || 'The parent'} taps the link and sees how {names} {students.length === 1 ? 'is' : 'are'} doing. It needs no password, and nothing can be changed there.</DialogDescription>
        </DialogHeader>

        {state.kind === 'making' && <p role="status" className="flex items-center justify-center gap-3 py-12 text-lg font-semibold"><Loader2 aria-hidden className="h-6 w-6 animate-spin text-emerald-700" />Making the link…</p>}

        {state.kind === 'failed' && (
          <div role="alert" className="space-y-3 rounded-2xl bg-red-50 p-4 text-red-900">
            <p>{state.text}</p>
            <Button variant="outline" className="rounded-full bg-white" onClick={() => make()}><RefreshCw className="mr-2 h-4 w-4" />Try again</Button>
          </div>
        )}

        {state.kind === 'ready' && state.letter.closed && <RulesNeeded link={state.letter.closed} lead={lead} onWorks={() => setState({ kind: 'ready', letter: { ...state.letter, closed: undefined } })} />}

        {ready && (
          <>
            <pre tabIndex={0} className="max-h-60 overflow-auto whitespace-pre-wrap break-words rounded-2xl border border-emerald-200 bg-emerald-50 p-4 font-sans text-sm text-slate-900">{message}</pre>
            <div className="grid gap-2 sm:grid-cols-2">
              <Button asChild className={GREEN} onClick={() => sent('It is open in WhatsApp. Now press Send there.')}><a href={whatsAppLink(message, phone)} target="_blank" rel="noreferrer"><MessageCircle className="mr-2 h-5 w-5" />Send on WhatsApp</a></Button>
              {emails.length > 0 && (mail
                ? <Button variant="outline" className={WHITE} disabled={sending} onClick={() => emailNow(ready)}>{sending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Mail className="mr-2 h-5 w-5" />}{sending ? 'Sending…' : 'Send by email'}</Button>
                : <Button asChild variant="outline" className={WHITE} onClick={() => sent(`It is open in ${SEND_FROM}’s Gmail. Now press Send there.`)}><a href={inGmail} target="_blank" rel="noreferrer"><Mail className="mr-2 h-5 w-5" />Send by email</a></Button>)}
              <Button variant="outline" className={WHITE} onClick={() => { copy(message, 'Paste it into a message to the parent.'); sent(); }}><Copy className="mr-2 h-5 w-5" />Copy the message</Button>
              {next && <Button variant="outline" className={WHITE} onClick={next.onOpen}>Next: {next.name}<ArrowRight className="ml-2 h-5 w-5" /></Button>}
            </div>
            {mail && emails.length > 0 && !note && <p className="text-center text-sm text-slate-700">The email goes at once to {emails.join(' and ')}.</p>}
            {note && !note.bad && <p role="status" className="rounded-2xl bg-amber-100 px-4 py-2.5 text-center font-semibold text-amber-950">{note.text}</p>}
            {note?.bad && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-2.5 text-center text-red-900">{note.text} <a href={inGmail} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4" onClick={() => sent(`It is open in ${SEND_FROM}’s Gmail. Now press Send there.`)}>Open it in Gmail instead</a></p>}
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t pt-3 text-sm font-semibold">
              {ready.links.map((link, i) => <a key={link.username} href={familyAddress(link)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-emerald-800 underline underline-offset-4"><ExternalLink aria-hidden className="h-4 w-4" />See {students[i].firstName}’s page</a>)}
              <button type="button" className="text-slate-700 underline underline-offset-4" onClick={() => { if (window.confirm(`Make a new link for ${names}? The old link stops working at once.`)) make(true); }}>Make a new link</button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

/** For the student’s own page. */
export const FamilyLinkCard = ({ session, student }: { session: Session; student: Student }) => {
  const copy = useCopy();
  const [key, setKey] = useState(student.familyKey ?? '');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const link = { username: student.username, key };

  const make = async () => {
    setBusy(true);
    setProblem('');
    try {
      setKey(await familyKeyOf(session, student.username));
    } catch (err) {
      setProblem(err instanceof FirestoreError && err.status === 403 ? 'You cannot make this link yet. Please ask your teacher to send it to your parents.' : (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="family" aria-label="Show my family" className="flex scroll-mt-28 flex-col items-start gap-5 rounded-3xl border-[3px] border-amber-300 bg-[#fffdf6] p-5 shadow-md md:flex-row md:items-center md:p-6">
      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-emerald-800 text-amber-200"><HeartHandshake aria-hidden className="h-7 w-7" /></span>
      <div className="min-w-0 flex-1">
        <h3 className="text-xl font-bold text-slate-900">Show my family</h3>
        <p className="text-slate-700">{key ? 'Your link is ready. Send it to your mum or your dad: they see your stars, your lessons and your teacher’s words.' : 'Your parents can see your stars, your lessons and your teacher’s words on their own phone. They need no password.'}</p>
        {problem && <p role="alert" className="mt-1 font-semibold text-red-800">{problem}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        {key ? (
          <>
            <Button asChild className={GREEN}><a href={whatsAppLink(myFamilyMessage(link))} target="_blank" rel="noreferrer"><MessageCircle className="mr-2 h-5 w-5" />Send on WhatsApp</a></Button>
            <Button variant="outline" className={WHITE} onClick={() => copy(familyAddress(link), 'Send it to your mum or your dad.')}><Copy className="mr-2 h-5 w-5" />Copy the link</Button>
          </>
        ) : <Button className={GREEN} disabled={busy} onClick={make}>{busy ? 'Making the link…' : 'Make the link'}</Button>}
      </div>
    </section>
  );
};
