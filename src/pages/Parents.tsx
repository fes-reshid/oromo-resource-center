import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award, BookOpen, CalendarDays, Check, Clock, Copy, Gamepad2, GraduationCap, HandHeart, Heart, KeyRound,
  MapPin, Moon, Share2, ShieldCheck, Sparkles, Star, Trophy, UserPlus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
const schoolHero = '/lovable-uploads/gallery-1.jpg'; // real ORC photo, not a stock image
import eventsContent from '@/content/upcoming-events.json';
import { COURSE, GAMES, WORKSHOP } from '@/content/course-january-2027';

const PAGE_URL = 'https://oromorc.org/parents';

type WorkshopEvent = {
  title?: string;
  certificateNote?: string;
  awardsNote?: string;
  registrationPeriod?: string;
  registerUrl?: string;
};

const workshopEvent = (eventsContent.events as WorkshopEvent[]).find((e) => e.title === WORKSHOP.title);

const lessonCount = COURSE.reduce((n, m) => n + m.lessons.length, 0);
const questionCount = COURSE.reduce((n, m) => n + m.lessons.reduce((q, l) => q + l.quiz.length, 0), 0);

const Parents = () => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = 'For Parents: January Workshop Course | Oromo Resource Centre Inc';
  }, []);

  const share = async () => {
    const data = { title: 'January Workshop Course for children', text: 'How our children use the January workshop course at the Oromo Resource Centre', url: PAGE_URL };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
    } catch {
      // The person closed the share sheet; fall back to copying.
    }
    try {
      await navigator.clipboard.writeText(PAGE_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const steps = [
    {
      icon: UserPlus,
      title: 'Register your child',
      text: workshopEvent?.registrationPeriod
        ? `Fill in the workshop form. ${workshopEvent.registrationPeriod}.`
        : 'Fill in the workshop registration form.',
      action: workshopEvent?.registerUrl ? { to: workshopEvent.registerUrl, label: 'Register' } : undefined,
    },
    {
      icon: KeyRound,
      title: 'Get a login from the centre',
      text: 'The centre gives each child their own username and a first password.',
    },
    {
      icon: Sparkles,
      title: 'Sign in on the Student Portal',
      text: 'Your child signs in, chooses their own password, then presses “Open the workshop course”.',
      action: { to: '/students?next=course', label: 'Student sign-in' },
    },
    {
      icon: Gamepad2,
      title: 'Learn, play and collect stars',
      text: `${lessonCount} short lessons, ${questionCount} quiz questions and ${GAMES.length} games. Children earn points, stars, levels and badges as they go.`,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-violet-50 to-amber-50">
      <Header />

      <section className="relative h-72 overflow-hidden">
        <img src={schoolHero} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-700/90 via-violet-700/85 to-fuchsia-700/80" />
        <Moon aria-hidden className="absolute right-6 top-6 h-24 w-24 text-white/15" />
        <Star aria-hidden className="absolute left-10 top-10 h-5 w-5 fill-white/40 text-white/40" />
        <div className="absolute inset-0 flex items-center justify-center px-4">
          <div className="text-center text-white max-w-3xl">
            <HandHeart className="h-10 w-10 mx-auto mb-2" />
            <h1 className="text-3xl md:text-5xl font-extrabold">For Parents</h1>
            <p className="opacity-90 mt-2 text-lg">How your child uses the January Workshop course</p>
          </div>
        </div>
      </section>

      <main id="main-content" className="container mx-auto px-4 py-12 md:py-16 max-w-5xl space-y-12">
        <section className="text-center space-y-4">
          <p className="text-xl md:text-2xl font-bold">{WORKSHOP.title}</p>
          <p className="text-muted-foreground">{WORKSHOP.titleOromo}</p>
          <p className="max-w-2xl mx-auto text-lg leading-relaxed">
            Alongside the classes with {WORKSHOP.teacher}, registered children get their own online course. It helps them go over
            each day’s lesson at home with short readings, quizzes and games.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" className="rounded-full" onClick={share}>
              {copied ? <Check className="h-4 w-4 mr-2" /> : <Share2 className="h-4 w-4 mr-2" />}
              {copied ? 'Link copied' : 'Share this page'}
            </Button>
            <Button size="lg" variant="outline" className="rounded-full" asChild>
              <Link to="/students?next=course">Student sign-in</Link>
            </Button>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2">
            <BookOpen className="h-7 w-7 text-emerald-600" /> What your child will learn
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {COURSE.map((m, i) => (
              <div key={m.id} className="rounded-[2rem] bg-white shadow-xl overflow-hidden">
                <div className={`p-6 text-white bg-gradient-to-br ${i === 0 ? 'from-emerald-500 to-teal-600' : 'from-amber-500 to-orange-600'}`}>
                  <p dir="rtl" lang="ar" className="font-arabic text-3xl text-right leading-relaxed">{m.arabicTitle}</p>
                  <h3 className="text-2xl font-extrabold">{m.title}</h3>
                  <p className="text-white/90">{m.subtitle}</p>
                </div>
                <ul className="p-6 space-y-2">
                  {m.lessons.map((l) => (
                    <li key={l.id} className="flex gap-2">
                      <Star className="h-4 w-4 mt-1 shrink-0 fill-amber-400 text-amber-400" />
                      <span>{l.title}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2">
            <Sparkles className="h-7 w-7 text-violet-600" /> How it works
          </h2>
          <ol className="grid sm:grid-cols-2 gap-4">
            {steps.map(({ icon: Icon, title, text, action }, i) => (
              <li key={title} className="rounded-3xl bg-white shadow-md p-5 flex gap-4">
                <span className="relative h-12 w-12 shrink-0 rounded-2xl bg-violet-100 text-violet-700 grid place-items-center">
                  <Icon className="h-6 w-6" />
                  <span className="absolute -top-2 -left-2 h-6 w-6 rounded-full bg-violet-600 text-white text-xs font-extrabold grid place-items-center">{i + 1}</span>
                </span>
                <div className="space-y-2">
                  <p className="font-extrabold text-lg">{title}</p>
                  <p className="text-muted-foreground">{text}</p>
                  {action && (
                    <Button size="sm" variant="secondary" className="rounded-full" asChild>
                      <Link to={action.to}>{action.label}</Link>
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid md:grid-cols-2 gap-6">
          <div className="rounded-[2rem] bg-white shadow-md p-6 space-y-3">
            <h2 className="text-2xl font-extrabold flex items-center gap-2">
              <ShieldCheck className="h-7 w-7 text-emerald-600" /> Keeping children safe
            </h2>
            <ul className="space-y-2">
              {[
                'Each child signs in with their own login and sees only their own details.',
                'There is no public scoreboard. Points, stars and badges are kept on your child’s own device.',
                'There is no chat or messaging with other people in the course.',
                'Every lesson shows where its Qur’an verses and hadith come from.',
              ].map((t) => (
                <li key={t} className="flex gap-2"><Check className="h-5 w-5 mt-0.5 shrink-0 text-emerald-600" /><span>{t}</span></li>
              ))}
            </ul>
          </div>
          <div className="rounded-[2rem] bg-white shadow-md p-6 space-y-3">
            <h2 className="text-2xl font-extrabold flex items-center gap-2">
              <Heart className="h-7 w-7 text-rose-500" /> How you can help at home
            </h2>
            <ul className="space-y-2">
              {[
                'Ask your child to teach you what they learned today.',
                'Pray one salah together and go over the steps from the course.',
                'Celebrate each new badge and level with them.',
                'Where scholars differ on a detail, follow what the teacher says in class.',
              ].map((t) => (
                <li key={t} className="flex gap-2"><Star className="h-5 w-5 mt-0.5 shrink-0 fill-amber-400 text-amber-400" /><span>{t}</span></li>
              ))}
            </ul>
          </div>
        </section>

        <section className="rounded-[2rem] bg-white shadow-md p-6 grid sm:grid-cols-2 gap-5">
          {[
            { icon: CalendarDays, label: 'Dates', value: WORKSHOP.dates },
            { icon: Clock, label: 'When', value: WORKSHOP.schedule },
            { icon: GraduationCap, label: 'Teacher', value: `${WORKSHOP.teacher} (${WORKSHOP.teacherNote.toLowerCase()})` },
            { icon: MapPin, label: 'Where', value: WORKSHOP.location },
            ...(workshopEvent?.certificateNote ? [{ icon: Award, label: 'Certificate', value: workshopEvent.certificateNote }] : []),
            ...(workshopEvent?.awardsNote ? [{ icon: Trophy, label: 'Prizes', value: workshopEvent.awardsNote }] : []),
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex gap-3">
              <span className="h-10 w-10 shrink-0 rounded-2xl bg-sky-100 text-sky-700 grid place-items-center"><Icon className="h-5 w-5" /></span>
              <div><p className="text-muted-foreground text-sm">{label}</p><p className="font-semibold">{value}</p></div>
            </div>
          ))}
        </section>

        <section className="text-center space-y-3">
          <p className="text-muted-foreground">Share this page with other parents:</p>
          <div className="inline-flex items-center gap-2 rounded-full bg-white shadow px-4 py-2 font-mono text-sm">
            {PAGE_URL}
            <button type="button" onClick={share} className="text-violet-700 hover:text-violet-900" aria-label="Copy or share the link">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
          <p className="text-sm text-muted-foreground">Questions about logins or classes? Please speak to the centre.</p>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Parents;
