import { PenLine, BookOpen } from 'lucide-react';

const ARABIC_LETTERS = ['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'د', 'ر', 'س', 'ع'];
const ENGLISH_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

type FloatKind = 'pen' | 'book' | 'arabic' | 'english';

interface FloatItem {
  key: string;
  kind: FloatKind;
  char?: string;
  top: string;
  left: string;
  size: number;
  duration: number;
  delay: number;
  drift: 1 | 2 | 3;
  opacity: number;
}

// Deterministic pseudo-random so positions are stable between renders
// instead of reshuffling every time this component re-mounts.
function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

// Written out as literal strings (not built with a template literal) so
// Tailwind's content scanner can see them and won't purge the matching
// .orc-drift-N rules from the production CSS.
const DRIFT_CLASS: Record<1 | 2 | 3, string> = {
  1: 'orc-drift-1',
  2: 'orc-drift-2',
  3: 'orc-drift-3',
};

const RAW_ITEMS: Array<{ kind: FloatKind; char?: string }> = [
  ...Array.from({ length: 4 }, () => ({ kind: 'pen' as const })),
  ...Array.from({ length: 4 }, () => ({ kind: 'book' as const })),
  ...ARABIC_LETTERS.map((char) => ({ kind: 'arabic' as const, char })),
  ...ENGLISH_LETTERS.map((char) => ({ kind: 'english' as const, char })),
];

const FLOAT_ITEMS: FloatItem[] = RAW_ITEMS.map((item, i) => {
  const r1 = seededRandom(i * 12.9898 + 1);
  const r2 = seededRandom(i * 78.233 + 2);
  const r3 = seededRandom(i * 37.719 + 3);
  const r4 = seededRandom(i * 94.673 + 4);
  const r5 = seededRandom(i * 15.327 + 5);

  return {
    ...item,
    key: `${item.kind}-${item.char ?? i}`,
    top: `${(r1 * 88).toFixed(1)}%`,
    left: `${(r2 * 92).toFixed(1)}%`,
    size: item.kind === 'pen' || item.kind === 'book' ? 20 + Math.floor(r3 * 22) : 22 + Math.floor(r3 * 26),
    duration: 9 + r4 * 9,
    delay: -(r5 * 18),
    drift: ((i % 3) + 1) as 1 | 2 | 3,
    opacity: 0.14 + r3 * 0.22,
  };
});

/**
 * Decorative, non-interactive backdrop of slowly drifting pens, books and
 * Arabic/English letters. Honors prefers-reduced-motion via the global rule
 * in index.css, which freezes all animations.
 */
const FloatingAlphabetBackground = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
    {FLOAT_ITEMS.map((item) => (
      <span
        key={item.key}
        className={`absolute text-primary ${DRIFT_CLASS[item.drift]}`}
        style={{
          top: item.top,
          left: item.left,
          opacity: item.opacity,
          animationDuration: `${item.duration}s`,
          animationDelay: `${item.delay}s`,
        }}
      >
        {item.kind === 'pen' && <PenLine style={{ width: item.size, height: item.size }} />}
        {item.kind === 'book' && <BookOpen style={{ width: item.size, height: item.size }} />}
        {item.kind === 'arabic' && (
          <span className="font-serif text-accent block leading-none" style={{ fontSize: item.size }}>
            {item.char}
          </span>
        )}
        {item.kind === 'english' && (
          <span className="font-bold text-primary block leading-none" style={{ fontSize: item.size }}>
            {item.char}
          </span>
        )}
      </span>
    ))}
  </div>
);

export default FloatingAlphabetBackground;
