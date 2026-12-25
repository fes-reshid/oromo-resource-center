import { useState } from 'react';
import { Eye, EyeOff, KeyRound, LogIn } from 'lucide-react';
import { signInWithEmail, usernameToEmail, type Session } from '@/lib/students/auth';
import { lookupLogin } from '@/lib/students/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Props {
  onSignedIn: (session: Session, username: string | null) => void;
}

const LoginCard = ({ onSignedIn }: Props) => {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setShake(false);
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
      requestAnimationFrame(() => setShake(true));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className={`border-0 shadow-lg ${shake ? 'animate-shake' : ''}`} onAnimationEnd={() => setShake(false)}>
      <CardHeader className="pb-4">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-2">
          <KeyRound className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-2xl">Sign in</CardTitle>
        <CardDescription>Students sign in with their username. Staff use their email address.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="portal-username">Username</Label>
            <Input
              id="portal-username"
              className="h-12 text-base"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="e.g. abdula"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="portal-password">Password</Label>
            <div className="relative">
              <Input
                id="portal-password"
                className="h-12 text-base pr-12"
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>
          {error && <p className="text-sm font-semibold text-destructive" role="alert">{error}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            <LogIn className="h-5 w-5 mr-2" />
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default LoginCard;
