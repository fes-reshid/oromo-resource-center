import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award, BookHeart, BookOpen, CalendarDays, Check, ClipboardCheck, Clock, Copy, Gamepad2, GraduationCap, HandHeart, Headphones, Heart, HeartHandshake, KeyRound,
  MapPin, Moon, Share2, ShieldCheck, Sparkles, Star, Trophy, UserPlus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
const schoolHero = '/lovable-uploads/gallery-1.jpg'; // real ORC photo, not a stock image
import eventsContent from '@/content/upcoming-events.json';
import { StarMedal } from '@/components/course/CourseArt';
import { ACTIVITIES } from '@/components/course/heartActivities';
import { SALAH_LESSONS } from '@/components/course/topicProgress';
import { WORKSHOP } from '@/content/course-january-2027';
import { SALAH_LINES } from '@/content/course-passages';
import { DUAS } from '@/content/salah-duas';
import { PARTS } from '@/content/course-plan';
import { TOPICS } from '@/content/course-topics';
import { RAKAH_TOTAL, WRITTEN_MARKS } from '@/content/salah-exam';

const PAGE_URL = 'https://oromorc.org/parents';

type WorkshopEvent = {
  title?: string;
  certificateNote?: string;
  awardsNote?: string;
  registrationPeriod?: string;
  registerUrl?: string;
};

const workshopEvent = (eventsContent.events as WorkshopEvent[]).find((e) => e.title === WORKSHOP.title);

// The last part has no lessons of its own.
const LAST_PART = [
  { title: 'Practise my whole salah', blurb: 'All five prayers, every position and every word' },
  { title: 'The final examination', blurb: `Questions for ${WRITTEN_MARKS} marks, then two rak‘ahs for the teacher for ${RAKAH_TOTAL} marks` },
];

