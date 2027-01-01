import CourseFrame, { type CourseProps } from './CourseFrame';
import CourseHome from './CourseHome';
import { SALAH } from './courseBook';
import Duas from './Duas';
import FinalExam from './FinalExam';
import { BoardPage } from './LeaderBoard';
import PillarPoster from './PillarPoster';
import type { GameProgress } from './useCourseProgress';
import WholeSalah from './WholeSalah';

interface Props extends CourseProps {
  progress: GameProgress;
  onGame: (id: string, stars: number) => void;
  onCorrect: (key: string, i: number) => void;
  onQuiz: (key: string, stars: number) => void;
}

/** The Salah Course that students see, from getting clean to the final salam. */
const SalahCourse = (props: Props) => (
  <CourseFrame
    {...props}
    book={SALAH}
    Home={CourseHome}
    under={{ pillars: <PillarPoster /> }}
    pages={{
      pray: ({ progress, onGame, mark, home }) => <WholeSalah progress={progress} onGame={(id, stars) => { onGame(id, stars); mark('salah'); }} onHome={home} />,
      board: ({ open, home }) => <BoardPage {...props} {...{ open, home }} />,
      duas: (tools) => <Duas {...tools} />,
      final: ({ play, open, home, mark }) => <FinalExam {...props} {...{ play, open, home, mark }} onStars={(stars) => props.onQuiz(SALAH.final.key, stars)} />,
    }}
  />
);

export default SalahCourse;
