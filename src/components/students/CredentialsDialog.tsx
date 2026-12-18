import { Copy, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import type { NewLogin } from '@/lib/students/api';

const SITE = 'oromorc.org/students';

export const loginMessage = (l: NewLogin) =>
  `Assalamu alaikum. Here is ${l.name}'s login for the Oromo Resource Centre student page (${SITE}).\n` +
  `Username: ${l.username}\nFirst password: ${l.password}\n` +
  `The first time they sign in, they will be asked to choose their own password.`;

const CredentialsDialog = ({ login, onClose }: { login: NewLogin | null; onClose: () => void }) => {
  const { toast } = useToast();
  if (!login) return null;

  const copy = async () => {
    await navigator.clipboard.writeText(loginMessage(login));
    toast({ title: 'Copied', description: 'Paste it into a message to the family.' });
  };

  const print = () => {
    const w = window.open('', '_blank', 'width=480,height=600');
    if (!w) return;
    const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
    w.document.write(`<html><head><title>Login for ${esc(login.name)}</title></head>
      <body style="font-family:system-ui;padding:32px;text-align:center">
      <h2 style="color:#1a6634">Oromo Resource Centre</h2><p>Student page: <b>${SITE}</b></p>
      <h3>${esc(login.name)}</h3>
      <p style="font-size:20px">Username: <b style="font-family:monospace">${esc(login.username)}</b></p>
      <p style="font-size:20px">First password: <b style="font-family:monospace">${esc(login.password)}</b></p>
      <p style="color:#555">You will be asked to choose your own password the first time you sign in.</p>
      <script>window.print()</script></body></html>`);
    w.document.close();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Login ready for {login.name}</DialogTitle>
          <DialogDescription>
            Give these to the family. The password is shown only now, so copy or print it before closing.
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-2xl bg-primary/5 border border-primary/20 p-6 space-y-3 text-center">
          <p className="text-sm text-muted-foreground">Username</p>
          <p className="text-3xl font-mono font-bold text-primary">{login.username}</p>
          <p className="text-sm text-muted-foreground pt-2">First password</p>
          <p className="text-2xl font-mono font-bold">{login.password}</p>
        </div>
        <div className="flex gap-3">
          <Button className="flex-1" onClick={copy}><Copy className="h-4 w-4 mr-2" />Copy message</Button>
          <Button variant="outline" className="flex-1" onClick={print}><Printer className="h-4 w-4 mr-2" />Print card</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CredentialsDialog;
