import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

// A box that can be minimised to a one-line bar and opened again.
// The choice is remembered in this browser. The content stays mounted while
// minimised (only hidden), so a half-filled form or a game keeps its state.

const storeKey = (id: string) => `orc-minimised:${id}`;

function readOpen(id: string, defaultOpen: boolean) {
  try {
    const v = localStorage.getItem(storeKey(id));
    return v === null ? defaultOpen : v === 'open';
  } catch {
    return defaultOpen;
  }
}

interface Props {
  id: string;
  title: string;
  children: ReactNode;
  className?: string;
  defaultOpen?: boolean;
}

const Minimisable = ({ id, title, children, className = '', defaultOpen = true }: Props) => {
  const [open, setOpen] = useState(() => readOpen(id, defaultOpen));
  const toggle = () =>
    setOpen((o) => {
      try {
        localStorage.setItem(storeKey(id), o ? 'closed' : 'open');
      } catch {
        // Storage blocked: the choice lasts for this visit only.
      }
      return !o;
    });

  return (
    <div className={className}>
      {open ? (
        <div className="flex justify-end mb-1.5">
          <button
            type="button"
            onClick={toggle}
            aria-expanded
            className="rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm inline-flex items-center gap-1 hover:bg-white hover:text-slate-900"
          >
            <ChevronUp className="h-3.5 w-3.5" /> Minimise <span className="sr-only">{title}</span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={false}
          className="w-full rounded-3xl bg-white shadow-md px-5 py-4 flex items-center justify-between gap-3 text-left hover:shadow-lg transition-shadow"
        >
          <span className="font-bold">{title}</span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500">
            <ChevronDown className="h-4 w-4" /> Expand
          </span>
        </button>
      )}
      <div hidden={!open}>{children}</div>
    </div>
  );
};

export default Minimisable;
