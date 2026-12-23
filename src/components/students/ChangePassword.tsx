import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { changeOwnPassword, type Session } from '@/lib/students/auth';
import { markPasswordChanged, markStaffPasswordChanged } from '@/lib/students/api';

interface Props {
  session: Session;
  username: string;
  firstTime: boolean;
  onDone: (s: Session) => void;
  onCancel?: () => void;
  /** A teacher or admin, not a student. */
  staff?: boolean;
}

const ChangePassword = ({ session, username, firstTime, onDone, onCancel, staff = false }: Props) => {
  const [pw, setPw] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) return setError('Please use at least 8 characters.');
    if (pw !== again) return setError('The two passwords are not the same.');
    setBusy(true);
    setError('');
    try {
      const s = await changeOwnPassword(session, pw);
      if (staff) {
        if (firstTime) await markStaffPasswordChanged(s);
      } else {
        await markPasswordChanged(s, username);
      }
      onDone(s);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="border-0 shadow-xl max-w-lg mx-auto">
      <CardHeader className="text-center">
        <ShieldCheck className="h-12 w-12 text-primary mx-auto mb-2" />
        <CardTitle className="text-2xl">{firstTime ? 'Choose your own password' : 'Change password'}</CardTitle>
        <CardDescription>
          {firstTime
            ? 'Welcome! Please replace the first password the centre gave you with one only you know.'
            : 'Use at least 8 characters.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="new-pw">New password</Label>
            <Input id="new-pw" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-pw2">Type it again</Label>
            <Input id="new-pw2" type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} required />
          </div>
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          <div className="flex gap-3">
            <Button type="submit" className="flex-1" disabled={busy}>{busy ? 'Saving…' : 'Save password'}</Button>
            {onCancel && <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default ChangePassword;
