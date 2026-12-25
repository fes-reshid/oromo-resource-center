import { useEffect, useMemo } from 'react';
import { COURSE_OPEN_FOR_STUDENTS } from '@/lib/students/config';
import { ArrowRight, BookOpen, CalendarDays, MapPin, Sparkles } from 'lucide-react';
import { WORKSHOP } from '@/content/course-january-2027';
import QuestNight from './QuestNight';
import './quest.css';

// First day of the January workshop (local time). Matches WORKSHOP.dates.
const COURSE_START = new Date(2026, 11, 25);
const COLOURS = ['#f2c46d', '#0f9d76', '#3b82f6', '#ef5b5b', '#7c5cff', '#e85d9a', '#f08a24'];

interface Props {
  firstName: string;
  onContinue: () => void;
  onOpenCourse: () => void;
}

const daysUntil = (d: Date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - today.getTime()) / 86_400_000);
};

/** Shown to a student right after they sign in: login worked, congratulations, the course begins soon. */
const WelcomeAfterLogin = ({ firstName, onContinue, onOpenCourse }: Props) => {
  useEffect(() => window.scrollTo(0, 0), []);
  const left = daysUntil(COURSE_START);
  const started = left <= 0;
  const confetti = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        left: (i * 37) % 100,
        delay: (i % 10) * 0.18,
        duration: 2.6 + (i % 5) * 0.5,
        colour: COLOURS[i % COLOURS.length],
      })),
    [],
  );

  return (
    <QuestNight className="py-14 md:py-20 min-h-[38rem]">
      {confetti.map((c, i) => (
        <span
          key={i}
          className="quest-confetti"
          style={{ left: `${c.left}%`, background: c.colour, animationDelay: `${c.delay}s`, animationDuration: `${c.duration}s` }}
          aria-hidden
        />
      ))}

      <div className="container mx-auto px-4 max-w-3xl text-center" role="status">
        <p className="quest-bis text-3xl md:text-4xl mb-6 quest-rise">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>

        <div className="quest-tick mx-auto mb-6" aria-hidden>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12l5 5 9-10" />
          </svg>
        </div>

        <p className="quest-tag mb-3 quest-rise" style={{ animationDelay: '.3s' }}>Login successful</p>
        <h1 className="text-4xl md:text-6xl font-bold leading-tight quest-rise" style={{ animationDelay: '.45s' }}>
          Congratulations, {firstName}!
        </h1>
        <p className="text-lg md:text-2xl text-[#cfdcf5] mt-4 quest-rise" style={{ animationDelay: '.6s' }}>
          You have signed in to the January Workshop Quest. MashaAllah, you are all set.
        </p>

        <div className="quest-card text-left p-6 md:p-8 mt-10 quest-rise" style={{ animationDelay: '.8s' }}>
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 quest-floaty" style={{ background: '#fff3d6', color: '#8a5a00' }}>
              <Sparkles className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">
                {started ? 'The course has begun' : 'The course will begin soon'}
              </h2>
              <p className="text-[var(--q-soft)] text-lg mt-1">
                {started
                  ? 'Your lessons, quizzes and games are open now.'
                  : left === 1
                    ? 'Only 1 day to go, in sha Allah. Your lessons, quizzes and games will open here.'
                    : `${left} days to go, in sha Allah. Your lessons, quizzes and games will open here.`}
              </p>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 mt-6 text-[var(--q-ink)]">
            <div className="flex items-center gap-3 rounded-2xl bg-[#f2f6fd] p-4">
              <CalendarDays className="h-5 w-5 text-[var(--q-green)] shrink-0" />
              <span className="font-semibold">{WORKSHOP.dates}</span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-[#f2f6fd] p-4">
              <MapPin className="h-5 w-5 text-[var(--q-green)] shrink-0" />
              <span className="font-semibold">Oromo Resource Centre, Mount Cottrell</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-5 justify-center mt-10 quest-rise" style={{ animationDelay: '1s' }}>
          <button type="button" className="quest-btn gold" onClick={onContinue}>
            Go to my student page <ArrowRight className="h-5 w-5" />
          </button>
          <button
            type="button"
            className="quest-btn ghost"
            onClick={COURSE_OPEN_FOR_STUDENTS ? onOpenCourse : undefined}
            disabled={!COURSE_OPEN_FOR_STUDENTS}
            style={COURSE_OPEN_FOR_STUDENTS ? undefined : { opacity: 0.75, cursor: 'not-allowed' }}
          >
            <BookOpen className="h-5 w-5" /> {COURSE_OPEN_FOR_STUDENTS ? 'Go to course' : 'Go to course: coming soon'}
          </button>
        </div>
      </div>
    </QuestNight>
  );
};

export default WelcomeAfterLogin;
