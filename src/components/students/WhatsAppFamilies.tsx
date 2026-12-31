import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Loader2, MessageCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Session } from '@/lib/students/auth';
import { hasWhatsApp, joinNames, whatsAppLink } from '@/lib/students/contact';
import type { Family } from '@/lib/students/families';
import { letterWithLinks, type ReadyLetter } from '@/lib/students/letter';
import { RulesNeeded } from './FamilyLink';

interface Props {
  session: Session;
  lead: boolean;
  families: Family[];
  onSent: (usernames: string[]) => void;
  onClose: () => void;
}

/** The parent links on WhatsApp, one family after another: two taps for each. A website cannot press Send in WhatsApp. */
const WhatsAppFamilies = ({ session, lead, families, onSent, onClose }: Props) => {
  const [list] = useState(families); // the ones it was opened with: nobody disappears from it while the links go out
  const [at, setAt] = useState(0);
  const [letters, setLetters] = useState<Record<string, ReadyLetter | string>>({}); // a text is what went wrong
  const [open, setOpen] = useState(false); // the newest database rules were published just now
  const [done, setDone] = useState<Set<string>>(new Set());
  const asked = useRef(new Set<string>());

  const prepare = useCallback(async (f?: Family) => {
    if (!f || asked.current.has(f.key)) return;
    asked.current.add(f.key);
    const keep = (letter: ReadyLetter | string) => setLetters((l) => ({ ...l, [f.key]: letter }));
    try {
      keep(await letterWithLinks(session, f.parent, f.children.map((c) => c.data)));
    } catch (e) {
      asked.current.delete(f.key);
      keep((e as Error).message);
    }
  }, [session]);
  // The next one is made while this one is sent, so that it is ready when the teacher comes back.
  useEffect(() => { prepare(list[at]).then(() => prepare(list[at + 1])); }, [at, list, prepare]);

  const family = list[at] as Family | undefined;
  const letter = family && letters[family.key];
  const names = (f: Family) => joinNames(f.children.map((c) => c.data.firstName));

  const sent = (f: Family) => {
    onSent(f.children.map((c) => c.data.username));
    // Not at once: the browser still has to open the link that was tapped.
    setTimeout(() => {
      setDone((d) => new Set(d).add(f.key));
      setAt((n) => (list[n] === f ? n + 1 : n));
    }, 500);
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-xl overflow-y-auto rounded-3xl">
        <DialogHeader>
          <DialogTitle className="pr-6 text-2xl">WhatsApp, one family after another</DialogTitle>
          <DialogDescription className="text-base">Tap the green button and press Send in WhatsApp. When you come back here, the next family is ready.</DialogDescription>
        </DialogHeader>

        <div>
          <p className="mb-1.5 font-semibold text-slate-900">{done.size} of {list.length} sent</p>
          <div className="h-3 overflow-hidden rounded-full bg-emerald-100"><div className="h-full rounded-full bg-gradient-to-r from-emerald-700 to-amber-400 transition-all" style={{ width: `${(done.size / list.length) * 100}%` }} /></div>
        </div>

        {family && (
          <section aria-label={family.parent || names(family)} className="space-y-4 rounded-2xl border-2 border-amber-200 bg-[#fffdf6] p-5 text-slate-900">
            <div>
              <h3 className="text-2xl font-bold">{family.parent || names(family)}</h3>
              <p>{names(family)}{family.phone && ` · ${family.phone}`}</p>
              {!hasWhatsApp(family.phone) && <p className="mt-1 text-sm text-slate-700">There is no mobile number for this family. WhatsApp asks you who gets it.</p>}
            </div>
            {letter === undefined && <p role="status" className="flex h-14 items-center justify-center gap-3 font-semibold"><Loader2 aria-hidden className="h-5 w-5 animate-spin text-emerald-700" />Making the link…</p>}
            {typeof letter === 'string' && (
              <div role="alert" className="space-y-3 rounded-2xl bg-red-50 p-4 text-red-900">
                <p>{letter}</p>
                <Button variant="outline" className="rounded-full bg-white" onClick={() => { setLetters(({ [family.key]: _, ...others }) => others); prepare(family); }}><RefreshCw className="mr-2 h-4 w-4" />Try again</Button>
              </div>
            )}
            {letter && typeof letter !== 'string' && (letter.closed && !open ? <RulesNeeded link={letter.closed} lead={lead} onWorks={() => setOpen(true)} /> : (
              <>
                <Button asChild className="h-14 w-full rounded-full bg-emerald-700 text-lg hover:bg-emerald-800" onClick={() => sent(family)}><a href={whatsAppLink(letter.text, family.phone)} target="_blank" rel="noreferrer"><MessageCircle className="mr-2 h-6 w-6" />Open WhatsApp for {family.parent || names(family)}</a></Button>
                <details><summary className="cursor-pointer font-semibold text-emerald-800">See the message</summary><p className="mt-2 whitespace-pre-wrap break-words rounded-2xl bg-emerald-50 p-4 text-sm">{letter.text}</p></details>
              </>
            ))}
          </section>
        )}
        {!family && (
          <div role="status" className="flex items-center gap-4 rounded-2xl bg-emerald-50 p-4 text-emerald-950">
            <CheckCircle2 aria-hidden className="h-10 w-10 shrink-0 text-emerald-700" />
            <p><b className="block text-xl">{done.size === list.length ? 'Every family has its link, alhamdulillah' : 'That was the last family'}</b>{done.size < list.length && `Not sent yet: ${joinNames(list.filter((f) => !done.has(f.key)).map((f) => f.parent || names(f)))}.`}</p>
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-2">
          <Button variant="outline" className="h-11 rounded-full border-2 border-amber-300 bg-white px-5" disabled={!at} onClick={() => setAt(at - 1)}><ArrowLeft className="mr-2 h-4 w-4" />Family before</Button>
          {family
            ? <Button variant="outline" className="h-11 rounded-full border-2 border-amber-300 bg-white px-5" onClick={() => setAt(at + 1)}>{done.has(family.key) ? 'Next family' : 'Skip this family'}</Button>
            : <Button className="h-11 rounded-full bg-emerald-700 px-7 hover:bg-emerald-800" onClick={onClose}>Close</Button>}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WhatsAppFamilies;
