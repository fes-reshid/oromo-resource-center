import { ArrowRight } from 'lucide-react';
import { DUAS } from '@/content/salah-duas';
import { SmallLantern } from './DuaArt';
import { duasRead } from './duaProgress';
import type { GameProgress } from './useCourseProgress';

/** The way to all the du‘as of the salah, from a page about something near them. */
const MoreBand = ({ progress, onOpen }: { progress: GameProgress; onOpen: () => void }) => (
  <button type="button" onClick={onOpen} className="group relative flex w-full items-center gap-4 overflow-hidden rounded-3xl border-[3px] border-amber-300 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-700 p-4 text-left text-white shadow-md transition hover:-translate-y-0.5 md:p-5">
    <span aria-hidden className="orc-pattern absolute inset-0" />
    <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#fffdf6]"><SmallLantern on /></span>
    <span className="relative min-w-0 flex-1">
      <span className="block font-marcellus text-2xl leading-tight">All the du‘as of the salah</span>
      <span className="block text-sm text-emerald-50">More to say, from the opening takbir until after the salam. {duasRead(progress)} of {DUAS.length} lanterns are lit.</span>
    </span>
    <ArrowRight aria-hidden className="relative h-6 w-6 shrink-0 text-amber-300 transition group-hover:translate-x-0.5" />
  </button>
);

export default MoreBand;
