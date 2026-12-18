import { Copy, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import type { NewLogin } from '@/lib/students/api';

const SITE = 'oromorc.org/students';

interface Props {
  logins: NewLogin[] | null;
  failed: string[];
  onClose: () => void;
}

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

// Shows every login made by "Give all logins". The first passwords exist only
// here (Firebase keeps them hashed), so the admin copies or prints them now.
const BulkCredentialsDialog = ({ logins, failed, onClose }: Props) => {
  const { toast } = useToast();
  if (!logins) return null;

  const copyAll = async () => {
    const text = [
      `Oromo Resource Centre student logins (${SITE})`,
      ...logins.map((l) => `${l.name}: username ${l.username}, first password ${l.password}`),
      'Each student chooses their own password the first time they sign in.',
    ].join('\n');
    await navigator.clipboard.writeText(text);
    toast({ title: 'Copied', description: `${logins.length} logins copied.` });
  };

  const printAll = () => {
    const w = window.open('', '_blank', 'width=800,height=900');
    if (!w) {
      toast({ title: 'Print window blocked', description: 'Allow pop-ups for this site, then press Print again.', variant: 'destructive' });
      return;
    }
    const cards = logins
      .map(
        (l) => `<div class="card"><h3>${esc(l.name)}</h3>
          <p>Username: <b class="mono">${esc(l.username)}</b></p>
          <p>First password: <b class="mono">${esc(l.password)}</b></p></div>`,
      )
      .join('');
    w.document.write(`<html><head><title>Student logins</title><style>
      body{font-family:system-ui;padding:24px;color:#222}
      h1{color:#1a6634;font-size:20px;margin:0 0 4px}
      .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:16px}
      .card{border:1px dashed #999;border-radius:10px;padding:12px 16px;break-inside:avoid}
      .card h3{margin:0 0 6px;font-size:16px}.card p{margin:4px 0;font-size:15px}
      .mono{font-family:monospace;font-size:17px}.note{color:#555;font-size:13px}
      </style></head><body>
      <h1>Oromo Resource Centre student logins</h1>
      <p class="note">Student page: <b>${SITE}</b>. Each student chooses their own password the first time they sign in. Cut along the dashed lines.</p>
      <div class="grid">${cards}</div>
      <script>window.print()</script></body></html>`);
    w.document.close();
  };

  const close = () => {
    if (window.confirm('The first passwords are shown only now. Have you copied or printed them?')) onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{logins.length} logins ready</DialogTitle>
          <DialogDescription>
            The first passwords are shown only now, so print or copy them before closing.
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-3">
          <Button className="flex-1" onClick={printAll} disabled={!logins.length}><Printer className="h-4 w-4 mr-2" />Print all</Button>
          <Button variant="outline" className="flex-1" onClick={copyAll} disabled={!logins.length}><Copy className="h-4 w-4 mr-2" />Copy all</Button>
        </div>
        {failed.length > 0 && (
          <p className="text-sm text-destructive">
            No login made for: {failed.join(', ')}. They are still in Registrations, so you can try Give login on each.
          </p>
        )}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Username</TableHead>
              <TableHead>First password</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logins.map((l) => (
              <TableRow key={l.username}>
                <TableCell className="font-medium">{l.name}</TableCell>
                <TableCell className="font-mono">{l.username}</TableCell>
                <TableCell className="font-mono">{l.password}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DialogContent>
    </Dialog>
  );
};

export default BulkCredentialsDialog;
