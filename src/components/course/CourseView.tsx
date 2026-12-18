import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, BookOpen, CalendarDays, CheckCircle2, Circle, Clock, GraduationCap,
  Lightbulb, LogOut, MapPin, ScrollText, Sparkles, XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  ALL_LESSON_IDS, COURSE, WORKSHOP,
  type CourseModule, type Lesson, type Quote, type QuizQuestion,
} from '@/content/course-january-2027';

interface Props {
  // Used only to keep each student's ticks apart on a shared device.
  progressKey: string;
  greetingName: string;
  isAdmin: boolean;
  onSignOut: () => void;
  onBackToPortal: () => void;
}

const storageKey = (key: string) => `orc-course-2027-done:${key}`;

function useDoneLessons(key: string) {
  const [done, setDone] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(storageKey(key)) ?? '[]') as string[]);
    } catch {
      return new Set();
    }
  });
  const toggle = (id: string) => {
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem(storageKey(key), JSON.stringify([...next]));
      return next;
    });
  };
  return { done, toggle };
}

const QuoteCard = ({ quote }: { quote: Quote }) => (
  <figure className="rounded-2xl border border-primary/15 bg-primary/5 p-5 md:p-6 space-y-3">
    {quote.arabic && (
      <p dir="rtl" lang="ar" className="font-arabic text-2xl md:text-3xl leading-[2.2] text-foreground text-right">
        {quote.arabic}
      </p>
    )}
    <blockquote className="text-foreground/90 leading-relaxed">“{quote.english}”</blockquote>
    <figcaption className="text-xs font-semibold text-primary flex items-center gap-1.5">
      <ScrollText className="h-3.5 w-3.5 shrink-0" />
      {quote.source}
    </figcaption>
  </figure>
);

