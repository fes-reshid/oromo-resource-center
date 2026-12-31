import { useMemo, useState } from 'react';
import { CheckCircle2, Copy, KeyRound, Loader2, Mail, MessageCircle, MessageSquare, Send } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import type { Session } from '@/lib/students/auth';
import { makeFreshFirstPassword, type FreshLogin, type Student } from '@/lib/students/api';
import { SEND_FROM, gmailBroadcastLink, gmailLink, joinNames, whatsAppLink } from '@/lib/students/contact';
import { groupFamilies, lettersFor, linkSent, type Family } from '@/lib/students/families';
import type { Doc } from '@/lib/students/firestore';
import { WHATSAPP_GROUP, letterWithLinks, textAsEmail } from '@/lib/students/letter';
import { sendMail, type MailSetup } from '@/lib/students/mail';
import EmailFamilies from './EmailFamilies';
import WhatsAppFamilies from './WhatsAppFamilies';
import { formatDate } from './progressUi';

const SITE_LINK = 'https://oromorc.org/students';

function emailFor(parent: string, logins: FreshLogin[], program = '') {
  const names = logins.map((l) => l.firstName);
  const one = logins.length === 1;
  const saturday = /saturday/i.test(program);
  const course = saturday ? 'Saturday School' : 'January Islamic Workshop';
  const subject = `${joinNames(names)}'s login${one ? '' : 's'} for the ${course}`;
  const creds = one
    ? `Username: ${logins[0].username}\nPassword: ${logins[0].password}`
    : logins.map((l) => `${l.firstName}\nUsername: ${l.username}\nPassword: ${l.password}`).join('\n\n');
  const body =
    `Hi ${parent || 'there'},\n\n` +
    `${joinNames(names)} now ${one ? 'has a login' : 'have their logins'} for the ${course}` +
    (saturday ? '' : ', which started on Friday 25 December') +
    `. Please sign in at ${SITE_LINK} with\n\n` +
    `${creds}\n\n` +
    (one
      ? `The first time ${names[0]} signs in, ${names[0]} chooses a new password.\n\n`
      : `The first time each child signs in, they choose their own new password.\n\n`) +
    `Please also join our parents' WhatsApp group for updates: ${WHATSAPP_GROUP}\n\n` +
    `Regards,\nORC`;
  return { subject, body };
}

const textFor = (logins: FreshLogin[]) =>
  `Salaam, here ${logins.length === 1 ? 'is the login' : 'are the logins'} for the Oromo Resource Centre student page. ` +
  `Go to ${SITE_LINK}. ` +
  logins.map((l) => `${l.firstName}: username ${l.username}, password ${l.password}`).join('. ') +
  `. They choose a new password the first time. Please also join our parents' WhatsApp group: ${WHATSAPP_GROUP} ORC`;

interface Result {
  family: Family;
  logins: FreshLogin[];
  skipped: string[];
}

interface Props {
  session: Session;
  lead: boolean;
  students: Doc<Student>[];
  mail: MailSetup | null; // when emails can be sent from here
  onMail: (mail: MailSetup) => void;
  onChanged: () => void;
  onLinkSent: (usernames: string[]) => void;
  onParentLink: (families: Student[][]) => void; // this family, and after it the others that have no link yet
}

