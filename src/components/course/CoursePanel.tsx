import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

// The look every page of the Salah Course shares.

export const BackButton = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <button type="button" onClick={onClick} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-emerald-800 shadow hover:shadow-md">
    <ArrowLeft className="h-4 w-4" /> {children}
  </button>
);

export const GoldBar = ({ value, total, children }: { value: number; total: number; children: ReactNode }) => (
  <div className="mx-auto mt-4 max-w-sm">
    <div className="h-3 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${(value / total) * 100}%` }} /></div>
    <p className="mt-1.5 text-sm font-bold">{children}</p>
  </div>
);

/** A cream page with an emerald top. */
export const CoursePanel = ({ icon, above, arabic, title, below, children }: { icon?: ReactNode; above?: string; arabic?: string; title: string; below?: ReactNode; children: ReactNode }) => (
  <section className="overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] shadow-xl">
    <header className="relative bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 px-5 py-6 text-center text-white">
      <span aria-hidden className="orc-pattern absolute inset-0" />
      <div className="relative">
        {icon && <div className="mb-2 flex justify-center">{icon}</div>}
        {above && <p className="text-sm font-semibold text-amber-200">{above}</p>}
        {arabic && <p dir="rtl" lang="ar" className="font-arabic text-3xl leading-[1.7] text-amber-200">{arabic}</p>}
        <h2 className="font-marcellus text-3xl">{title}</h2>
        {below}
      </div>
    </header>
    {children}
  </section>
);
