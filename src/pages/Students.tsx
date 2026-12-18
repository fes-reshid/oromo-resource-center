import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpenCheck, GraduationCap, HeartHandshake, LineChart, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import schoolHero from '@/assets/school-hero.jpg';
import LoginCard from '@/components/students/LoginCard';
import RegisterForm from '@/components/students/RegisterForm';
import ChangePassword from '@/components/students/ChangePassword';
import StudentDashboard from '@/components/students/StudentDashboard';
import AdminDashboard from '@/components/students/AdminDashboard';
import { isPortalConfigured } from '@/lib/students/config';
import { loadSession, saveSession, type Session } from '@/lib/students/auth';
import { findMyStudent, isAdmin, recordLogin, type Student } from '@/lib/students/api';

const USERNAME_KEY = 'orc-student-username';

type View =
  | { kind: 'loading' }
  | { kind: 'signedOut' }
  | { kind: 'admin'; session: Session }
  | { kind: 'student'; session: Session; student: Student; changingPassword: boolean }
  | { kind: 'noAccess'; session: Session };

const FEATURES = [
  { icon: BookOpenCheck, title: 'Register online', text: 'Families send one short form for each child.' },
  { icon: Lock, title: 'Your own login', text: 'Each student gets a private username and password.' },
  { icon: LineChart, title: 'Follow progress', text: "Lessons, scores, attendance and teachers' notes in one place." },
];

const Students = () => {
  const [view, setView] = useState<View>({ kind: 'loading' });
  const configured = isPortalConfigured();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // Set when a student was sent here from the workshop course (/course).
  const goToCourse = params.get('next') === 'course';

  const resolve = async (session: Session, username: string | null) => {
    try {
      if (await isAdmin(session)) {
        if (goToCourse) return navigate('/course');
        return setView({ kind: 'admin', session });
      }
      const name = username ?? localStorage.getItem(USERNAME_KEY);
      const student = name ? await findMyStudent(session, name) : null;
      if (!student) return setView({ kind: 'noAccess', session });
      localStorage.setItem(USERNAME_KEY, student.username);
      if (!student.mustChangePassword) recordLogin(session, student.username);
      if (goToCourse && !student.mustChangePassword) return navigate('/course');
      setView({ kind: 'student', session, student, changingPassword: student.mustChangePassword });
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

  const signedIn = view.kind === 'admin' || view.kind === 'student';

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className={`relative overflow-hidden ${signedIn ? 'h-48' : 'h-[26rem]'}`}>
        <img src={schoolHero} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-deep-forest/85" />
        <div className="absolute inset-0 flex items-center justify-center px-4">
          <div className="text-center text-primary-foreground max-w-3xl">
            <GraduationCap className={`${signedIn ? 'h-10 w-10 mb-2' : 'h-16 w-16 mb-4'} mx-auto`} />
            <h1 className={`${signedIn ? 'text-3xl md:text-4xl' : 'text-4xl md:text-6xl mb-4'} font-bold`}>Student Portal</h1>
            {!signedIn && (
              <p className="text-lg md:text-xl opacity-95">
                Register for classes, sign in with your own login, and follow your learning journey at the Oromo Resource Centre.
              </p>
            )}
          </div>
        </div>
      </section>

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

        {configured && view.kind === 'signedOut' && (
          <div className="space-y-12">
            <div className="grid md:grid-cols-3 gap-4">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex gap-4 items-start rounded-2xl bg-sand-beige/30 border border-border p-5">
                  <div className="w-11 h-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0"><Icon className="h-5 w-5" /></div>
                  <div><p className="font-semibold">{title}</p><p className="text-sm text-muted-foreground">{text}</p></div>
                </div>
              ))}
            </div>
            <Tabs defaultValue="signin" className="max-w-4xl mx-auto">
              <TabsList className="grid grid-cols-2 w-full max-w-md mx-auto mb-8 h-12">
                <TabsTrigger value="signin" className="text-base">Sign in</TabsTrigger>
                <TabsTrigger value="register" className="text-base">Register</TabsTrigger>
              </TabsList>
              <TabsContent value="signin" className="max-w-lg mx-auto">
                <LoginCard onSignedIn={(s, u) => { setView({ kind: 'loading' }); resolve(s, u); }} />
              </TabsContent>
              <TabsContent value="register"><RegisterForm /></TabsContent>
            </Tabs>
          </div>
        )}

        {view.kind === 'admin' && <AdminDashboard session={view.session} onSignOut={signOut} onOpenCourse={() => navigate('/course')} />}

        {view.kind === 'student' && (view.changingPassword ? (
          <ChangePassword
            session={view.session}
            username={view.student.username}
            firstTime={view.student.mustChangePassword}
            onDone={(s) => goToCourse ? navigate('/course') : setView({ kind: 'student', session: s, student: { ...view.student, mustChangePassword: false }, changingPassword: false })}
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

      <Footer />
    </div>
  );
};

export default Students;
