import { useMemo, useState } from 'react';
import { CheckCircle2, Copy, Mail, MessageSquare, Send } from 'lucide-react';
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
import type { Doc } from '@/lib/students/firestore';

// Gmail account the family emails open in (it must be signed in in this browser).
const SEND_FROM = 'orcmasjid@gmail.com';
const SITE_LINK = 'https://oromorc.org/students';
const WHATSAPP_LINK = 'https://chat.whatsapp.com/CSTxqbN7D5mChLLTg1uPim';

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const validEmail = (e: string) => EMAIL_RE.test(e.trim()) && !/\.@|@\./.test(e);
const phoneKey = (p: string) => (p || '').replace(/\D/g, '').slice(-9);
const titleCase = (s: string) => s.trim().toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase());

interface Family {
  key: string;
  parent: string;
  emails: string[];
  phone: string;
  children: Doc<Student>[];
}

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
    const email = (s.data.parentEmail || '').trim().toLowerCase();
    if (email) join(me, `e:${email}`);
    const ph = phoneKey(s.data.parentPhone);
    if (ph.length === 9) join(me, `p:${ph}`);
  }
  const groups = new Map<string, Doc<Student>[]>();
  for (const s of live) {
    const r = find(`s:${s.id}`);
    groups.set(r, [...(groups.get(r) ?? []), s]);
  }
  return [...groups.entries()]
    .map(([key, children]) => {
      const emails = [...new Set(children.map((c) => (c.data.parentEmail || '').trim().toLowerCase()).filter(validEmail))];
      const parentName = children.map((c) => c.data.parentName).find((n) => n && n.trim()) || '';
      return {
        key,
        parent: titleCase(parentName.split(/\s+/)[0] || ''),
        emails,
        phone: children.map((c) => c.data.parentPhone).find((p) => phoneKey(p).length === 9) || '',
        children: [...children].sort((a, b) => a.data.firstName.localeCompare(b.data.firstName)),
      };
    })
    .sort((a, b) => a.parent.localeCompare(b.parent));
}

const joinNames = (names: string[]) =>
  names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

export function emailFor(parent: string, logins: FreshLogin[], program = '') {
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
    `Please also join our parents' WhatsApp group for updates: ${WHATSAPP_LINK}\n\n` +
    `Regards,\nORC`;
  return { subject, body };
}

const textFor = (logins: FreshLogin[]) =>
  `Salaam, here ${logins.length === 1 ? 'is the login' : 'are the logins'} for the Oromo Resource Centre student page. ` +
  `Go to ${SITE_LINK}. ` +
  logins.map((l) => `${l.firstName}: username ${l.username}, password ${l.password}`).join('. ') +
  `. They choose a new password the first time. Please also join our parents' WhatsApp group: ${WHATSAPP_LINK} ORC`;

const gmailLink = (to: string[], subject: string, body: string) =>
  `https://mail.google.com/mail/?authuser=${encodeURIComponent(SEND_FROM)}&view=cm&fs=1` +
  `&to=${encodeURIComponent(to.join(','))}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

// Everyone goes on Bcc, so no family sees anyone else's email address.
const gmailBroadcastLink = (bcc: string[], subject: string, body: string) =>
  `https://mail.google.com/mail/?authuser=${encodeURIComponent(SEND_FROM)}&view=cm&fs=1` +
  `&bcc=${encodeURIComponent(bcc.join(','))}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

interface Result {
  family: Family;
  logins: FreshLogin[];
  skipped: string[];
}

const FamilyEmailPanel = ({ session, students, onChanged }: { session: Session; students: Doc<Student>[]; onChanged: () => void }) => {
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
    <Card className="border border-amber-100 shadow-md rounded-3xl mb-6">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="fd flex items-center gap-2"><Mail className="h-5 w-5" />Email families their logins</CardTitle>
          <CardDescription>
            Press <b>Email family</b> to make fresh first passwords for that family's children and open a finished email
            in {SEND_FROM}'s Gmail. Check it and press Send. Children who have already signed in are left as they are.
          </CardDescription>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="shrink-0"
          disabled={!allFamilyEmails.length}
          onClick={() => {
            if (!broadcastBody.trim()) setBroadcastBody(`Salaam,\n\n\n\nPlease also join our parents' WhatsApp group for updates: ${WHATSAPP_LINK}\n\nRegards,\nORC`);
            setBroadcastOpen(true);
          }}
        >
          <Send className="h-4 w-4 mr-2" />Email all families
        </Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {families.length === 0 && <p className="text-muted-foreground text-sm">No students yet.</p>}
        {families.map((f) => {
          const open = waiting(f);
          const sent = done.has(f.key);
          return (
            <div key={f.key} className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 rounded-2xl border px-4 py-3">
              <div className="flex-1 min-w-0">
                <div className="font-medium">{f.parent || 'Family'} <span className="text-muted-foreground font-normal">· {f.children.map((c) => c.data.firstName).join(', ')}</span></div>
                <div className="text-xs text-muted-foreground truncate">
                  {f.emails.length ? f.emails.join(', ') : 'No usable email on file'}
                  {f.emails.length > 1 && <Badge variant="outline" className="ml-2">Two addresses: check before sending</Badge>}
                </div>
              </div>
              {!sent && open.length > 0 && open.every((c) => c.data.firstPasswordMadeAt) && (
                <span className="text-xs text-amber-700">New passwords made {new Date(open.map((c) => c.data.firstPasswordMadeAt as string).sort().pop() as string).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
              )}
              {sent ? (
                <span className="text-sm text-emerald-700 flex items-center gap-1"><CheckCircle2 className="h-4 w-4" />Opened in Gmail</span>
              ) : open.length === 0 ? (
                <span className="text-sm text-muted-foreground">All signed in</span>
              ) : (
                <Button size="sm" onClick={() => setConfirm(f)}>
                  {f.emails.length ? <><Mail className="h-4 w-4 mr-2" />Email family</> : <><MessageSquare className="h-4 w-4 mr-2" />Make text</>}
                </Button>
              )}
            </div>
          );
        })}
      </CardContent>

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
            const mail = emailFor(family.parent, logins, family.children[0]?.data.program);
            const hasEmail = family.emails.length > 0;
            return (
              <>
                <DialogHeader>
                  <DialogTitle>{hasEmail ? 'Email is ready' : 'Text is ready'}</DialogTitle>
                  <DialogDescription>
                    {hasEmail
                      ? `Open it in Gmail, check it, and press Send. These passwords show only now.`
                      : `There's no usable email for this family. Copy the text and send it to ${family.phone || 'the parent'} from your phone.`}
                  </DialogDescription>
                </DialogHeader>
                <pre className="whitespace-pre-wrap text-sm bg-muted rounded-xl p-3 max-h-72 overflow-auto">
                  {hasEmail ? `To: ${family.emails.join(', ')}\nSubject: ${mail.subject}\n\n${mail.body}` : textFor(logins)}
                </pre>
                {skipped.length > 0 && <p className="text-xs text-muted-foreground">{skipped.join(' ')}</p>}
                <DialogFooter className="gap-2 sm:gap-2">
                  {hasEmail ? (
                    <>
                      <Button variant="outline" onClick={() => copy(mail.body, 'Paste it into an email to the family.')}><Copy className="h-4 w-4 mr-2" />Copy</Button>
                      <Button asChild onClick={() => markSent(family)}>
                        <a href={gmailLink(family.emails, mail.subject, mail.body)} target="_blank" rel="noreferrer"><Mail className="h-4 w-4 mr-2" />Open in Gmail</a>
                      </Button>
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
            <DialogTitle>Email all families</DialogTitle>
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
