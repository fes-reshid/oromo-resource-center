import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Check, School, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Header from '@/components/Header';
import { WORKSHOP } from '@/content/course-january-2027';
import { checkIn, listCheckins, todayKey, type Checkin } from '@/lib/students/api';
import type { Doc } from '@/lib/students/firestore';
import { FirestoreError } from '@/lib/students/firestore';

const dateLabel = (key: string) =>
  new Date(`${key}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

// Subtle interlocking-star geometric motif, like Tuhfatul Atfaal's check-in banner, in ORC's gold.
const GEOMETRIC_PATTERN =
  'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'60\' height=\'60\' viewBox=\'0 0 60 60\'%3E%3Cg fill=\'none\' stroke=\'%23d9b46a\' stroke-opacity=\'0.35\'%3E%3Crect x=\'14\' y=\'14\' width=\'32\' height=\'32\' transform=\'rotate(45 30 30)\'/%3E%3Crect x=\'22\' y=\'22\' width=\'16\' height=\'16\' transform=\'rotate(45 30 30)\'/%3E%3C/g%3E%3C/svg%3E")';

/** oromorc.org/students/attendance: a public, no-login "I'm here" board for today's class. */
const Attendance = () => {
  const today = todayKey();
  const [username, setUsername] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [entries, setEntries] = useState<Doc<Checkin>[] | null>(null);

  const load = useCallback(() => {
    listCheckins(today).then(setEntries).catch(() => setEntries([]));
  }, [today]);

  useEffect(() => {
    document.title = 'Class check-in | Oromo Resource Centre Inc';
    window.scrollTo(0, 0);
    load();
    const t = window.setInterval(load, 15_000);
    return () => window.clearInterval(t);
  }, [load]);

  const submit = async () => {
    const name = username.trim();
    if (!name) return;
    setState('busy');
    try {
      await checkIn(name);
      setState('done');
      setMessage(`Assalāmu ʿalaykum, ${name}! You're marked present today.`);
      setUsername('');
      load();
    } catch (err) {
      if (err instanceof FirestoreError && err.status === 409) {
        setState('done');
        setMessage(`Assalāmu ʿalaykum, ${name}! You were already marked present today.`);
        setUsername('');
        load();
      } else {
        setState('error');
        setMessage('Something went wrong. Please try again, or ask your teacher for help.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="py-10 md:py-14">
        <div className="container mx-auto px-4 max-w-xl space-y-6">
          <div
            className="rounded-[1.6rem] border-[3px] border-amber-200/80 overflow-hidden"
            style={{ boxShadow: '0 12px 30px 0 rgba(60,45,20,0.14)' }}
          >
            <div
              className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 text-white p-6 md:p-7"
              style={{ backgroundImage: `${GEOMETRIC_PATTERN}, linear-gradient(to bottom right, rgb(2 44 34), rgb(6 78 59), rgb(4 120 87))` }}
            >
              <p className="text-amber-300/90 text-xs font-bold uppercase tracking-wider">Oromo Resource Centre · Workshop</p>
              <h1 className="text-3xl mt-1" style={{ fontFamily: 'Marcellus, serif' }}>Class check-in</h1>
              <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5">
                  <CalendarDays className="h-4 w-4" />{dateLabel(today)}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5">
                  <School className="h-4 w-4" />{WORKSHOP.title}
                </span>
              </div>
            </div>

            <div className="bg-white p-6 md:p-8 text-center space-y-4">
              <p dir="rtl" lang="ar" className="font-arabic text-3xl text-emerald-800">السَّلَامُ عَلَيْكُمْ</p>
              <h2 className="text-2xl text-emerald-800" style={{ fontFamily: 'Marcellus, serif' }}>Welcome to class!</h2>
              <p className="text-muted-foreground text-lg" style={{ fontFamily: '"Cormorant Garamond", serif' }}>
                Write your <strong>username</strong> and tap <strong>Present</strong>.
              </p>
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
                placeholder="your username"
                className="text-center text-lg h-12"
                disabled={state === 'busy'}
              />
              <Button
                size="lg"
                className="w-full rounded-full bg-emerald-700 hover:bg-emerald-800 text-lg h-12"
                onClick={submit}
                disabled={state === 'busy' || !username.trim()}
              >
                <Check className="h-5 w-5 mr-2" />Present
              </Button>
              <p className={`min-h-[1.5rem] text-sm ${state === 'error' ? 'text-destructive' : 'text-emerald-700 font-semibold'}`}>
                {message || 'Assalāmu ʿalaykum! Your name will appear here.'}
              </p>
            </div>

            <div className="bg-[#fdf8ec] p-6 space-y-3 border-t-[3px] border-amber-200/80">
              <div className="flex items-center justify-between">
                <p className="font-bold inline-flex items-center gap-2"><Users className="h-5 w-5 text-emerald-700" />Here today</p>
                <span className="rounded-full bg-emerald-800 text-white px-3 py-1 text-sm font-bold">{entries?.length ?? 0}</span>
              </div>
              {entries === null ? (
                <p className="text-muted-foreground text-sm">Loading…</p>
              ) : entries.length === 0 ? (
                <p className="text-muted-foreground text-sm">No one has checked in yet.</p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {entries.map((e) => (
                    <li key={e.id} className="rounded-full bg-white border border-amber-200 px-3 py-1 text-sm font-mono">{e.data.username}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="text-center">
            <Link to="/students" className="inline-flex items-center gap-2 text-primary font-semibold hover:underline">
              <ArrowLeft className="h-4 w-4" /> Back to the Student Portal
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Attendance;
