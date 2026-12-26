import { useCallback, useEffect, useState } from 'react';
import { Copy, Crown, Printer, Trash2, UserPlus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import type { Session } from '@/lib/students/auth';
import { addTeacher, listStaff, removeTeacher, type NewTeacher, type Staff } from '@/lib/students/api';
import type { Doc } from '@/lib/students/firestore';
import { formatDate } from './progressUi';

const SIGN_IN_PAGE = 'oromorc.org/students';

/** Lead admin only: the list of teachers, and adding or removing one. */
const TeachersPanel = ({ session }: { session: Session }) => {
  const { toast } = useToast();
  const [staff, setStaff] = useState<Doc<Staff>[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [made, setMade] = useState<NewTeacher | null>(null);
  const [removing, setRemoving] = useState<Doc<Staff> | null>(null);

  const load = useCallback(async () => {
    try {
      setStaff(await listStaff(session));
    } catch (err) {
      toast({ title: 'Could not load teachers', description: (err as Error).message, variant: 'destructive' });
    }
  }, [session, toast]);

  useEffect(() => { load(); }, [load]);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast({ title: 'Please check the email address', variant: 'destructive' });
      return;
    }
    setBusy(true);
    try {
      setMade(await addTeacher(session, name, email));
      setName('');
      setEmail('');
      load();
    } catch (err) {
      const msg = (err as Error).message;
      toast({
        title: 'Could not add the teacher',
        description: /already exists/i.test(msg) ? 'This email already has a login here.' : msg,
        variant: 'destructive',
      });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!removing) return;
    setBusy(true);
    try {
      await removeTeacher(session, removing.id);
      toast({ title: `${removing.data.name || removing.data.email} can no longer open the teacher pages` });
      setRemoving(null);
      load();
    } catch (err) {
      toast({ title: 'Could not remove', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  const welcomeText = made
    ? `Salaam ${made.name},\n\nYou now have a teacher login for the Oromo Resource Centre student portal.\n\nGo to ${SIGN_IN_PAGE}\nUsername: ${made.email}\nFirst password: ${made.password}\n\nYou will be asked to choose your own password the first time you sign in.`
    : '';

  const printWelcome = () => {
    if (!made) return;
    const w = window.open('', '_blank', 'width=600,height=500');
    if (!w) return toast({ title: 'Please allow pop-ups to print', variant: 'destructive' });
    const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    w.document.write(`<pre style="font:16px/1.6 system-ui;padding:32px;white-space:pre-wrap">${esc(welcomeText)}</pre>`);
    w.document.close();
    w.print();
  };

  return (
    <div className="grid lg:grid-cols-[1fr_22rem] gap-6 items-start">
      <Card className="border border-amber-100 shadow-md rounded-3xl">
        <CardHeader>
          <CardTitle>Teachers</CardTitle>
          <CardDescription>Teachers can see the students, give logins and record progress. Only you can add or remove teachers.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {staff.length === 0 && <p className="text-muted-foreground text-sm py-6 text-center">Loading…</p>}
          {staff.map(({ id, data }) => (
            <div key={id} className="flex items-center gap-4 rounded-2xl border border-border p-4">
              <div className={`w-11 h-11 rounded-full flex items-center justify-center text-white font-bold shrink-0 ${data.role === 'admin' ? 'bg-[#d99a1e]' : 'bg-[#0f9d76]'}`}>
                {(data.name || data.email || id).slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold truncate">{data.name || (data.role === 'admin' ? 'You' : 'Teacher')}</p>
                <p className="text-sm text-muted-foreground truncate">{data.email || 'Lead admin'}{data.addedAt ? ` · added ${formatDate(data.addedAt)}` : ''}</p>
              </div>
              {data.role === 'admin' ? (
                <Badge className="bg-[#fff3d6] text-[#8a5a00] hover:bg-[#fff3d6]"><Crown className="h-3 w-3 mr-1" />Lead admin</Badge>
              ) : (
                <>
                  {data.mustChangePassword && <Badge variant="outline" className="hidden sm:inline-flex">Not signed in yet</Badge>}
                  <Button size="icon" variant="ghost" aria-label={`Remove ${data.name}`} onClick={() => setRemoving({ id, data })}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border border-amber-100 shadow-md rounded-3xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5 text-[#0f9d76]" />Add a teacher</CardTitle>
          <CardDescription>They sign in with their own email and a first password you give them.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={add} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="t-name">Name</Label>
              <Input id="t-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ustaaz Munzir" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-email">Email</Label>
              <Input id="t-email" type="email" autoCapitalize="none" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required />
            </div>
            <Button type="submit" className="w-full rounded-full" disabled={busy}>{busy ? 'Adding…' : 'Add teacher'}</Button>
          </form>
        </CardContent>
      </Card>

      <Dialog open={Boolean(made)} onOpenChange={(o) => {
        if (!o && window.confirm('The first password is shown only now. Close anyway?')) setMade(null);
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{made?.name} can now sign in</DialogTitle>
            <DialogDescription>Give them these details. The first password is shown only now.</DialogDescription>
          </DialogHeader>
          <div className="rounded-2xl bg-[#f2f6fd] p-4 space-y-1 text-sm">
            <p>Sign-in page: <b>{SIGN_IN_PAGE}</b></p>
            <p>Username: <span className="font-mono font-semibold">{made?.email}</span></p>
            <p>First password: <span className="font-mono font-semibold">{made?.password}</span></p>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={printWelcome}><Printer className="h-4 w-4 mr-2" />Print</Button>
            <Button variant="outline" onClick={() => navigator.clipboard.writeText(welcomeText).then(() => toast({ title: 'Copied' }))}>
              <Copy className="h-4 w-4 mr-2" />Copy message
            </Button>
            <Button onClick={() => setMade(null)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(removing)} onOpenChange={(o) => !o && setRemoving(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove {removing?.data.name}?</DialogTitle>
            <DialogDescription>They will no longer be able to open the teacher pages. You can add them again later.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoving(null)}>Cancel</Button>
            <Button variant="destructive" onClick={remove} disabled={busy}>Remove</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TeachersPanel;
