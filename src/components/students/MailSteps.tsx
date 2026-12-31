import { type ReactNode, useEffect, useState } from 'react';
import { ClipboardCopy, ExternalLink, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { Session } from '@/lib/students/auth';
import { SEND_FROM } from '@/lib/students/contact';
import { MailError, mailsLeft, readSenderAddress, saveMailSetup, senderText, startMailSetup, type MailSetup } from '@/lib/students/mail';

const NEW_PROJECT = `https://script.google.com/home/projects/create?authuser=${encodeURIComponent(SEND_FROM)}`;

/** The name of something to press in Google. */
const Key = ({ children }: { children: ReactNode }) => <b className="whitespace-nowrap rounded-md border border-slate-300 bg-white px-1.5 py-0.5 text-slate-900">{children}</b>;

const TIPS: Record<string, ReactNode[]> = {
  silent: [
    <>Did you copy the whole address? It ends with <b>/exec</b>.</>,
    <>In step 5, “Who has access” must be <Key>Anyone</Key>. To change it: <Key>Deploy</Key>, <Key>Manage deployments</Key>, the pencil.</>,
    <>In step 6, you allow it to send emails.</>,
  ],
  key: [
    <>Copy the text again in step 1, paste it over the old one in Google, and save.</>,
    <>Then press <Key>Deploy</Key>, <Key>Manage deployments</Key>, the pencil, choose “New version”, and press <Key>Deploy</Key>.</>,
  ],
  other: [<>Please do step 6 again. There you allow it to send emails.</>],
};

/** The one set-up in Google that lets this page send emails. For the lead admin. */
const MailSteps = ({ session, onReady }: { session: Session; onReady: (setup: MailSetup) => void }) => {
  const { toast } = useToast();
  const [setup, setSetup] = useState<MailSetup | null>(null);
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<{ text: string; tips?: ReactNode[] } | null>(null);

  useEffect(() => {
    startMailSetup(session).then((s) => { setSetup(s); setAddress(s.url); }).catch((e: Error) => setProblem({ text: e.message }));
  }, [session]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(senderText(setup!.key));
      toast({ title: 'Copied', description: 'Now open Google and paste it there.' });
    } catch {
      toast({ title: 'Not copied', description: 'This browser does not allow it. Please try another one, such as Chrome.', variant: 'destructive' });
    }
  };

  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = readSenderAddress(address);
    if (!url) return setProblem({ text: /\/dev\b/.test(address) ? 'This address is only for tests. Please copy the one that ends with /exec.' : 'This is not the address yet. It begins with https://script.google.com and ends with /exec.' });
    setBusy(true);
    setProblem(null);
    try {
      const next = { ...setup!, url };
      const left = await mailsLeft(next);
      await saveMailSetup(session, next);
      toast({ title: 'It works, alhamdulillah', description: `Gmail sends to ${left} more addresses today.` });
      onReady(next);
    } catch (err) {
      setProblem({ text: (err as Error).message, tips: err instanceof MailError ? TIPS[err.code] : undefined });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 text-slate-900">
      <ol className="space-y-4">
        {[
          <><Button className="rounded-full" onClick={copy} disabled={!setup}><ClipboardCopy className="mr-2 h-4 w-4" />Copy the text</Button><span className="basis-full">It is a small program. It can only send emails. It cannot read any.</span></>,
          <><Button asChild className="rounded-full"><a href={NEW_PROJECT} target="_blank" rel="noreferrer"><ExternalLink className="mr-2 h-4 w-4" />Open Google</a></Button><span className="basis-full">Sign in as <b>{SEND_FROM}</b>. The emails come from the account that you use here.</span></>,
          <span>Delete the few lines that are in the box, and paste the text there. Press the save button above the box (a small disk).</span>,
          <span>Press <Key>Deploy</Key>, then <Key>New deployment</Key>. Press the small wheel next to “Select type”, and choose <Key>Web app</Key>.</span>,
          <span>At “Execute as” choose <Key>Me</Key>. At “Who has access” choose <Key>Anyone</Key>. Then press <Key>Deploy</Key>.</span>,
          <span>Press <Key>Authorize access</Key> and choose {SEND_FROM}. Google warns that it has not verified this app. That is normal: you have just made it yourself. Press <Key>Advanced</Key>, then <Key>Go to … (unsafe)</Key>. If there is an empty box next to “Send email as you”, tick it. Then press <Key>Allow</Key> or <Key>Continue</Key>.</span>,
          <span>Copy the address under “Web app”, and paste it here:</span>,
        ].map((step, i) => (
          <li key={i} className="flex gap-3">
            <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-800 font-bold text-amber-100">{i + 1}</span>
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1.5 self-center leading-relaxed">{step}</div>
          </li>
        ))}
      </ol>
      <form onSubmit={check} className="flex flex-col gap-2 pl-11 sm:flex-row">
        <Input aria-label="The address from Google" className="h-12 flex-1 text-base" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="https://script.google.com/…/exec" autoComplete="off" spellCheck={false} />
        <Button type="submit" className="h-12 rounded-full bg-emerald-700 px-7 text-base hover:bg-emerald-800" disabled={!setup || !address.trim() || busy}>{busy ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Asking Google…</> : 'Finish'}</Button>
      </form>
      {problem && (
        <div role="alert" className="ml-11 rounded-2xl bg-red-50 p-4 text-red-900">
          <p className="font-semibold">{problem.text}</p>
          {problem.tips && <ul className="mt-2 list-disc space-y-1.5 pl-5">{problem.tips.map((tip, i) => <li key={i}>{tip}</li>)}</ul>}
        </div>
      )}
      <p className="ml-11 rounded-2xl bg-amber-50 p-4 text-sm">If Google says “Sorry, unable to open the file”, you are signed in there with more than one account. Open a private window, sign in only as {SEND_FROM}, and open this page there too.</p>
    </div>
  );
};

export default MailSteps;
