import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpen, KeyRound, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Header from '@/components/Header';
import { closeAccount, openAccount } from '@/lib/course/account';
import { isPortalConfigured } from '@/lib/students/config';
import { loadSession, saveSession, validSession, type Session } from '@/lib/students/auth';
import { courseRecordOf, findExamMark, findMyStudent, isAdmin, type ExamMark } from '@/lib/students/api';
import { readBoard, type Board, type Work } from '@/lib/students/board';

// The lessons load only after the sign-in check below has passed.
const loadLessons = () => import('@/components/course/CourseView');
const CourseView = lazy(loadLessons);

// Large, slowly drifting Arabic letters behind the banner title, instead of a photo.
const CALLIGRAPHY_LETTERS = ['ا', 'ب', 'ع', 'ل', 'م', 'ق', 'ر', 'ن'];
const CalligraphyBackdrop = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
    {CALLIGRAPHY_LETTERS.map((letter, i) => (
      <span
        key={i}
        className="absolute font-arabic text-amber-200 motion-safe:animate-letter-drift"
        style={{
          left: `${(i * 13 + 4) % 100}%`,
          top: `${(i % 2 === 0 ? 10 : 45) + (i * 7) % 30}%`,
          fontSize: `${2.5 + (i % 3)}rem`,
          animationDelay: `${i * 0.6}s`,
          animationDuration: `${6 + (i % 3)}s`,
        }}
      >
        {letter}
      </span>
    ))}
  </div>
);

/** Shown for a moment after the sign-in, in the colours and the place of the course itself. */
const Opening = ({ title }: { title: string }) => (
  <div role="status" className="grid min-h-[17rem] place-items-center rounded-[2rem] border-[3px] border-amber-300 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 text-center text-white shadow-2xl">
    <div>
      <p className="font-marcellus text-3xl md:text-5xl">{title}</p>
      <p className="mt-2 font-semibold text-amber-200 motion-safe:animate-pulse">Opening your course…</p>
    </div>
  </div>
);

const USERNAME_KEY = 'orc-student-username';

type View =
  | { kind: 'loading' }
  | { kind: 'signedOut' }
  | { kind: 'mustChangePassword' }
  | { kind: 'noAccess' }
  | { kind: 'open'; progressKey: string; greetingName: string; studentName: string; admin: boolean; findMark?: () => Promise<ExamMark | null>; readBoard: (own: Work) => Promise<Board> };

const COURSES = {
  course: { title: 'The Salah Course', line: 'From wudu to the final salam' },
  wudu: { title: 'The Wudu Course', line: 'The key to your salah' },
  islam: { title: 'Keep My Islam Safe', line: 'The ten things that break Islam' },
};

