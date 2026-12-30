import { useEffect, useRef, useState } from 'react';
import { Crown } from 'lucide-react';
import { Confetti } from './games';
import { levelFor, type Level } from './useCourseProgress';

/** Celebrates when the student moves up a level. Stars that come from another device are no reason to: give it a new key then. */
export const LevelUp = ({ xp, levels }: { xp: number; levels?: readonly Level[] }) => {
  const { index, current: { name } } = levelFor(xp, levels);
  const last = useRef(index);
  const [reached, setReached] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  useEffect(() => {
    if (index > last.current) {
      setReached(name);
      setBurst((b) => b + 1);
    }
    last.current = index;
  }, [index, name]);
  useEffect(() => {
    if (!reached) return;
    const t = window.setTimeout(() => setReached(null), 3500);
    return () => window.clearTimeout(t);
  }, [reached]);
  return (
    <>
      <Confetti burst={burst} />
      {reached && (
        <div role="status" className="fixed inset-x-0 top-24 z-50 flex justify-center px-4 pointer-events-none">
          <div className="rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white px-6 py-3 text-lg font-extrabold shadow-2xl motion-safe:animate-pop flex items-center gap-2">
            <Crown className="h-6 w-6" /> Level up! You reached {reached}
          </div>
        </div>
      )}
    </>
  );
};
