import { useCallback, useEffect, useState } from 'react';
import { ClipboardCopy, ExternalLink, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { Session } from '@/lib/students/auth';
import { courseSavingIsOn } from '@/lib/students/api';
import { FIREBASE_CONFIG } from '@/lib/students/config';

const RULES_PAGE = `https://console.firebase.google.com/project/${FIREBASE_CONFIG.projectId}/firestore/rules`;

/** For the lead admin: the website cannot publish the database rules by itself. Shown until the newest ones are published. */
const RulesNotice = ({ session }: { session: Session }) => {
  const { toast } = useToast();
  const [isOn, setIsOn] = useState(true);
  const [rules, setRules] = useState('');
  const [busy, setBusy] = useState(false);

  const check = useCallback(() => courseSavingIsOn(session), [session]);
  useEffect(() => { check().then(setIsOn).catch(() => undefined); }, [check]);
  // Loaded before the button is pressed: Safari copies only what is ready at that moment.
  useEffect(() => { if (!isOn) import('../../../firestore.rules?raw').then((m) => setRules(m.default)).catch(() => undefined); }, [isOn]);

  if (isOn) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(rules);
      toast({ title: 'Copied', description: 'Now open Firebase and paste them there.' });
    } catch {
      toast({ title: 'Not copied', description: 'This browser does not allow it. Please try another one, such as Chrome.', variant: 'destructive' });
    }
  };
  const again = async () => {
    setBusy(true);
    try {
      const now = await check();
      setIsOn(now);
      toast(now
        ? { title: 'It works, alhamdulillah', description: 'What students do in the courses is now saved to their accounts.' }
        : { title: 'Not yet', description: 'Firebase can take a minute or two after you press Publish. Please try again then.' });
    } catch (err) {
      toast({ title: 'Could not check', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="One step is left" className="rounded-[1.6rem] border-[3px] border-amber-400 bg-amber-50 p-5 text-slate-900 md:p-7">
      <h3 className="fd text-xl font-bold">One step is left: let students save to their accounts</h3>
      <p className="mt-1 text-slate-800">The website is ready, but your database (Firebase) still has its old rules. Until it has the new ones, stars stay on each student’s own device, and the class check-in page can’t open. This is easiest on a computer.</p>
      <ol className="mt-4 space-y-3">
        <li className="flex flex-wrap items-center gap-3"><b>1.</b><Button className="rounded-full" onClick={copy} disabled={!rules}><ClipboardCopy className="mr-2 h-4 w-4" />Copy the rules</Button></li>
        <li className="flex flex-wrap items-center gap-3"><b>2.</b><Button asChild className="rounded-full"><a href={RULES_PAGE} target="_blank" rel="noreferrer"><ExternalLink className="mr-2 h-4 w-4" />Open Firebase</a></Button><span>Sign in with the Google account you made it with.</span></li>
        <li className="flex gap-3"><b>3.</b><span>Click in the box with the old rules. Select everything (Ctrl + A), paste the new rules (Ctrl + V), and press <b>Publish</b>. On a Mac, use ⌘ in place of Ctrl.</span></li>
        <li className="flex flex-wrap items-center gap-3"><b>4.</b><Button variant="outline" className="rounded-full bg-white" onClick={again} disabled={busy}><RefreshCw className={`mr-2 h-4 w-4 ${busy ? 'animate-spin' : ''}`} />Check again</Button></li>
      </ol>
    </section>
  );
};

export default RulesNotice;
