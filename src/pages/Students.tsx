import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { HeartHandshake, Lock, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import LoginCard from '@/components/students/LoginCard';
import ChangePassword from '@/components/students/ChangePassword';
import StudentDashboard from '@/components/students/StudentDashboard';
import AdminDashboard from '@/components/students/AdminDashboard';
import QuestNight from '@/components/students/QuestNight';
import { OrcBadge } from '@/components/students/OrcBadge';
import WelcomeAfterLogin from '@/components/students/WelcomeAfterLogin';
import { COURSE_OPEN_FOR_STUDENTS, isPortalConfigured } from '@/lib/students/config';
import { loadSession, saveSession, type Session } from '@/lib/students/auth';
import { findMyStudent, getStaff, recordLogin, type Staff, type Student } from '@/lib/students/api';

const USERNAME_KEY = 'orc-student-username';

type View =
  | { kind: 'loading' }
  | { kind: 'signedOut' }
  | { kind: 'admin'; session: Session; staff: Staff; changingPassword: boolean }
  | { kind: 'student'; session: Session; student: Student; changingPassword: boolean; welcome: boolean }
  | { kind: 'noAccess'; session: Session };


const Students = () => {
  const [view, setView] = useState<View>({ kind: 'loading' });
  const configured = isPortalConfigured();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // Set when a student was sent here from the workshop course (/course).
  const goToCourse = params.get('next') === 'course';

  // fresh: the student has just typed their username and password (not a reload of a saved sign-in).
  const resolve = async (session: Session, username: string | null, fresh = false) => {
    try {
      const staff = await getStaff(session);
      if (staff) {
        if (goToCourse && !staff.mustChangePassword) return navigate('/course');
        return setView({ kind: 'admin', session, staff, changingPassword: Boolean(staff.mustChangePassword) });
      }
      const name = username ?? localStorage.getItem(USERNAME_KEY);
      const student = name ? await findMyStudent(session, name) : null;
      if (!student) return setView({ kind: 'noAccess', session });
      localStorage.setItem(USERNAME_KEY, student.username);
      if (!student.mustChangePassword) recordLogin(session, student.username);
      if (goToCourse && COURSE_OPEN_FOR_STUDENTS && !student.mustChangePassword) return navigate('/course');
      setView({ kind: 'student', session, student, changingPassword: student.mustChangePassword, welcome: fresh && !student.mustChangePassword });
    } catch {
      signOut();
    }
  };

  useEffect(() => {
    document.title = 'Student Portal | Oromo Resource Centre Inc';
    if (!configured) return;
    const s = loadSession();
    if (s) resolve(s, null);
    else setView({ kind: 'signedOut' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signOut = () => {
    saveSession(null);
    localStorage.removeItem(USERNAME_KEY);
    setView({ kind: 'signedOut' });
  };

  const welcoming = view.kind === 'student' && view.welcome && !view.changingPassword;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {welcoming && view.kind === 'student' && (
        <WelcomeAfterLogin
          firstName={view.student.firstName}
          onContinue={() => { setView({ ...view, welcome: false }); window.scrollTo(0, 0); }}
          onOpenCourse={() => navigate('/course')}
        />
      )}

      {configured && view.kind === 'signedOut' && (
        <QuestNight className="py-12 md:py-16 min-h-[36rem]">
          <div className="container mx-auto px-4 max-w-4xl flex flex-col items-center text-center">
            <OrcBadge size="lg" />
            <p className="quest-bis text-2xl md:text-3xl mt-5">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
            <h1 className="text-5xl md:text-6xl font-bold leading-none mt-3 mb-8">Student Portal</h1>

            <div className="w-full max-w-md text-left">
              <LoginCard onSignedIn={(s, u) => { setView({ kind: 'loading' }); resolve(s, u, true); }} />
            </div>
            <Link to="/students/register" className="quest-btn gold mt-8">
              <UserPlus className="h-5 w-5" /> Register a new student
            </Link>
          </div>
        </QuestNight>
      )}

      {!welcoming && !(configured && view.kind === 'signedOut') && (
        <QuestNight className="py-10" moon={false}>
          <div className="text-center px-4">
            <div className="flex items-center justify-center gap-4">
              <OrcBadge />
              <div className="text-left">
                <p className="quest-kick text-sm">Oromo Resource Centre</p>
                <h1 className="text-3xl md:text-4xl font-bold leading-tight">Student Portal</h1>
              </div>
            </div>
          </div>
        </QuestNight>
      )}

      {!welcoming && (
      <main id="main-content" className="container mx-auto px-4 py-12 md:py-16 max-w-6xl">
        {!configured && (
          <Card className="border-0 shadow-xl max-w-2xl mx-auto">
            <CardContent className="py-14 text-center space-y-4">
              <HeartHandshake className="h-12 w-12 text-primary mx-auto" />
              <h2 className="text-2xl font-bold">The student portal is coming soon</h2>
              <p className="text-muted-foreground">Until it opens, you can still register your child on our enrollment page.</p>
              <Button asChild size="lg"><Link to="/enrollment">Go to enrollment</Link></Button>
            </CardContent>
          </Card>
        )}

        {configured && view.kind === 'loading' && <p className="text-center text-muted-foreground py-20">Loading…</p>}


        {view.kind === 'admin' && (view.changingPassword ? (
          <ChangePassword
            session={view.session}
            username=""
            staff
            firstTime={Boolean(view.staff.mustChangePassword)}
            onDone={(s) => setView({ kind: 'admin', session: s, staff: { ...view.staff, mustChangePassword: false }, changingPassword: false })}
            onCancel={view.staff.mustChangePassword ? undefined : () => setView({ ...view, changingPassword: false })}
          />
        ) : (
          <AdminDashboard
            session={view.session}
            role={view.staff.role}
            name={view.staff.name}
            onSignOut={signOut}
            onOpenCourse={() => navigate('/course')}
            onChangePassword={() => setView({ ...view, changingPassword: true })}
          />
        ))}

        {view.kind === 'student' && (view.changingPassword ? (
          <ChangePassword
            session={view.session}
            username={view.student.username}
            firstTime={view.student.mustChangePassword}
            onDone={(s) => goToCourse && COURSE_OPEN_FOR_STUDENTS
              ? navigate('/course')
              : setView({
                  kind: 'student',
                  session: s,
                  student: { ...view.student, mustChangePassword: false },
                  changingPassword: false,
                  welcome: view.student.mustChangePassword,
                })}
            onCancel={view.student.mustChangePassword ? undefined : () => setView({ ...view, changingPassword: false })}
          />
        ) : (
          <StudentDashboard
            session={view.session}
            student={view.student}
            onChangePassword={() => setView({ ...view, changingPassword: true })}
            onOpenCourse={() => navigate('/course')}
            onSignOut={signOut}
          />
        ))}

        {view.kind === 'noAccess' && (
          <Card className="border-0 shadow-xl max-w-lg mx-auto">
            <CardContent className="py-12 text-center space-y-4">
              <Lock className="h-10 w-10 text-primary mx-auto" />
              <h2 className="text-xl font-bold">This login isn't linked to a student</h2>
              <p className="text-muted-foreground">It may have been turned off. Please speak to the centre.</p>
              <Button variant="outline" onClick={signOut}>Sign out</Button>
            </CardContent>
          </Card>
        )}
      </main>
      )}

      <Footer />
    </div>
  );
};

export default Students;
