import { useState } from 'react';
import { Eye, EyeOff, KeyRound, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signInWithEmail, usernameToEmail, type Session } from '@/lib/students/auth';
import { lookupLogin } from '@/lib/students/api';

interface Props {
  onSignedIn: (session: Session, username: string | null) => void;
}

const LoginCard = ({ onSignedIn }: Props) => {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const entered = name.trim();
      if (entered.includes('@')) {
        // Staff sign in with their own email address.
        onSignedIn(await signInWithEmail(entered, password), null);
      } else {
        const username = entered.toLowerCase();
        const login = await lookupLogin(username);
        const session = await signInWithEmail(usernameToEmail(username, login?.authEmail), password);
        onSignedIn(session, username);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="border-0 shadow-xl h-full">
      <CardHeader>
        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-2">
          <KeyRound className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-2xl">Student sign in</CardTitle>
        <CardDescription>See your lessons, attendance and teacher comments.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-5">
          <div>
            <Label htmlFor="portal-username">Username</Label>
            <Input
              id="portal-username"
              autoComplete="username"
              autoCapitalize="none"
              placeholder="e.g. abdula"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="portal-password">Password</Label>
            <div className="relative">
              <Input
                id="portal-password"
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            <LogIn className="h-4 w-4 mr-2" />
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>
          <div className="rounded-xl bg-sand-beige/40 border border-border p-4 text-sm text-muted-foreground">
            <p className="font-semibold text-foreground mb-1">What is my username?</p>
            The first five letters of your last name, then the first letter of your first name.
            For example, <span className="font-mono text-foreground">Ayaan Abdullahi</span> signs in as{' '}
            <span className="font-mono text-foreground">abdula</span>. The centre gives you your first password.
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default LoginCard;
