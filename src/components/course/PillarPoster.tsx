import { useState } from 'react';
import { ArrowLeft, ArrowRight, Download, Maximize2, Pointer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { PILLARS } from '@/content/course-topics';
import { Arabic } from './HiddenLine';
import { LinePhoto } from './LinePhoto';
import { Listen } from './Listen';
import { Sound } from './Sounds';

// The poster of the 14 pillars, by the Oromo Resource Centre. Tap one of its pictures and it opens: big, with its name and what we do.

const TITLE = 'The 14 pillars of salah';
const POSTER = '/posters/the-14-pillars-of-salah';

/** Where the pictures stand on the poster, in hundredths of its width and height. */
const ROWS = [{ top: 21, height: 35.2, from: [1.1, 15.4, 29.2, 43.2, 57, 70.8, 85] }, { top: 57.8, height: 40.1, from: [0.7, 15.4, 29.4, 43, 56.7, 70.9, 84.4] }];
const PLACES = ROWS.flatMap(({ top, height, from }) => from.map((left) => ({ left: `${left}%`, top: `${top}%`, width: '14%', height: `${height}%` })));

const One = ({ at, onGo }: { at: number; onGo: (at: number) => void }) => {
  const line = PILLARS[at];
  return (
    <div className="grid items-center gap-4 sm:grid-cols-[16rem_1fr] sm:gap-7">
      <LinePhoto key={at} line={line} className="mx-auto w-44 motion-safe:animate-pop sm:w-60" medal="h-14 w-14 text-xl" />
      <div className="space-y-2 text-center">
        <Arabic className="!leading-[1.7]">{line.ar}</Arabic>
        <Sound>{line.tr}</Sound>
        <Listen line={line} />
        <DialogTitle className="font-marcellus text-2xl font-normal text-emerald-950 sm:text-3xl">{line.en}</DialogTitle>
        <DialogDescription className="mx-auto max-w-sm text-lg leading-relaxed text-slate-800">{line.how}</DialogDescription>
        <div className="flex items-center justify-center gap-4 pt-2">
          <Button variant="outline" size="icon" className="h-12 w-12 rounded-full" disabled={!at} aria-label="The pillar before" onClick={() => onGo(at - 1)}><ArrowLeft className="h-5 w-5" /></Button>
          <span className="font-bold text-emerald-900">{at + 1} of {PILLARS.length}</span>
          <Button size="icon" className="h-12 w-12 rounded-full bg-amber-400 text-amber-950 hover:bg-amber-300" disabled={at === PILLARS.length - 1} aria-label="The next pillar" onClick={() => onGo(at + 1)}><ArrowRight className="h-5 w-5" /></Button>
        </div>
      </div>
    </div>
  );
};

const PillarPoster = () => {
  const [at, setAt] = useState<number | null>(null);
  return (
    <section aria-label={`Our poster: ${TITLE}`} className="space-y-4 rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] p-3 shadow-xl sm:p-5">
      <div className="space-y-1 pt-1 text-center">
        <h3 className="font-marcellus text-2xl text-emerald-950 md:text-3xl">Our poster</h3>
        <p className="flex items-center justify-center gap-2 text-slate-800"><Pointer aria-hidden className="h-5 w-5 shrink-0 text-amber-700" />Tap a picture to see it big.</p>
      </div>
      <div className="relative">
        <img src={`${POSTER}.webp`} width={1536} height={1024} alt={TITLE} loading="lazy" decoding="async" className="h-auto w-full rounded-xl shadow-lg" />
        {PILLARS.map((p, i) => (
          <button key={p.photo} type="button" aria-label={`Pillar ${i + 1}: ${p.en}`} onClick={() => setAt(i)} style={PLACES[i]} className="absolute rounded-[10%/6%] transition hover:bg-amber-200/20 hover:ring-4 hover:ring-amber-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-500" />
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button asChild variant="outline" className="rounded-full"><a href={`${POSTER}.jpg`} target="_blank" rel="noreferrer"><Maximize2 className="mr-1.5 h-4 w-4" />Open the poster</a></Button>
        <Button asChild variant="outline" className="rounded-full"><a href={`${POSTER}.jpg`} download><Download className="mr-1.5 h-4 w-4" />Download</a></Button>
      </div>
      <Dialog open={at !== null} onOpenChange={(on) => { if (!on) setAt(null); }}>
        <DialogContent className="max-h-[94svh] w-[min(94vw,44rem)] max-w-none overflow-y-auto rounded-3xl border-[3px] border-amber-400 bg-[#fffdf6] p-5 sm:rounded-3xl sm:p-8">
          {at !== null && <One at={at} onGo={setAt} />}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default PillarPoster;
