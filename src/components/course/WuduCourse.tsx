import { useAccount } from '@/lib/course/account';
import { storeOf } from '@/lib/course/record';
import CourseFrame, { type CourseProps } from './CourseFrame';
import DuaPage from './DuaPage';
import EightLamps from './EightLamps';
import { LevelUp } from './LevelUp';
import { totalXp, useCourseProgress } from './useCourseProgress';
import { WuduPicture } from './WuduArt';
import { DUA_LINES, LAMPS, WALK, WATCHED, WUDU, WUDU_LEVELS } from './wuduBook';
import WuduHome from './WuduHome';
import WuduWalk from './WuduWalk';

/** The Wudu Course: what wudu is, every step of it, what breaks it, and the du‘a after it. */
const WuduCourse = (props: CourseProps) => {
  const { progress, markCorrect, recordQuiz, recordGame } = useCourseProgress(storeOf('wudu', props.progressKey));
  const { news } = useAccount();
  return (
    <>
      <LevelUp key={news} xp={totalXp(progress)} levels={WUDU_LEVELS} />
      <CourseFrame
        {...props}
        book={WUDU}
        Home={WuduHome}
        picture={(id) => <WuduPicture id={id} />}
        progress={progress}
        onGame={recordGame}
        onCorrect={markCorrect}
        onQuiz={recordQuiz}
        pages={{
          dua: ({ onGame, mark, open, home }) => <DuaPage onWatched={() => { onGame(WATCHED, 3); mark('lines'); }} onOpen={open} onHome={home} />,
          lamps: ({ memory, onGame, onLearned, onRecalled, mark, home }) => <EightLamps stars={progress.games[LAMPS] ?? 0} onStars={(n) => { onGame(LAMPS, n); mark('lines'); }} onHeart={() => DUA_LINES.forEach(({ id }) => (memory[id] ? onRecalled : onLearned)(id))} onHome={home} />,
          wudu: ({ onGame, mark, home }) => <WuduWalk stars={progress.games[WALK] ?? 0} onStars={(n) => { onGame(WALK, n); mark('wudu'); }} onHome={home} />,
        }}
      />
    </>
  );
};

export default WuduCourse;
