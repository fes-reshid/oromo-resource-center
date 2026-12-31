import { ArrowRight, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Topic } from '@/content/course-topics';
import { ClosedDoor, StarMedal } from './CourseArt';
import { BackButton, CoursePanel } from './CoursePanel';
import { lessonDone } from './topicProgress';
import type { GameProgress } from './useCourseProgress';

// A class opens when the one before it is finished. These are for what is still closed.

/** Over the picture on a card. */
export const ClosedPicture = () => (
  <span aria-hidden className="absolute inset-0 grid place-items-center bg-emerald-950/55">
    <StarMedal size="h-20 w-20"><Lock className="h-7 w-7" /></StarMedal>
  </span>
);

/** At the bottom of a card. */
export const ClosedNote = ({ after }: { after: Topic }) => (
  <span className="flex items-center gap-2 text-sm font-bold text-emerald-900"><Lock aria-hidden className="h-4 w-4 shrink-0 text-amber-700" /><span>Opens after “{after.title}”</span></span>
);

/** The page itself, with the way to the place where this student is now. */
export const ClosedPage = ({ title, arabic, after, stop, progress, onGo, onHome }: {
  title: string; arabic?: string; after: Topic; stop: { topic: Topic; title: string }; progress: GameProgress; onGo: () => void; onHome: () => void;
}) => {
  const { lessons, title: here } = stop.topic;
  return (
    <article className="mx-auto max-w-3xl space-y-5">
      <BackButton onClick={onHome}>The course</BackButton>
      <CoursePanel above="Not open yet" arabic={arabic} title={title}>
        <div className="space-y-4 p-6 text-center md:p-10">
          <ClosedDoor className="mx-auto h-52 w-auto" />
          <p className="font-marcellus text-2xl leading-snug text-emerald-950">This door opens after “{after.title}”.</p>
          <p className="text-lg text-slate-700">You are at “{here}”: {lessons.filter((l) => lessonDone(l, progress)).length} of {lessons.length} lessons finished.</p>
          <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={onGo}>Go to “{stop.title}”<ArrowRight className="ml-2 h-5 w-5" /></Button>
        </div>
      </CoursePanel>
    </article>
  );
};