const FamilyEmailPanel = ({ session, lead, students, mail, onMail, onChanged, onLinkSent, onParentLink }: Props) => {
  const { toast } = useToast();
  const families = useMemo(() => groupFamilies(students), [students]);
  const allFamilyEmails = useMemo(() => [...new Set(families.flatMap((f) => f.emails))], [families]);
  const [confirm, setConfirm] = useState<Family | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [broadcastSubject, setBroadcastSubject] = useState('');
  const [broadcastBody, setBroadcastBody] = useState('');
  const [emailOpen, setEmailOpen] = useState(false);
  const [whatsApp, setWhatsApp] = useState<Family[] | null>(null); // the families that get their link there, one after another
  const [making, setMaking] = useState(''); // the button that is at work

  const usernames = (children: Doc<Student>[]) => children.map((c) => c.data.username);
  const noLinkYet = families.filter((f) => !linkSent(f.children));
  const openWindow = (f: Family) => onParentLink([f, ...noLinkYet.filter((x) => x !== f)].map((x) => x.children.map((c) => c.data)));

  /** The parent link of one family with one tap. */
  const sendLink = async (f: Family, way: 'whatsapp' | 'email') => {
    const direct = way === 'email' && mail;
    // A browser opens a new page only at the moment of the tap, and the link is made after it.
    const page = direct ? null : window.open('', '_blank');
    setMaking(f.key + way);
    try {
      for (const { to, parent, children } of direct ? lettersFor([f]).letters : [{ to: '', parent: f.parent, children: f.children }]) {
        const letter = await letterWithLinks(session, parent, children.map((c) => c.data));
        if (letter.closed) {
          page?.close();
          return openWindow(f); // it shows what to do in Firebase
        }
        if (direct) await sendMail(direct, { ...letter, to: [to] });
        else (page ?? window).location.href = way === 'email' ? gmailLink(f.emails, letter.subject, letter.text) : whatsAppLink(letter.text, f.phone);
        onLinkSent(usernames(children));
      }
      if (direct) toast({ title: `Sent to ${f.parent || 'the family'}`, description: f.emails.join(' and ') });
    } catch (err) {
      page?.close();
      toast({ title: 'Not sent', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setMaking('');
    }
  };

  const sendLogins = async ({ family, logins }: Result) => {
    setBusy(true);
    try {
      const { subject, body } = emailFor(family.parent, logins, family.children[0]?.data.program);
      await sendMail(mail as MailSetup, { to: family.emails, subject, text: body, html: textAsEmail(body) });
      toast({ title: `Sent to ${family.parent || 'the family'}`, description: family.emails.join(' and ') });
      markSent(family);
    } catch (err) {
      toast({ title: 'Not sent', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  const waiting = (f: Family) => f.children.filter((c) => !c.data.lastLoginAt && c.data.mustChangePassword !== false);

  const run = async (f: Family) => {
    setBusy(true);
    const logins: FreshLogin[] = [];
    const skipped: string[] = [];
    for (const c of f.children) {
      try {
        logins.push(await makeFreshFirstPassword(session, c));
      } catch (err) {
        skipped.push(`${c.data.firstName}: ${(err as Error).message}`);
      }
    }
    setBusy(false);
    setConfirm(null);
    if (logins.length) {
      setResult({ family: f, logins, skipped });
      onChanged();
    } else {
      toast({ title: 'No new passwords made', description: skipped.join(' '), variant: 'destructive' });
    }
  };

  const copy = async (text: string, what: string) => {
    await navigator.clipboard.writeText(text);
    toast({ title: 'Copied', description: what });
  };

  const markSent = (f: Family) => {
    setDone((d) => new Set(d).add(f.key));
    setResult(null);
  };

  return (
    <Card className="border border-amber-100 shadow-md rounded-3xl">
      <CardHeader className="gap-4 space-y-0 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <CardTitle className="fd flex items-center gap-2"><Mail className="h-5 w-5" />Write to families</CardTitle>
          <CardDescription className="mt-1.5 max-w-2xl">
            Write one message, and every family gets its own email with its own <b>parent link</b>. On WhatsApp it goes one family after another.
            <b> Send logins</b> makes fresh first passwords for the children who have not signed in yet.
          </CardDescription>
        </div>
        <div className="flex flex-wrap gap-2 xl:shrink-0">
          <Button className="rounded-full bg-emerald-700 hover:bg-emerald-800" disabled={!families.length} onClick={() => setEmailOpen(true)}><Send className="h-4 w-4 mr-2" />Email all families</Button>
          <Button variant="outline" className="rounded-full border-2 border-emerald-700 text-emerald-900" disabled={!families.length} onClick={() => setWhatsApp(noLinkYet.length ? noLinkYet : families)}><MessageCircle className="h-4 w-4 mr-2" />WhatsApp, one by one</Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {families.length === 0 && <p className="text-muted-foreground text-sm">No students yet.</p>}
        {families.map((f) => {
          const open = waiting(f);
          const sent = done.has(f.key);
          const busyNow = (way: string) => making === f.key + way && <Loader2 aria-hidden className="h-4 w-4 mr-1.5 animate-spin" />;
          return (
            <div key={f.key} className="flex flex-col gap-3 rounded-2xl border px-4 py-3 xl:flex-row xl:items-center xl:gap-4">
              <div className="flex-1 min-w-0">
                <div className="font-medium">{f.parent || 'Family'} <span className="text-muted-foreground font-normal">· {f.children.map((c) => c.data.firstName).join(', ')}</span></div>
                <div className="text-xs text-muted-foreground truncate">{f.emails.length ? f.emails.join(', ') : 'No usable email on file'}</div>
                {f.emails.length > 1 && <Badge variant="outline" className="mt-1">Two addresses: check before sending</Badge>}
              </div>
              <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                {!sent && open.length > 0 && open.every((c) => c.data.firstPasswordMadeAt) && (
                  <span className="text-xs text-amber-800">New passwords made {new Date(open.map((c) => c.data.firstPasswordMadeAt as string).sort().pop() as string).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
                )}
                {sent ? (
                  <span className="text-sm text-emerald-700 flex items-center gap-1"><CheckCircle2 className="h-4 w-4" />Logins sent</span>
                ) : open.length === 0 ? (
                  <span className="text-sm text-muted-foreground">All signed in</span>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => setConfirm(f)}><KeyRound className="h-4 w-4 mr-2" />Send logins</Button>
                )}
                <div role="group" aria-label={`Parent link for ${f.parent || f.children.map((c) => c.data.firstName).join(', ')}`} className="grid grid-cols-2 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 p-2 sm:flex sm:py-1.5 sm:pl-3 sm:pr-1.5">
                  <span className="-order-1 pl-1 text-sm font-semibold sm:order-none text-emerald-950 sm:mr-1 sm:pl-0">Parent link{linkSent(f.children) && <span className="block text-xs font-normal">Sent {formatDate(f.children.map((c) => c.data.familySentAt as string).sort()[0])}</span>}</span>
                  <Button size="sm" className="h-8 bg-emerald-700 px-3 hover:bg-emerald-800" disabled={Boolean(making)} onClick={() => sendLink(f, 'whatsapp')}>{busyNow('whatsapp') || <MessageCircle className="h-4 w-4 mr-1.5" />}WhatsApp</Button>
                  {f.emails.length > 0 && <Button size="sm" className="h-8 bg-emerald-700 px-3 hover:bg-emerald-800" disabled={Boolean(making)} onClick={() => sendLink(f, 'email')}>{busyNow('email') || <Mail className="h-4 w-4 mr-1.5" />}Email</Button>}
                  <Button size="sm" variant="ghost" className="-order-1 h-8 justify-self-end px-2.5 sm:order-none" onClick={() => openWindow(f)}>More</Button>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>

      {emailOpen && (
        <EmailFamilies
          session={session}
          lead={lead}
          all={families}
          mail={mail}
          onMail={onMail}
          onSent={onLinkSent}
          onWhatsApp={(list) => { setEmailOpen(false); setWhatsApp(list); }}
          onGmail={() => {
            setEmailOpen(false);
            if (!broadcastBody.trim()) setBroadcastBody(`Salaam,\n\n\n\nPlease also join our parents' WhatsApp group for updates: ${WHATSAPP_GROUP}\n\nRegards,\nORC`);
            setBroadcastOpen(true);
          }}
          onClose={() => setEmailOpen(false)}
        />
      )}
      {whatsApp && <WhatsAppFamilies session={session} lead={lead} families={whatsApp} onSent={onLinkSent} onClose={() => setWhatsApp(null)} />}

      <Dialog open={!!confirm} onOpenChange={(o) => !o && !busy && setConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Make new first passwords?</DialogTitle>
            <DialogDescription>
              This makes fresh first passwords for {confirm ? joinNames(waiting(confirm).map((c) => c.data.firstName)) : ''}.
              Any first password you noted for them before stops working.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" disabled={busy} onClick={() => setConfirm(null)}>Cancel</Button>
            <Button disabled={busy} onClick={() => confirm && run(confirm)}>{busy ? 'Making…' : 'Make passwords'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!result} onOpenChange={(o) => !o && setResult(null)}>
        <DialogContent className="max-w-lg">
          {result && (() => {
            const { family, logins, skipped } = result;
            const email = emailFor(family.parent, logins, family.children[0]?.data.program);
            const hasEmail = family.emails.length > 0;
            return (
              <>
                <DialogHeader>
                  <DialogTitle>{hasEmail ? 'Email is ready' : 'Text is ready'}</DialogTitle>
                  <DialogDescription>
                    {hasEmail
                      ? `${mail ? `It goes to ${family.emails.join(' and ')}` : 'Open it in Gmail, check it, and press Send'}. These passwords show only now.`
                      : `There's no usable email for this family. Copy the text and send it to ${family.phone || 'the parent'} from your phone.`}
                  </DialogDescription>
                </DialogHeader>
                <pre className="whitespace-pre-wrap text-sm bg-muted rounded-xl p-3 max-h-72 overflow-auto">
                  {hasEmail ? `To: ${family.emails.join(', ')}\nSubject: ${email.subject}\n\n${email.body}` : textFor(logins)}
                </pre>
                {skipped.length > 0 && <p className="text-xs text-muted-foreground">{skipped.join(' ')}</p>}
                <DialogFooter className="gap-2 sm:gap-2">
                  {hasEmail ? (
                    <>
                      <Button variant="outline" onClick={() => copy(email.body, 'Paste it into an email to the family.')}><Copy className="h-4 w-4 mr-2" />Copy</Button>
                      <Button asChild variant={mail ? 'outline' : 'default'} onClick={() => markSent(family)}>
                        <a href={gmailLink(family.emails, email.subject, email.body)} target="_blank" rel="noreferrer"><Mail className="h-4 w-4 mr-2" />Open in Gmail</a>
                      </Button>
                      {mail && <Button disabled={busy} onClick={() => sendLogins(result)}><Send className="h-4 w-4 mr-2" />{busy ? 'Sending…' : 'Send now'}</Button>}
                    </>
                  ) : (
                    <Button onClick={() => { copy(textFor(logins), 'Paste it into a text to the parent.'); markSent(family); }}><Copy className="h-4 w-4 mr-2" />Copy text</Button>
                  )}
                </DialogFooter>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      <Dialog open={broadcastOpen} onOpenChange={setBroadcastOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>One email to all families</DialogTitle>
            <DialogDescription>
              Opens one email in {SEND_FROM}'s Gmail, Bcc'd to all {allFamilyEmails.length} family email{allFamilyEmails.length === 1 ? '' : 'es'} on file,
              so no family sees anyone else's address. Check it and press Send.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="broadcast-subject">Subject</Label>
              <Input
                id="broadcast-subject"
                value={broadcastSubject}
                onChange={(e) => setBroadcastSubject(e.target.value)}
                placeholder="e.g. Workshop update"
                maxLength={150}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="broadcast-body">Message</Label>
              <Textarea
                id="broadcast-body"
                value={broadcastBody}
                onChange={(e) => setBroadcastBody(e.target.value)}
                rows={6}
                placeholder="Salaam, ..."
                maxLength={5000}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBroadcastOpen(false)}>Cancel</Button>
            {broadcastSubject.trim() && broadcastBody.trim() ? (
              <Button asChild onClick={() => setBroadcastOpen(false)}>
                <a
                  href={gmailBroadcastLink(allFamilyEmails, broadcastSubject, broadcastBody)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Mail className="h-4 w-4 mr-2" />Open in Gmail
                </a>
              </Button>
            ) : (
              <Button disabled><Mail className="h-4 w-4 mr-2" />Open in Gmail</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default FamilyEmailPanel;