const Parents = () => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = 'For Parents: The Salah Course | Oromo Resource Centre Inc';
  }, []);

  const share = async () => {
    const data = { title: 'The Salah Course for children', text: 'How our children learn their salah at the Oromo Resource Centre', url: PAGE_URL };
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
      text: 'Your child signs in and chooses their own password. The Salah Course then opens by itself.',
      action: { to: '/students?next=course', label: 'Student sign-in' },
    },
    {
      icon: Gamepad2,
      title: 'Learn, play and collect stars',
      text: `${SALAH_LESSONS.length} short lessons, with games and a challenge for every topic. A new topic opens when your child has finished the one before it. Each day the course shows three things to do: learn, remember and practise.`,
    },
    {
      icon: ClipboardCheck,
      title: 'Take the final examination',
      text: 'It opens after the last topic. First come the questions. Then your child films two rak‘ahs at home, and you send the film to the teacher. Your child can also pray them in class instead.',
    },
    {
      icon: HeartHandshake,
      title: 'See how your child is doing',
      text: 'Every family gets a link of its own from the teacher. It shows your child’s stars, lessons and texts by heart, and the teacher’s words. You need no password for it.',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="relative h-72 overflow-hidden">
        <img src={schoolHero} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-emerald-950/85 to-emerald-900/50" />
        <Moon aria-hidden className="absolute right-6 top-6 h-24 w-24 text-amber-300/20" />
        <Star aria-hidden className="absolute left-10 top-10 h-5 w-5 fill-amber-300/50 text-amber-300/50" />
        <div className="absolute inset-0 flex items-center justify-center px-4">
          <div className="text-center text-white max-w-3xl">
            <HandHeart className="h-10 w-10 mx-auto mb-2" />
            <h1 className="text-3xl md:text-5xl font-extrabold">For Parents</h1>
            <p className="opacity-90 mt-2 text-lg">How your child learns their salah with us</p>
          </div>
        </div>
      </section>

      <main id="main-content" className="container mx-auto px-4 py-12 md:py-16 max-w-5xl space-y-12">
        <section className="text-center space-y-4">
          <p className="text-xl md:text-2xl font-bold">{WORKSHOP.title}</p>
          <p className="text-muted-foreground">{WORKSHOP.titleOromo}</p>
          <p className="max-w-2xl mx-auto text-lg leading-relaxed">
            Alongside the classes with {WORKSHOP.teacher}, registered children get their own online Salah Course. It takes them from
            wudu to the final salam, and helps them learn every word by heart at home.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" className="rounded-full" onClick={share}>
              {copied ? <Check className="h-4 w-4 mr-2" /> : <Share2 className="h-4 w-4 mr-2" />}
              {copied ? 'Link copied' : 'Share this page'}
            </Button>
            <Button size="lg" variant="outline" className="rounded-full" asChild>
              <Link to="/students?next=course">Student sign-in</Link>
            </Button>
            <Button size="lg" variant="outline" className="rounded-full" asChild>
              <Link to="/listen"><Headphones className="h-4 w-4 mr-2" />Listen to the words of salah</Link>
            </Button>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2">
            <BookOpen className="h-7 w-7 text-emerald-600" /> What your child will learn
          </h2>
          <ol className="grid gap-5 md:grid-cols-2">
            {PARTS.map((part) => (
              <li key={part.number} className="overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] shadow-lg">
                <div className="relative flex items-center gap-4 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 p-5 text-white">
                  <span aria-hidden className="orc-pattern absolute inset-0" />
                  <StarMedal size="h-16 w-16"><b className="text-2xl">{part.number}</b></StarMedal>
                  <div className="relative">
                    <h3 className="font-marcellus text-2xl">{part.title}</h3>
                    <p className="text-emerald-50">{part.blurb}</p>
                  </div>
                </div>
                <ul className="space-y-3 p-5">
                  {(part.topics.length ? part.topics.map((id) => TOPICS.find((t) => t.id === id)!) : LAST_PART).map(({ title, blurb }) => (
                    <li key={title} className="flex gap-3">
                      <Star aria-hidden className="mt-1 h-4 w-4 shrink-0 fill-amber-400 text-amber-400" />
                      <span><b className="block">{title}</b><span className="text-slate-700">{blurb}</span></span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        <section className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2">
              <BookHeart className="h-7 w-7 shrink-0 text-emerald-600" /> How your child learns the words by heart
            </h2>
            <p className="max-w-3xl text-lg leading-relaxed">
              There are {SALAH_LINES.length} lines to learn, from wudu to the final salam. Your child learns one line, then plays with it until they can say it without looking.
              The course brings each line back after a few days, so it is not forgotten. For children who want more, there are {DUAS.length} other du‘as of the salah to hear and say.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Object.values(ACTIVITIES).map(({ title, text, icon: Icon, colour }) => (
              <li key={title} className="rounded-3xl bg-white p-5 shadow-md">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl text-white ${colour}`}><Icon aria-hidden className="h-6 w-6" /></span>
                <p className="mt-3 text-lg font-extrabold">{title}</p>
                <p className="text-slate-700">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2">
            <Sparkles className="h-7 w-7 text-emerald-600" /> How it works
          </h2>
          <ol className="grid sm:grid-cols-2 gap-4">
            {steps.map(({ icon: Icon, title, text, action }, i) => (
              <li key={title} className="rounded-3xl bg-white shadow-md p-5 flex gap-4">
                <span className="relative h-12 w-12 shrink-0 rounded-2xl bg-emerald-100 text-emerald-700 grid place-items-center">
                  <Icon className="h-6 w-6" />
                  <span className="absolute -top-2 -left-2 h-6 w-6 rounded-full bg-amber-500 text-slate-950 text-xs font-extrabold grid place-items-center">{i + 1}</span>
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
                'There is no public scoreboard. Only your child, your family and the teachers see the points, stars and badges.',
                'Your family link shows only your own child. Please keep it in your family.',
                'There is no chat or messaging with other people in the course.',
                'The film of the two rak‘ahs stays on your phone. The website does not keep it, and you choose who gets it.',
                'Every line your child learns shows where it comes from.',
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
                'Listen to one text a day. Open “Say it to someone” in the course, and follow the words while your child says them.',
                'Ask your child to teach you what they learned today.',
                'Pray one salah together, slowly.',
                'Play the words of the salah at home or in the car, from the page “Listen and learn”.',
                'Print the memorising chart from “Learn it by heart”, and sign it when your child knows a text. The code on it opens the recordings.',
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
            { icon: GraduationCap, label: 'Teacher', value: `${WORKSHOP.teacher} (${WORKSHOP.teacherNote})` },
            { icon: MapPin, label: 'Where', value: WORKSHOP.location },
            ...(workshopEvent?.certificateNote ? [{ icon: Award, label: 'Certificate', value: workshopEvent.certificateNote }] : []),
            ...(workshopEvent?.awardsNote ? [{ icon: Trophy, label: 'Prizes', value: workshopEvent.awardsNote }] : []),
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex gap-3">
              <span className="h-10 w-10 shrink-0 rounded-2xl bg-amber-100 text-amber-700 grid place-items-center"><Icon className="h-5 w-5" /></span>
              <div><p className="text-muted-foreground text-sm">{label}</p><p className="font-semibold">{value}</p></div>
            </div>
          ))}
        </section>

        <section className="text-center space-y-3">
          <p className="text-muted-foreground">Share this page with other parents:</p>
          <div className="inline-flex items-center gap-2 rounded-full bg-white shadow px-4 py-2 font-mono text-sm">
            {PAGE_URL}
            <button type="button" onClick={share} className="text-emerald-700 hover:text-emerald-900" aria-label="Copy or share the link">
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
