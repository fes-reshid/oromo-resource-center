import { useState } from 'react';
import { Eye, EyeOff, KeyRound, LogIn } from 'lucide-react';
import { signInWithEmail, usernameToEmail, type Session } from '@/lib/students/auth';
import { lookupLogin } from '@/lib/students/api';
import './quest.css';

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
    <div className={`quest quest-card p-7 md:p-9 ${shake ? 'quest-shake' : ''}`} onAnimationEnd={() => setShake(false)}>
      <div className="flex items-center gap-4 mb-6">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0" style={{ background: '#e3f7ee', color: '#0b7a5c' }}>
          <KeyRound className="h-7 w-7" />
        </div>
        <div>
          <h2 className="text-3xl font-bold leading-tight">Student sign in</h2>
          <p className="text-[var(--q-soft)]">Your lessons, quizzes and games are waiting.</p>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-5">
        <div className="space-y-2">
          <label htmlFor="portal-username" className="fd font-semibold text-lg block">Username</label>
          <input
            id="portal-username"
            className="quest-field w-full px-4"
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
          <label htmlFor="portal-password" className="fd font-semibold text-lg block">Password</label>
          <div className="relative">
            <input
              id="portal-password"
              className="quest-field w-full px-4 pr-12"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--q-soft)] hover:text-[var(--q-ink)]"
              aria-label={show ? 'Hide password' : 'Show password'}
            >
              {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {error && <p className="text-sm font-semibold text-[#c53030]" role="alert">{error}</p>}
        <button type="submit" className="quest-btn w-full" disabled={busy}>
          <LogIn className="h-5 w-5" />
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <div className="quest-help p-4 text-sm leading-relaxed">
          <p className="fd font-semibold text-base mb-1">What is my username?</p>
          The first five letters of your last name, then the first letter of your first name.
          For example, <b>Ayaan Abdullahi</b> signs in as <span className="font-mono font-bold">abdula</span>.
          The centre gives you your first password.
        </div>
      </form>
    </div>
  );
};

export default LoginCard;
