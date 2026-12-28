import { createContext, useContext, useState, type ReactNode } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

// “How it sounds”: the Arabic written in English letters. Students who can read Arabic can turn it off.

const KEY = 'orc-course-sounds';
const Sounds = createContext({ on: true, flip: () => {} });

export const SoundsProvider = ({ children }: { children: ReactNode }) => {
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(KEY) !== 'off';
    } catch {
      return true;
    }
  });
  const flip = () => {
    try {
      localStorage.setItem(KEY, on ? 'off' : 'on');
    } catch {
      // Storage blocked: the choice lasts for this visit only.
    }
    setOn(!on);
  };
  return <Sounds.Provider value={{ on, flip }}>{children}</Sounds.Provider>;
};

export const Sound = ({ children, className = 'text-slate-600' }: { children: string; className?: string }) => {
  const { on } = useContext(Sounds);
  return on && children ? <span dir="ltr" className={`block font-sans italic ${className}`}>{children}</span> : null;
};

export const SoundSwitch = () => {
  const { on, flip } = useContext(Sounds);
  return (
    <button type="button" role="switch" aria-checked={on} onClick={flip} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-emerald-800 shadow hover:shadow-md">
      {on ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-slate-500" />}
      <span><span className="sr-only sm:not-sr-only">How it sounds</span><span aria-hidden className="sm:hidden">Sounds</span>: {on ? 'on' : 'off'}</span>
    </button>
  );
};
