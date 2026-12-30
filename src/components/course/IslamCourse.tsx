import { TEN } from '@/content/islam-course';
import { useAccount } from '@/lib/course/account';
import { storeOf } from '@/lib/course/record';
import CourseFrame, { type CourseProps } from './CourseFrame';
import { IslamPicture } from './IslamArt';
import { CHOICES, ISLAM, ISLAM_LEVELS, POSTER_READ, SHIELDS } from './islamBook';
import IslamHome from './IslamHome';
import { LevelUp } from './LevelUp';
import LivingPoster from './LivingPoster';
import TenShields from './TenShields';
import TenStories from './TenStories';
import { totalXp, useCourseProgress } from './useCourseProgress';

/** “Keep My Islam Safe”: the ten things that break Islam, and what keeps us safe from each of them. */
const IslamCourse = (props: CourseProps) => {
  const { progress, markCorrect, recordQuiz, recordGame } = useCourseProgress(storeOf('islam', props.progressKey));
  const { news } = useAccount();
  return (
    <>
      <LevelUp key={news} xp={totalXp(progress)} levels={ISLAM_LEVELS} />
      <CourseFrame
        {...props}
        book={ISLAM}
        Home={IslamHome}
        picture={(id) => <IslamPicture id={id} />}
        progress={progress}
        onGame={recordGame}
        onCorrect={markCorrect}
        onQuiz={recordQuiz}
        pages={{
          poster: ({ memory, onGame, mark, open, home }) => <LivingPoster memory={memory} read={POSTER_READ in progress.games} onRead={() => { onGame(POSTER_READ, 3); mark('lines'); }} onOpen={open} onHome={home} />,
          shields: ({ memory, onGame, onLearned, onRecalled, mark, home }) => <TenShields stars={progress.games[SHIELDS] ?? 0} onStars={(n) => { onGame(SHIELDS, n); mark('lines'); }} onHeart={() => TEN.forEach(({ memory: id }) => (memory[id] ? onRecalled : onLearned)(id))} onHome={home} />,
          stories: ({ onGame, mark, home }) => <TenStories stars={progress.games[CHOICES] ?? 0} onStars={(n) => { onGame(CHOICES, n); mark('stories'); }} onHome={home} />,
        }}
      />
    </>
  );
};

export default IslamCourse;