const Course = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [view, setView] = useState<View>({ kind: 'loading' });
  const course = params.get('course');
  const next = course === 'wudu' || course === 'islam' ? course : 'course'; // the Student Portal opens the same course after the sign-in
  const { title, line } = COURSES[next];

  useEffect(() => {
    document.title = `${title} | Oromo Resource Centre Inc`;
  }, [title]);

  useEffect(() => {
    const stored = loadSession();
    if (!isPortalConfigured() || !stored) {
      setView({ kind: 'signedOut' });
      return;
    }
    let left = false;
    // The course opens with everything this person has done, also on another device. The lessons load at the same time.
    const open = async (session: Session, record: string, person: Omit<Extract<View, { kind: 'open' }>, 'kind'>) => {
      if (left) return;
      loadLessons().catch(() => undefined); // if this fails, it is asked for again below
      await openAccount(session, record, person.progressKey);
      if (!left) setView({ kind: 'open', ...person });
    };
    (async () => {
      try {
        const session = await validSession(stored);
        if (await isAdmin(session)) return await open(session, courseRecordOf.teacher(session.uid), { progressKey: `admin-${session.uid}`, greetingName: '', studentName: '', admin: true, readBoard: (own) => readBoard(session, own) });
        const username = localStorage.getItem(USERNAME_KEY);
        const student = username ? await findMyStudent(session, username) : null;
        if (!student || !student.active) return setView({ kind: 'noAccess' });
        if (student.mustChangePassword) return setView({ kind: 'mustChangePassword' });
        await open(session, courseRecordOf.student(student.username), {
          progressKey: student.username,
          greetingName: student.firstName,
          studentName: `${student.firstName} ${student.lastName}`,
          admin: false,
          findMark: () => findExamMark(session, student.username),
          readBoard: (own) => readBoard(session, own, student),
        });
      } catch {
        setView({ kind: 'signedOut' });
      }
    })();
    return () => { left = true; closeAccount(); };
  }, []);

  const signOut = () => {
    saveSession(null);
    localStorage.removeItem(USERNAME_KEY);
    navigate('/students');
  };

  const isCourse = view.kind === 'open' || view.kind === 'loading';

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* The open course has its own painted banner. */}
      {!isCourse && (
        <section className="relative h-72 overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800">
          <CalligraphyBackdrop />
          <div className="absolute inset-0 flex items-center justify-center px-4">
            <div className="text-center text-primary-foreground max-w-3xl">
              <BookOpen className="h-10 w-10 mx-auto mb-2" />
              <h1 className="text-3xl md:text-5xl font-extrabold">{title}</h1>
              <p className="opacity-90 mt-1">{line}</p>
            </div>
          </div>
        </section>
      )}

      <main id="main-content" className={`container mx-auto px-4 max-w-6xl ${isCourse ? 'py-4 md:py-5' : 'py-12 md:py-16'}`}>
        {view.kind === 'loading' && <Opening title={title} />}

        {view.kind === 'signedOut' && (
          <Card className="border-0 shadow-xl max-w-lg mx-auto">
            <CardContent className="py-12 text-center space-y-4">
              <Lock className="h-10 w-10 text-primary mx-auto" />
              <h2 className="text-2xl font-bold">Please sign in first</h2>
              <p className="text-muted-foreground">{title} is for registered students. Sign in on the Student Portal with your username and password, and it opens by itself.</p>
              <Button asChild size="lg"><Link to={`/students?next=${next}`}>Go to the Student Portal</Link></Button>
              <p className="text-sm"><Link to="/parents" className="text-primary underline">Parents: see how the course works</Link></p>
            </CardContent>
          </Card>
        )}

        {view.kind === 'mustChangePassword' && (
          <Card className="border-0 shadow-xl max-w-lg mx-auto">
            <CardContent className="py-12 text-center space-y-4">
              <KeyRound className="h-10 w-10 text-primary mx-auto" />
              <h2 className="text-2xl font-bold">Choose your own password first</h2>
              <p className="text-muted-foreground">Before you open the course, please set your own password on the Student Portal.</p>
              <Button asChild size="lg"><Link to={`/students?next=${next}`}>Set my password</Link></Button>
            </CardContent>
          </Card>
        )}

        {view.kind === 'noAccess' && (
          <Card className="border-0 shadow-xl max-w-lg mx-auto">
            <CardContent className="py-12 text-center space-y-4">
              <Lock className="h-10 w-10 text-primary mx-auto" />
              <h2 className="text-xl font-bold">This login can't open the course</h2>
              <p className="text-muted-foreground">It isn't linked to a student, or it has been turned off. Please speak to the centre.</p>
              <Button variant="outline" onClick={signOut}>Sign out</Button>
            </CardContent>
          </Card>
        )}

        {view.kind === 'open' && (
          <Suspense fallback={<Opening title={title} />}>
            <CourseView
              progressKey={view.progressKey}
              greetingName={view.greetingName}
              studentName={view.studentName}
              findMark={view.findMark}
              readBoard={view.readBoard}
              isAdmin={view.admin}
              onSignOut={signOut}
              onBackToPortal={() => navigate('/students?show=portal')}
            />
          </Suspense>
        )}
      </main>
    </div>
  );
};

export default Course;
