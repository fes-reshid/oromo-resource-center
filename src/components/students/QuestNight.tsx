import type { ReactNode } from 'react';
import './quest.css';

// Fixed positions so the night sky looks the same on every visit.
const STARS = [
  [6, 12], [14, 70], [22, 30], [31, 85], [38, 8], [47, 55], [55, 20], [63, 78],
  [71, 40], [79, 10], [86, 65], [93, 28], [10, 45], [27, 58], [52, 90], [68, 6],
  [83, 88], [96, 52],
];

interface Props {
  children: ReactNode;
  className?: string;
  moon?: boolean;
}

/** The dark navy "night sky" band from the workshop presentation, with a crescent moon and stars. */
const QuestNight = ({ children, className = '', moon = true }: Props) => (
  <section className={`quest quest-night ${className}`}>
    {STARS.map(([x, y], i) => (
      <span
        key={i}
        className="quest-star"
        style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i % 6) * 0.5}s` }}
        aria-hidden
      />
    ))}
    {moon && <span className="quest-moon hidden md:block" aria-hidden />}
    <div className="relative">{children}</div>
  </section>
);

export default QuestNight;
