import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, BookHeart, BookOpen, Check, Clock, HeartHandshake, KeyRound, RefreshCw, ShieldCheck, Star, WifiOff, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import { HeroScene, PrayerSky, SKY, StarMedal } from '@/components/course/CourseArt';
import { ExamMasjid } from '@/components/course/ExamArt';
import { Horizon, SCENES } from '@/components/course/TopicScenery';
import { attendanceTone, formatDate, scoreLabel } from '@/components/students/progressUi';
import { EXAM_PARTS, RAKAH_TOPIC, RAKAH_TOTAL, WRITTEN_MARKS } from '@/content/salah-exam';
import { PRAYERS } from '@/content/salah-walk';
import { sumOf } from '@/lib/course/record';
import type { CourseSummary } from '@/lib/course/summary';
import { examMarkFrom, waitsForMark, type ProgressEntry } from '@/lib/students/api';
import { LoginError } from '@/lib/students/auth';
import { familyHash, forgetFamily, keepFamily, keptFamilies, openFamilyLink, readFamilyAddress, type FamilyView } from '@/lib/students/family';
import { FirestoreError } from '@/lib/students/firestore';

// A page for parents: how their own child is doing. The link opens it, without a password. See lib/students/family.ts.

const PANEL = 'rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] shadow-xl';
const QUIET = 'rounded-full border-2 border-amber-300 bg-white';
const READ_AGAIN = 300_000; // for a page that stayed open on the phone

type Problem = 'empty' | 'old' | 'closed' | 'offline';

const PROBLEMS: Record<Problem, { icon: LucideIcon; title: string; text: string }> = {
  empty: { icon: HeartHandshake, title: 'Open the link from your message', text: 'Every family gets a link of its own from the teacher or from their child. Tap it in the message, and this page shows how your child is doing.' },
  old: { icon: KeyRound, title: 'This link does not work any more', text: 'There may be a newer one. Please ask the teacher for it.' },
  closed: { icon: KeyRound, title: 'This page cannot open yet', text: 'Please try again later, or speak to the teacher.' },
  offline: { icon: WifiOff, title: 'The page did not load', text: 'Check your internet, and try again.' },
};

const problemFrom = (err: unknown): Problem => {
  if (err instanceof LoginError) return err.code === 'TOO_MANY_ATTEMPTS_TRY_LATER' ? 'closed' : 'old';
  return err instanceof FirestoreError && err.status === 403 ? 'closed' : 'offline';
};

