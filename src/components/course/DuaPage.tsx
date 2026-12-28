import type { ReactNode } from 'react';
import { ArrowRight, BookHeart, Flame } from 'lucide-react';
import { DUA, DUA_TITLE, EIGHT_GATES } from '@/content/wudu-course';
import CaptionedVideo from './CaptionedVideo';
import { BackButton, CoursePanel } from './CoursePanel';
import { StarMedal } from './CourseArt';
import type { Place } from './HomeParts';
import { Listen, ListenAll, Reading } from './Listen';
import { Proof } from './PictureLesson';
import { Sound, SoundSwitch } from './Sounds';

// The du‘a after wudu: our teacher’s video, the poster from the class with English under every part, and its reward.

const Heading = ({ n, children }: { n: number; children: ReactNode }) => (
  <h3 className="flex items-center gap-3 font-marcellus text-2xl text-emerald-950 md:text-3xl"><StarMedal size="h-12 w-12"><b>{n}</b></StarMedal>{children}</h3>
);

/** The orange poster our teacher wrote, line by line: black letters, dark red vowel marks. */
const Poster = () => (
  <div className="overflow-hidden rounded-xl bg-[#fb8c00] text-stone-950 shadow-xl ring-1 ring-orange-900/20">
    <div className="flex justify-end border-b border-[#7c2d12]/60 px-4 pb-1 pt-4 md:px-8">
      <h4 dir="rtl" lang="ar"><img src="/posters/dua-after-wudu-0.svg" alt={DUA_TITLE} className="h-16 w-auto md:h-20" /></h4>
    </div>
    <ol>
      {DUA.map((line, i) => (
        <li key={line.audio} className="border-b border-[#7c2d12]/60 last:border-0">
          <Reading line={line} className="!rounded-none px-3 pb-3 pt-1 text-center md:px-8">
            <div className="flex items-center gap-2">
              <Listen small line={line} />
              <div className="min-w-0 flex-1">
                <span lang="ar" className="sr-only">{line.ar}</span>
                <img src={`/posters/dua-after-wudu-${i + 1}.svg`} alt="" className="mx-auto h-[4.7rem] w-auto max-w-full md:h-24" />
                <Sound className="text-stone-900">{line.tr}</Sound>
                <p className="text-lg font-extrabold leading-snug">{line.en}</p>
              </div>
              <span aria-hidden className="w-11 shrink-0 text-right text-2xl font-extrabold text-[#7c2d12]">{i + 1}</span>
            </div>
          </Reading>
        </li>
      ))}
    </ol>
  </div>
);

const Step = ({ icon: Icon, title, text, onClick }: { icon: typeof Flame; title: string; text: string; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="flex w-full items-center gap-4 rounded-3xl border-[3px] border-amber-300 bg-gradient-to-r from-emerald-950 to-emerald-800 p-4 text-left text-white shadow-lg transition hover:-translate-y-0.5">
    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-amber-400 text-emerald-950"><Icon aria-hidden className="h-7 w-7" /></span>
    <span className="min-w-0 flex-1"><span className="block font-marcellus text-2xl leading-tight">{title}</span><span className="block text-sm text-emerald-50">{text}</span></span>
    <ArrowRight aria-hidden className="h-6 w-6 shrink-0 text-amber-300" />
  </button>
);

const DuaPage = ({ onWatched, onOpen, onHome }: { onWatched: () => void; onOpen: (to: Place) => void; onHome: () => void }) => (
  <article className="mx-auto max-w-4xl space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2"><BackButton onClick={onHome}>The course</BackButton><SoundSwitch /></div>
    <CoursePanel above="Homework" arabic={DUA_TITLE} title="The du‘a after wudu">
      <div className="space-y-9 p-4 md:p-8">
        <section className="space-y-4">
          <Heading n={1}>Say it after our teacher</Heading>
          <CaptionedVideo onWatched={onWatched} />
        </section>
        <section className="space-y-4">
          <Heading n={2}>Read the poster from class</Heading>
          <ListenAll id="dua-poster" lines={DUA} />
          <Poster />
          <p className="text-center text-sm text-slate-600">Parts 1 to 4: {DUA[0].source}. Parts 5 to 8: {DUA[4].source}.</p>
        </section>
        <section className="space-y-4">
          <Heading n={3}>What Allah gives us for it</Heading>
          <p className="text-lg text-slate-800">The Prophet ﷺ told us about the person who makes wudu well, and then says this du‘a:</p>
          <Proof line={EIGHT_GATES} />
        </section>
        <section className="space-y-3">
          <Heading n={4}>Now learn it by heart</Heading>
          <Step icon={Flame} title="Light the eight lamps" text="One lamp for every part you say" onClick={() => onOpen({ part: 'lamps' })} />
          <Step icon={BookHeart} title="More ways to learn it" text="Golden beads, missing words, and say it to someone at home" onClick={() => onOpen({ part: 'memorise', text: 'after-wudu' })} />
        </section>
      </div>
    </CoursePanel>
  </article>
);

export default DuaPage;
