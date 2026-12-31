import type { MatnLine } from '@/content/course-topics';
import { StarMedal } from './CourseArt';

/** The photo of a line, standing upright like a card, with its number. The words beside it say what it shows. */
export const LinePhoto = ({ line: { photo, number }, className = '', medal = 'h-11 w-11 text-base' }: { line: MatnLine; className?: string; medal?: string }) => photo ? (
  <span className={`relative block ${className}`}>
    <img src={photo} width={500} height={700} alt="" loading="lazy" decoding="async" draggable={false} className="aspect-[5/7] w-full rounded-[14%/10%] border-[3px] border-amber-300 bg-amber-50 object-cover shadow-md" />
    {number && medal && <span aria-hidden className="absolute -left-2.5 -top-2.5"><StarMedal size={medal}><b>{number}</b></StarMedal></span>}
  </span>
) : null;

/** The lines of a lesson as photos in a row, in their order. */
export const PhotoLines = ({ lines }: { lines: MatnLine[] }) => (
  <ol className="flex flex-wrap justify-center gap-x-3 gap-y-5 sm:gap-x-5">
    {lines.map((l) => (
      <li key={l.ar} className="w-[calc(50%-.4rem)] max-w-[11rem] text-center sm:w-[calc(33.3%-1rem)]">
        <LinePhoto line={l} className="mx-auto w-[86%]" />
        <span dir="rtl" lang="ar" className="mt-2 block font-arabic text-xl leading-[1.8] text-emerald-900">{l.ar}</span>
        <span className="block font-semibold leading-tight text-slate-900">{l.en}</span>
      </li>
    ))}
  </ol>
);