const daysSince = (iso: string) => {
  const day = (d: Date) => Math.floor((d.getTime() / 60_000 - d.getTimezoneOffset()) / 1440);
  return day(new Date()) - day(new Date(iso.replace(/\.\d+/, '')));
};
const sinceText = (days: number) => (days < 1 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`);

const salahIsLearnt = ({ practice }: FamilyView) => !practice?.courses.find((c) => c.id === 'salah')?.next;
/** The texts the child knows by heart. Some are in more than one course. */
const knownTexts = ({ practice }: FamilyView) => [...new Set(practice?.courses.flatMap((c) => c.texts))];

const Title = ({ children, text }: { children: ReactNode; text?: string }) => (
  <header>
    <h2 className="font-marcellus text-3xl leading-tight text-emerald-950">{children}</h2>
    {text && <p className="text-lg text-slate-700">{text}</p>}
  </header>
);

const PICTURES: Record<CourseSummary['id'], ReactNode> = {
  salah: <span aria-hidden className="grid h-full grid-cols-5">{PRAYERS.map((p) => <span key={p.id} className={`relative overflow-hidden bg-gradient-to-b ${SKY[p.id].sky}`}><PrayerSky prayer={p.id} /></span>)}</span>,
  wudu: <span aria-hidden className={`relative block h-full bg-gradient-to-b ${SCENES.fountain.sky}`}><Horizon scene="fountain" /></span>,
  islam: <span aria-hidden className={`relative block h-full bg-gradient-to-b ${SCENES.tree.sky}`}><Horizon scene="tree" /></span>,
};

const CourseCard = ({ course: c }: { course: CourseSummary }) => (
  <li className={`flex flex-col overflow-hidden ${PANEL}`}>
    <span className="block h-32 shrink-0 overflow-hidden">{PICTURES[c.id]}</span>
    <div className="flex flex-1 flex-col gap-3 p-4">
      <h3 className="font-marcellus text-2xl leading-tight text-emerald-950">{c.title}</h3>
      <div>
        <span aria-hidden className="block h-3.5 overflow-hidden rounded-full bg-emerald-100"><span className="block h-full rounded-full bg-gradient-to-r from-emerald-600 to-amber-400" style={{ width: `${(c.lessons / c.allLessons) * 100}%` }} /></span>
        <p className="mt-1.5 flex justify-between gap-3 font-bold text-slate-900"><span>{c.lessons} of {c.allLessons} lessons</span><span className="inline-flex items-center gap-1"><Star aria-hidden className="h-4 w-4 fill-amber-400 text-amber-600" />{c.stars}<span className="sr-only"> stars</span></span></p>
      </div>
      {c.duas && c.duas.said > 0 && <p className="text-slate-700"><b className="text-slate-900">{c.duas.said} of {c.duas.all}</b> du‘as of the salah said aloud</p>}
      <p className="mt-auto text-slate-700">{c.next ? <>Next: <b className="text-slate-900">{c.next}</b></> : <b className="text-emerald-800">Every lesson is finished, masha’Allah!</b>}</p>
    </div>
  </li>
);

const ExamLine = ({ done, title, children }: { done: boolean; title: string; children: ReactNode }) => {
  const Icon = done ? Check : Clock;
  return <li className="flex gap-3"><Icon aria-hidden className={`mt-1 h-5 w-5 shrink-0 ${done ? 'text-emerald-700' : 'text-amber-700'}`} strokeWidth={done ? 3.4 : 2.4} /><span>{title}: <b>{children}</b></span></li>;
};

/** The final examination: before the child has begun there is only a line about it. */
const Exam = ({ name, view }: { name: string; view: FamilyView }) => {
  const exam = view.practice?.exam;
  const mark = examMarkFrom(view.lessons);
  const know = exam?.tries ? sumOf(exam.marks) : null;
  const waits = waitsForMark(exam, mark);
  return (
    <section aria-label="The final examination" className={`overflow-hidden ${PANEL} sm:flex`}>
      <div className="relative h-44 shrink-0 overflow-hidden bg-emerald-950 sm:h-auto sm:w-2/5"><ExamMasjid lit={know === null ? 0 : EXAM_PARTS.length} open={Boolean(mark || exam?.prayed)} /></div>
      <div className="flex-1 space-y-3 p-5 md:p-6">
        <h2 className="font-marcellus text-3xl leading-tight text-emerald-950">The final examination</h2>
        {know === null && !mark ? <p className="text-lg text-slate-700">{salahIsLearnt(view) ? 'It is open now.' : `It opens when ${name} has finished every lesson of the Salah Course.`} First come the questions. Then {name} prays two rak‘ahs for the teacher.</p> : (
          <>
            {know !== null && mark && !waits && <p className="text-xl font-extrabold text-emerald-900">{know + mark.marks} of {WRITTEN_MARKS + RAKAH_TOTAL} marks</p>}
            <ul className="space-y-2 text-lg text-slate-900">
              <ExamLine done={know !== null} title="The questions">{know === null ? 'not yet' : `${know} of ${WRITTEN_MARKS}`}</ExamLine>
              <ExamLine done={Boolean(mark) && !waits} title="The two rak‘ahs">{waits ? (exam?.way === 'class' ? 'they will be in class' : 'the teacher is looking at the film') : mark ? `${mark.marks} of ${RAKAH_TOTAL}` : 'not yet'}</ExamLine>
            </ul>
            {mark?.comment && <p className="whitespace-pre-line border-l-4 border-amber-400 pl-4 text-lg text-slate-800">“{mark.comment}”{mark.teacher && <span className="block font-bold">{mark.teacher}</span>}</p>}
          </>
        )}
      </div>
    </section>
  );
};

/** Three small things a parent can do today. They follow what the child is doing now. */
const togetherFrom = (view: FamilyView): string[] => {
  const { name, practice } = view;
  if (!practice?.started) {
    return [
      `Open oromorc.org/students with ${name}. The username and the password are in the message from the centre.`,
      'Begin with the first lesson of the Salah Course. It is short.',
      'Come back every day. Ten minutes are enough.',
    ];
  }
  const { courses, exam, lastOn } = practice;
  const away = lastOn ? daysSince(lastOn) : 0;
  const next = courses.find((c) => c.next)?.next;
  const texts = knownTexts(view);
  return [
    ...(away > 2 ? [`${name} last practised ${sinceText(away)}. Sit together for ten minutes today.`] : []),
    ...(exam.tries && !exam.prayed ? [`Help ${name} to film two rak‘ahs for the teacher. The final examination in the course shows how.`] : []),
    ...(!exam.tries && salahIsLearnt(view) ? [`The final examination is open. Find a quiet time for ${name} to take it.`] : []),
    next ? `Ask ${name} to do the next lesson: “${next}”.` : `Every lesson is finished. Let ${name} teach you one of them.`,
    texts.length ? `Listen while ${name} says “${texts[texts.length - 1]}” from the heart.` : `Choose one line in “Learn it by heart”, and say it together with ${name}.`,
    `Pray one salah next to ${name}, slowly.`,
  ].slice(0, 3);
};

const LessonNote = ({ entry: e }: { entry: ProgressEntry }) => (
  <li className="space-y-1 py-4 first:pt-0 last:pb-0">
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="text-slate-700">{formatDate(e.date)}</span>
      <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold capitalize ${attendanceTone[e.attendance] ?? ''}`}>{e.attendance}</span>
      {e.attendance !== 'absent' && <span className="font-bold text-emerald-900">{scoreLabel(e.score)} ({e.score}%)</span>}
    </p>
    <p className="text-lg font-bold text-slate-900">{e.subject}{e.topic && `: ${e.topic}`}</p>
    {e.comment && <p className="whitespace-pre-line text-slate-800">“{e.comment}”{e.teacher && <b> {e.teacher}</b>}</p>}
  </li>
);