const QuizItem = ({ q, index }: { q: QuizQuestion; index: number }) => {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  return (
    <div className="space-y-3">
      <p className="font-semibold">{index + 1}. {q.question}</p>
      <div className="grid gap-2">
        {q.options.map((option, i) => {
          const isRight = i === q.answer;
          const isPicked = i === picked;
          const tone = !answered
            ? 'border-border hover:border-primary hover:bg-primary/5'
            : isRight
              ? 'border-green-600 bg-green-50 text-green-900'
              : isPicked
                ? 'border-red-500 bg-red-50 text-red-900'
                : 'border-border opacity-60';
          return (
            <button
              key={option}
              type="button"
              disabled={answered}
              onClick={() => setPicked(i)}
              className={`flex items-center gap-3 text-left rounded-xl border px-4 py-3 text-sm transition-colors ${tone}`}
            >
              {answered && isRight ? <CheckCircle2 className="h-4 w-4 text-green-700 shrink-0" />
                : answered && isPicked ? <XCircle className="h-4 w-4 text-red-600 shrink-0" />
                : <Circle className="h-4 w-4 text-muted-foreground shrink-0" />}
              {option}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="flex items-center gap-3 text-sm">
          <span className={picked === q.answer ? 'text-green-700 font-semibold' : 'text-red-700 font-semibold'}>
            {picked === q.answer ? 'Correct, masha’Allah!' : 'Not quite. The right answer is in green.'}
          </span>
          <button type="button" className="underline text-muted-foreground" onClick={() => setPicked(null)}>Try again</button>
        </div>
      )}
    </div>
  );
};

const WorkshopInfo = () => (
  <Card className="border-0 shadow-md bg-sand-beige/30">
    <CardContent className="p-5 md:p-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
      <div className="flex gap-3"><CalendarDays className="h-5 w-5 text-primary shrink-0" /><div><p className="text-muted-foreground">Dates</p><p className="font-semibold">{WORKSHOP.dates}</p></div></div>
      <div className="flex gap-3"><Clock className="h-5 w-5 text-primary shrink-0" /><div><p className="text-muted-foreground">When</p><p className="font-semibold">{WORKSHOP.schedule}</p></div></div>
      <div className="flex gap-3"><GraduationCap className="h-5 w-5 text-primary shrink-0" /><div><p className="text-muted-foreground">Teacher</p><p className="font-semibold">{WORKSHOP.teacher}</p><p className="text-xs text-muted-foreground">{WORKSHOP.teacherNote}</p></div></div>
      <div className="flex gap-3"><MapPin className="h-5 w-5 text-primary shrink-0" /><div><p className="text-muted-foreground">Where</p><p className="font-semibold">{WORKSHOP.location}</p></div></div>
    </CardContent>
  </Card>
);

const ModuleCard = ({ module, done, onOpen }: { module: CourseModule; done: Set<string>; onOpen: (lessonId: string) => void }) => {
  const finished = module.lessons.filter((l) => done.has(l.id)).length;
  const next = module.lessons.find((l) => !done.has(l.id)) ?? module.lessons[0];
  return (
    <Card className="border-0 shadow-xl overflow-hidden">
      <div className="bg-gradient-to-r from-primary to-deep-forest text-primary-foreground p-6 md:p-7">
        <p dir="rtl" lang="ar" className="font-arabic text-3xl md:text-4xl leading-relaxed text-right">{module.arabicTitle}</p>
        <h3 className="text-2xl font-bold mt-1">{module.title}</h3>
        <p className="opacity-90">{module.subtitle}</p>
      </div>
      <CardContent className="p-6 md:p-7 space-y-5">
        <p className="text-muted-foreground leading-relaxed">{module.intro}</p>
        <QuoteCard quote={module.keyQuote} />
        <div className="space-y-2">
          <div className="flex justify-between text-sm"><span className="font-semibold">Your progress</span><span className="text-muted-foreground">{finished} of {module.lessons.length} lessons</span></div>
          <Progress value={(finished / module.lessons.length) * 100} />
        </div>
        <ol className="divide-y divide-border rounded-xl border border-border">
          {module.lessons.map((lesson, i) => (
            <li key={lesson.id}>
              <button type="button" onClick={() => onOpen(lesson.id)} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors">
                {done.has(lesson.id) ? <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" /> : <span className="h-5 w-5 rounded-full border-2 border-muted-foreground/40 text-[10px] font-bold flex items-center justify-center shrink-0 text-muted-foreground">{i + 1}</span>}
                <span className="flex-1">
                  <span className="font-medium">{lesson.title}</span>
                  <span className="block text-xs text-muted-foreground">{lesson.summary}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
              </button>
            </li>
          ))}
        </ol>
        <Button className="w-full" size="lg" onClick={() => onOpen(next.id)}>
          {finished === 0 ? 'Start this topic' : finished === module.lessons.length ? 'Review this topic' : 'Carry on'}
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </CardContent>
    </Card>
  );
};

const LessonView = ({
  module, lesson, isDone, onToggleDone, onOpen, onHome,
}: {
  module: CourseModule; lesson: Lesson; isDone: boolean;
  onToggleDone: () => void; onOpen: (id: string) => void; onHome: () => void;
}) => {
  const order = ALL_LESSON_IDS.indexOf(lesson.id);
  const prevId = order > 0 ? ALL_LESSON_IDS[order - 1] : null;
  const nextId = order < ALL_LESSON_IDS.length - 1 ? ALL_LESSON_IDS[order + 1] : null;
  const indexInModule = module.lessons.indexOf(lesson);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [lesson.id]);

  return (
    <article className="max-w-3xl mx-auto space-y-8">
      <button type="button" onClick={onHome} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to the course
      </button>

      <header className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{module.title}</Badge>
          <Badge variant="outline">Lesson {indexInModule + 1} of {module.lessons.length}</Badge>
          {isDone && <Badge className="bg-green-600 hover:bg-green-600">Done</Badge>}
        </div>
        {lesson.arabicTitle && <p dir="rtl" lang="ar" className="font-arabic text-3xl text-primary text-right">{lesson.arabicTitle}</p>}
        <h2 className="text-3xl md:text-4xl font-bold">{lesson.title}</h2>
        <p className="text-lg text-muted-foreground">{lesson.summary}</p>
      </header>

      <section className="space-y-3">
        <h3 className="text-xl font-bold flex items-center gap-2"><BookOpen className="h-5 w-5 text-primary" />What we learn</h3>
        <ul className="space-y-3">
          {lesson.points.map((p) => (
            <li key={p} className="flex gap-3 leading-relaxed"><Sparkles className="h-4 w-4 text-primary mt-1.5 shrink-0" /><span>{p}</span></li>
          ))}
        </ul>
      </section>

      {lesson.steps && (
        <section className="space-y-3">
          <h3 className="text-xl font-bold">Step by step</h3>
          <ol className="grid sm:grid-cols-2 gap-3">
            {lesson.steps.map((s, i) => (
              <li key={s.title} className="flex gap-3 rounded-xl border border-border bg-card p-4">
                <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                <span><span className="font-semibold block">{s.title}</span><span className="text-sm text-muted-foreground">{s.text}</span></span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="space-y-3">
        <h3 className="text-xl font-bold flex items-center gap-2"><ScrollText className="h-5 w-5 text-primary" />From the Qur’an and Sunnah</h3>
        <div className="space-y-4">{lesson.quotes.map((q) => <QuoteCard key={q.source + q.english} quote={q} />)}</div>
      </section>

      <div className="rounded-2xl bg-accent/15 border border-accent/30 p-5 flex gap-3">
        <Lightbulb className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <div><p className="font-bold">Remember</p><p>{lesson.remember}</p></div>
      </div>

      <section className="space-y-5">
        <h3 className="text-xl font-bold">Check yourself</h3>
        {lesson.quiz.map((q, i) => <QuizItem key={`${lesson.id}-${i}`} q={q} index={i} />)}
      </section>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between border-t border-border pt-6">
        <Button variant={isDone ? 'outline' : 'default'} size="lg" onClick={onToggleDone}>
          <CheckCircle2 className="h-4 w-4 mr-2" />{isDone ? 'Marked as done' : 'Mark this lesson as done'}
        </Button>
        <div className="flex gap-2">
          {prevId && <Button variant="ghost" onClick={() => onOpen(prevId)}><ArrowLeft className="h-4 w-4 mr-2" />Previous</Button>}
          {nextId ? <Button variant="secondary" onClick={() => onOpen(nextId)}>Next<ArrowRight className="h-4 w-4 ml-2" /></Button>
            : <Button variant="secondary" onClick={onHome}>Finish<ArrowRight className="h-4 w-4 ml-2" /></Button>}
        </div>
      </div>
    </article>
  );
};

const CourseView = ({ progressKey, greetingName, isAdmin, onSignOut, onBackToPortal }: Props) => {
  const [params, setParams] = useSearchParams();
  const { done, toggle } = useDoneLessons(progressKey);
  const lessonId = params.get('lesson');

  const found = useMemo(() => {
    for (const module of COURSE) {
      const lesson = module.lessons.find((l) => l.id === lessonId);
      if (lesson) return { module, lesson };
    }
    return null;
  }, [lessonId]);

  const open = (id: string) => setParams({ lesson: id });
  const home = () => setParams({});
  const total = ALL_LESSON_IDS.length;
  const finished = ALL_LESSON_IDS.filter((id) => done.has(id)).length;

  if (found) {
    return (
      <LessonView
        module={found.module}
        lesson={found.lesson}
        isDone={done.has(found.lesson.id)}
        onToggleDone={() => toggle(found.lesson.id)}
        onOpen={open}
        onHome={home}
      />
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <p className="text-primary font-semibold">Assalamu alaikum{greetingName ? `, ${greetingName}` : ''}</p>
          <h2 className="text-3xl md:text-4xl font-bold">{WORKSHOP.title}</h2>
          <p className="text-muted-foreground">{WORKSHOP.titleOromo}</p>
          {isAdmin && <Badge variant="outline" className="mt-2">Admin preview: this is what students see</Badge>}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onBackToPortal}>My portal</Button>
          <Button variant="ghost" onClick={onSignOut}><LogOut className="h-4 w-4 mr-2" />Sign out</Button>
        </div>
      </div>

      <WorkshopInfo />

      <Card className="border-0 shadow-md">
        <CardContent className="p-5 md:p-6 space-y-2">
          <div className="flex justify-between text-sm"><span className="font-semibold">Whole course</span><span className="text-muted-foreground">{finished} of {total} lessons done</span></div>
          <Progress value={(finished / total) * 100} />
          <p className="text-xs text-muted-foreground">Your ticks are saved on this device. Your teacher’s explanation in class always comes first.</p>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-8 items-start">
        {COURSE.map((m) => <ModuleCard key={m.id} module={m} done={done} onOpen={open} />)}
      </div>
    </div>
  );
};

export default CourseView;
