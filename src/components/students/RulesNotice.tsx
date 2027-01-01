import { useCallback, useEffect, useState } from 'react';
import { ClipboardCopy, ExternalLink, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { Session } from '@/lib/students/auth';
import { courseSavingIsOn } from '@/lib/students/api';
import { boardIsOn } from '@/lib/students/board';
import { FIREBASE_CONFIG } from '@/lib/students/config';

const RULES_PAGE = `https://console.firebase.google.com/project/${FIREBASE_CONFIG.projectId}/firestore/rules`;

/** How to publish the newest database rules: the website cannot do that by itself. ‘check’ says whether they are published, ‘works’ is what to say then. */
export const RulesSteps = ({ check, works, onWorks }: { check: () => Promise<boolean>; works: string; onWorks: () => void }) => {
  const { toast } = useToast();
  const [rules, setRules] = useState('');
  const [busy, setBusy] = useState(false);

  // Loaded before the button is pressed: Safari copies only what is ready at that moment.
  useEffect(() => { import('../../../firestore.rules?raw').then((m) => setRules(m.default)).catch(() => undefined); }, []);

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
      if (await check()) {
        toast({ title: 'It works, alhamdulillah', description: works });
        onWorks();
      } else {
        toast({ title: 'Not yet', description: 'Firebase can take a minute or two after you press Publish. Please try again then.' });
      }
    } catch (err) {
      toast({ title: 'Could not check', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ol className="mt-4 space-y-3">
      <li className="flex flex-wrap items-center gap-3"><b>1.</b><Button className="rounded-full" onClick={copy} disabled={!rules}><ClipboardCopy className="mr-2 h-4 w-4" />Copy the rules</Button></li>
      <li className="flex flex-wrap items-center gap-3"><b>2.</b><Button asChild className="rounded-full"><a href={RULES_PAGE} target="_blank" rel="noreferrer"><ExternalLink className="mr-2 h-4 w-4" />Open Firebase</a></Button><span>Sign in with the Google account you made it with.</span></li>
      <li className="flex gap-3"><b>3.</b><span>Delete all the old text in the box, paste the new rules, and press <b>Publish</b>. On a computer: Ctrl + A, then Ctrl + V.</span></li>
      <li className="flex flex-wrap items-center gap-3"><b>4.</b><Button variant="outline" className="rounded-full bg-white" onClick={again} disabled={busy}><RefreshCw className={`mr-2 h-4 w-4 ${busy ? 'animate-spin' : ''}`} />Check again</Button></li>
    </ol>
  );
};

const MISSING = {
  saving: {
    title: 'One step is left: let students save to their accounts',
    text: 'The website is ready, but your database (Firebase) still has its old rules. Until it has the new ones, stars stay on each student’s own device, and the class check-in page can’t open.',
    works: 'What students do in the courses is now saved to their accounts.',
  },
  board: {
    title: 'One step is left: open the leader board',
    text: 'The leader board is ready, but your database (Firebase) needs its newest rules. Until then, students don’t see the leader board. Everything else works as before.',
    works: 'Students see the leader board on their course page now.',
  },
};

/** For the lead admin. Shown until the database has the newest rules. */
const RulesNotice = ({ session }: { session: Session }) => {
  const [missing, setMissing] = useState<keyof typeof MISSING | null>(null);
  const look = useCallback(async () => {
    if (!(await courseSavingIsOn(session))) return 'saving';
    return (await boardIsOn(session)) ? null : 'board';
  }, [session]);
  useEffect(() => { look().then(setMissing).catch(() => undefined); }, [look]);
  if (!missing) return null;
  const { title, text, works } = MISSING[missing];
  return (
    <section aria-label="One step is left" className="rounded-[1.6rem] border-[3px] border-amber-400 bg-amber-50 p-5 text-slate-900 md:p-7">
      <h3 className="fd text-xl font-bold">{title}</h3>
      <p className="mt-1 text-slate-800">{text} This is easiest on a computer.</p>
      <RulesSteps check={async () => !(await look())} works={works} onWorks={() => setMissing(null)} />
    </section>
  );
};

export default RulesNotice;