const FromTheTeacher = ({ lessons }: { lessons: ProgressEntry[] }) => {
  const [all, setAll] = useState(false);
  const came = lessons.filter((e) => e.attendance !== 'absent').length;
  return (
    <section aria-label="From the teacher" className="space-y-4">
      <Title text={lessons.length ? `Came to ${came} of ${lessons.length} ${lessons.length === 1 ? 'class' : 'classes'}.` : undefined}>From the teacher</Title>
      <div className={`p-5 md:p-6 ${PANEL}`}>
        {lessons.length ? <ul className="divide-y divide-amber-200">{(all ? lessons : lessons.slice(0, 4)).map((e) => <LessonNote key={e.createdAt + e.subject} entry={e} />)}</ul> : <p className="text-lg text-slate-700">The teacher has not written about a class yet.</p>}
        {!all && lessons.length > 4 && <Button variant="outline" className="mt-4 rounded-full" onClick={() => setAll(true)}>Show all {lessons.length} classes</Button>}
      </div>
    </section>
  );
};

const Learning = ({ view, busy, onAgain }: { view: FamilyView; busy: boolean; onAgain: () => void }) => {
  const { name, practice } = view;
  const started = practice?.started ? practice : null;
  const texts = started ? knownTexts(view) : [];
  const facts = [
    { icon: Star, value: started?.stars ?? 0, label: 'stars' },
    { icon: BookOpen, value: started?.courses.reduce((n, c) => n + c.lessons, 0) ?? 0, label: 'lessons' },
    { icon: BookHeart, value: started?.lines ?? 0, label: 'lines by heart' },
  ];
  return (
    <>
      <header className="overflow-hidden rounded-[2rem] border-[3px] border-amber-300 bg-emerald-950 text-white shadow-2xl">
        <div className="relative overflow-hidden">
          <HeroScene />
          <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/70 to-transparent to-80% sm:bg-gradient-to-r sm:from-emerald-950/90 sm:via-emerald-950/50 sm:to-70%" />
          <div className="relative flex min-h-[16rem] flex-col justify-end p-5 sm:min-h-[13rem] md:min-h-[15rem] md:p-8">
            <div className="sm:max-w-[60%]">
              <p className="font-semibold text-amber-200 md:text-lg">Assalamu alaikum! This is</p>
              <h1 className="break-words font-marcellus text-[2rem] leading-[1.12] sm:text-5xl">{name}’s learning</h1>
              <p className="mt-1 font-bold">{started ? `Last practised ${started.lastOn ? sinceText(daysSince(started.lastOn)) : ''}` : 'Has not started a course yet'}</p>
            </div>
          </div>
        </div>
        <ul className="orc-pattern grid grid-cols-3 divide-x divide-amber-300/30 border-t-[3px] border-amber-300 py-3 text-center">
          {facts.map(({ icon: Icon, value, label }) => (
            <li key={label} className="flex flex-col items-center px-1">
              <Icon aria-hidden className="h-5 w-5 text-amber-300" />
              <span className="font-marcellus text-3xl leading-tight md:text-4xl">{value}</span>
              <span className="text-sm font-semibold text-emerald-50 md:text-base">{label}</span>
            </li>
          ))}
        </ul>
      </header>

      <section aria-label="Do this together" className="space-y-4">
        <Title>Do this together</Title>
        <ol className="grid gap-3 md:grid-cols-3">
          {togetherFrom(view).map((t, i) => (
            <li key={t} className="flex items-center gap-4 rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-sm">
              <StarMedal size="h-14 w-14"><b className="text-xl">{i + 1}</b></StarMedal>
              <span className="flex-1 text-lg font-semibold leading-snug text-slate-900">{t}</span>
            </li>
          ))}
        </ol>
        <Button asChild size="lg" className="h-12 rounded-full bg-emerald-700 text-base hover:bg-emerald-800"><Link to="/students">Open the courses with {name}<ArrowRight className="ml-2 h-5 w-5" /></Link></Button>
      </section>

      {started && (
        <section aria-label="In the courses" className="space-y-4">
          <Title>In the courses</Title>
          <ul className="grid gap-4 md:grid-cols-3">{started.courses.map((c) => <CourseCard key={c.id} course={c} />)}</ul>
        </section>
      )}

      {texts.length > 0 && (
        <section aria-label="Knows by heart" className={`space-y-4 p-5 md:p-6 ${PANEL}`}>
          <Title text={`Ask ${name} to say one of these to you.`}>Knows by heart</Title>
          <ul className="flex flex-wrap gap-2.5">
            {texts.map((t) => <li key={t} className="inline-flex items-center gap-2 rounded-full border-2 border-amber-400 bg-amber-50 py-1.5 pl-1.5 pr-4 font-bold text-slate-900"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-amber-400 text-amber-950"><Check aria-hidden className="h-4 w-4" strokeWidth={4} /></span>{t}</li>)}
          </ul>
        </section>
      )}

      {started && <Exam name={name} view={view} />}

      <FromTheTeacher lessons={view.lessons.filter((e) => e.topic !== RAKAH_TOPIC)} />

      <footer className="space-y-4 text-center">
        <div className="flex flex-wrap justify-center gap-2.5">
          <Button size="lg" variant="outline" className={QUIET} onClick={onAgain} disabled={busy}><RefreshCw className={`mr-2 h-5 w-5 ${busy ? 'animate-spin' : ''}`} />Look again</Button>
          <Button asChild size="lg" variant="outline" className={QUIET}><Link to="/parents">About the courses</Link></Button>
          <Button asChild size="lg" variant="outline" className={QUIET}><Link to="/listen">Listen to the words of salah</Link></Button>
        </div>
        <p className="mx-auto flex max-w-2xl items-start justify-center gap-2 text-slate-700"><ShieldCheck aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />This page is only about {name}. Whoever has your link can open it, so please keep it in your family.</p>
      </footer>
    </>
  );
};

const Family = () => {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const [view, setView] = useState<FamilyView | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [busy, setBusy] = useState(false);
  const readAt = useRef(0);
  const turn = useRef(0);
  const kept = keptFamilies();

  const open = useCallback(async (again = false) => {
    const link = readFamilyAddress(hash);
    const mine = ++turn.current;
    if (!link) return setProblem(hash ? 'old' : 'empty');
    if (!again) setView(null);
    setProblem(null);
    setBusy(true);
    try {
      const next = await openFamilyLink(link);
      if (mine !== turn.current) return;
      keepFamily({ ...link, name: next.name });
      readAt.current = Date.now();
      setView(next);
    } catch (err) {
      if (mine !== turn.current) return;
      const what = problemFrom(err);
      if (what === 'old') forgetFamily(link);
      if (!again || what !== 'offline') { setView(null); setProblem(what); }
    } finally {
      if (mine === turn.current) setBusy(false);
    }
  }, [hash]);

  useEffect(() => {
    // Without a link in the address, the child that was opened here last.
    const last = hash ? undefined : keptFamilies()[0];
    if (last) navigate({ hash: familyHash(last) }, { replace: true });
    else open();
  }, [hash, navigate, open]);

  useEffect(() => {
    const onShow = () => { if (document.visibilityState === 'visible' && readAt.current && Date.now() - readAt.current > READ_AGAIN) open(true); };
    document.addEventListener('visibilitychange', onShow);
    return () => document.removeEventListener('visibilitychange', onShow);
  }, [open]);

  useEffect(() => { document.title = `${view ? `${view.name}’s learning` : 'For your family'} | Oromo Resource Centre Inc`; }, [view]);

  const now = readFamilyAddress(hash)?.username;
  const { icon: Icon, title, text } = PROBLEMS[problem ?? 'empty'];
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main-content" className="container mx-auto max-w-5xl space-y-8 px-4 py-4 md:space-y-10 md:py-6">
        {kept.length > 1 && (
          <nav aria-label="Your children" className="flex flex-wrap gap-2">
            {[...kept].sort((a, b) => a.name.localeCompare(b.name)).map((f) => (
              <Link key={f.username} to={{ hash: familyHash(f) }} replace aria-current={f.username === now ? 'page' : undefined} className={`rounded-full border-2 px-5 py-2 text-lg font-bold ${f.username === now ? 'border-emerald-800 bg-emerald-800 text-white' : 'border-amber-300 bg-white text-emerald-900'}`}>{f.name}</Link>
            ))}
          </nav>
        )}

        {view ? <Learning view={view} busy={busy} onAgain={() => open(true)} /> : problem ? (
          <section className={`mx-auto max-w-xl space-y-4 p-7 text-center ${PANEL}`}>
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-800 text-amber-200"><Icon aria-hidden className="h-8 w-8" /></span>
            <h1 className="font-marcellus text-3xl leading-tight text-emerald-950">{title}</h1>
            <p className="text-lg text-slate-700">{text}</p>
            <div className="flex flex-wrap justify-center gap-2.5">
              {(problem === 'offline' || problem === 'closed') && <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={() => open()}>Try again</Button>}
              <Button asChild size="lg" variant="outline" className={QUIET}><Link to="/parents">About the courses<ArrowRight className="ml-2 h-5 w-5" /></Link></Button>
            </div>
          </section>
        ) : (
          <div role="status" className="grid min-h-[17rem] place-items-center rounded-[2rem] border-[3px] border-amber-300 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 text-center text-white shadow-2xl">
            <p className="font-marcellus text-3xl motion-safe:animate-pulse">Opening your page…</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Family;
