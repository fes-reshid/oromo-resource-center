import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Droplet, Ear, Eye, Footprints, Forward, Hand, Heart, Info, Play, RotateCcw, ShowerHead, Star, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { DUA_VIDEO } from '@/content/wudu-course';
import { DUA_OM, SAY, WALK, WALK_VIDEO, type Both, type WalkStep } from '@/content/wudu-walk';
import { useLanguage } from '@/contexts/LanguageContext';
import { BackButton, CoursePanel } from './CoursePanel';
import { Confetti, Stars, shuffled } from './games';
import LanguageSwitch from './LanguageSwitch';
import { Listen, Reading } from './Listen';
import { stop } from './player';
import { Sound, SoundSwitch } from './Sounds';
import { DUA_LINES } from './wuduBook';
import { WuduPhoto } from './WuduPhoto';
import { fetchPhotos } from './wuduPhotos';

// Make wudu with me: all eleven steps in order, each with its photo, washed the right number of times.
// The less help, the more stars. Everything here is in English and in Afaan Oromo.

const WAY_ICONS: LucideIcon[] = [Eye, Forward, Star];
/** The small drawing in the card. All other steps have the shower. */
const STEP_ICONS: Record<string, LucideIcon> = { niyyah: Heart, bismillah: BookOpen, hands: Hand, 'head-ears': Ear, 'right-foot': Footprints, 'left-foot': Footprints };

const CARD = 'rounded-[1.75rem] border-[3px] border-amber-400 bg-[#fffdf6] shadow-lg';
const GO = 'h-auto min-h-[3.5rem] whitespace-normal rounded-full border-[3px] border-amber-400 bg-emerald-700 px-7 py-2.5 text-lg md:px-5 lg:px-6 font-extrabold leading-tight shadow-lg hover:bg-emerald-800';

const useSay = () => {
  const { language } = useLanguage();
  return { language, say: SAY[language] };
};

/** The way back, where we are, and the two switches. On a phone they are in two rows. */
const TopRow = ({ back, step, onBack }: { back: string; step?: string; onBack: () => void }) => {
  const { say } = useSay();
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5 md:grid md:grid-cols-[1fr_auto_1fr]">
      <div><BackButton onClick={onBack}>{back}</BackButton></div>
      {step ? <h2 className="order-1 font-extrabold text-emerald-950 sm:text-lg md:order-none md:text-xl lg:text-2xl"><span className="hidden sm:inline">{say.making} – </span>{step}</h2> : <span className="hidden md:block" />}
      <div className="contents md:flex md:flex-wrap md:justify-end md:gap-2">
        <SoundSwitch say={(on) => <><span className="sm:hidden">{say.lettersShort(on)}</span><span className="hidden sm:inline">{say.letters(on)}</span></>} />
        <span className={step ? 'order-2 md:order-none' : 'ml-auto md:ml-0'}><LanguageSwitch /></span>
      </div>
    </div>
  );
};

/** The words in a card, beside a big picture. On a phone the picture is above the card. long: a card with much to read. */
const Beside = ({ card, picture, long }: { card: ReactNode; picture: ReactNode; long?: boolean }) => (
  <div className={`grid gap-3 md:gap-5 ${long ? 'md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]' : 'md:grid-cols-[minmax(18rem,.8fr)_minmax(0,1.5fr)]'}`}>
    <section className={`${CARD} flex min-w-0 flex-col items-center justify-center gap-3 p-4 text-center md:gap-4 md:p-6`}>{card}</section>
    <div className={`relative order-first h-[33svh] max-h-[22rem] min-h-[12rem] overflow-hidden rounded-[1.75rem] border-[3px] border-amber-300 bg-emerald-950 shadow-lg md:order-none md:max-h-none ${long ? 'md:sticky md:top-[8.5rem] md:h-[min(34rem,calc(100svh-17rem))]' : 'md:h-auto md:min-h-[min(34rem,calc(100svh-17rem))]'}`}>{picture}</div>
  </div>
);

/** The picture itself. It comes slowly nearer while the student looks at it. */
const BigPhoto = ({ id }: { id: string }) => (
  <div key={id} className="absolute inset-0 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500">
    <div className="h-full w-full motion-safe:animate-nearer"><WuduPhoto id={id} now /></div>
  </div>
);

/** The sign on a picture: the number of the step, its name, and how many times it is done. The card says the same in words. */
const Sign = ({ mark, name, times }: { mark: ReactNode; name: string; times?: number }) => (
  <p aria-hidden className="absolute left-2 top-2 z-10 flex max-w-[calc(100%-1rem)] items-center drop-shadow-lg md:left-4 md:top-4">
    <span className="z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full border-4 border-amber-400 bg-emerald-950 text-xl font-extrabold text-white md:h-[4.4rem] md:w-[4.4rem] md:border-[5px] md:text-3xl">{mark}</span>
    <span className={`-ml-4 flex min-h-[2.3rem] items-center rounded-r-full border-[3px] border-amber-400 bg-emerald-900 py-0.5 pl-6 text-[0.95rem] font-extrabold leading-tight text-white md:-ml-6 md:min-h-[3.3rem] md:pl-9 md:text-2xl ${times ? 'pr-6 md:pr-9' : 'pr-4 md:pr-7'}`}>{name}</span>
    {times && <span className="z-10 -ml-4 grid h-9 w-9 shrink-0 place-items-center rounded-full border-[3px] border-amber-400 bg-white text-sm font-extrabold text-emerald-900 md:-ml-6 md:h-14 md:w-14 md:text-xl">{times}×</span>}
  </p>
);

/** One wash: the drop fills with water. When a step has two parts, each part fills half of it. */
const WashDrop = ({ n, level }: { n: number; level: number }) => {
  const id = useId();
  const shape = 'M20 2 C27 13 36 21 36 31 A16 15.5 0 0 1 4 31 C4 21 13 13 20 2 Z';
  return (
    <svg viewBox="0 0 40 48" className="h-10 w-auto md:h-14">
      <clipPath id={id}><path d={shape} /></clipPath>
      <path d={shape} fill="#fff" />
      <g clipPath={`url(#${id})`}><rect y="1" width="40" height="47" fill="#0369a1" className="transition-transform duration-500 motion-reduce:transition-none" style={{ transform: `translateY(${(1 - level) * 47}px)` }} /></g>
      <path d={shape} fill="none" stroke="#0369a1" strokeWidth="2.5" />
      <text x="20" y="40" textAnchor="middle" fontSize="16" fontWeight="800" fill={level ? '#fff' : '#0c4a6e'}>{n}</text>
    </svg>
  );
};

/** Water runs over the photo every time the student washes. */
const Water = () => (
  <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
    {[[6, 0, 1.4], [17, 0.18, 1], [27, 0.05, 1.7], [38, 0.24, 1.2], [49, 0.1, 1.5], [60, 0.3, 1], [70, 0.02, 1.6], [81, 0.2, 1.2], [92, 0.12, 1.5]].map(([x, wait, size]) => (
      <svg key={x} viewBox="0 0 20 28" className="absolute top-0 animate-rinse" style={{ left: `${x}%`, width: `${size}rem`, animationDelay: `${wait}s` }}><path d="M10 1 Q18 14 18 19 A8 8 0 0 1 2 19 Q2 14 10 1 Z" fill="#38bdf8" fillOpacity=".75" stroke="#fff" strokeWidth="1.5" /></svg>
    ))}
  </span>
);

/** Our teacher’s video, over the page, so that the student does not lose the place. */
const Film = ({ open, title, onClose }: { open: boolean; title: string; onClose: () => void }) => (
  <Dialog open={open} onOpenChange={(on) => { if (!on) onClose(); }}>
    <DialogContent className="w-[min(94vw,calc(74svh*.56+2rem))] max-w-none gap-2 rounded-3xl border-[3px] border-amber-400 bg-emerald-950 p-3 text-white sm:rounded-3xl">
      <DialogTitle className="px-8 text-center font-marcellus text-xl font-normal">{title}</DialogTitle>
      <DialogDescription className="sr-only">{DUA_VIDEO.title}</DialogDescription>
      <video controls autoPlay playsInline onPlay={stop} src={DUA_VIDEO.src} poster={DUA_VIDEO.poster} aria-label={DUA_VIDEO.title} className="aspect-[576/1032] w-full rounded-2xl">
        <track default kind="captions" srcLang="en" label="English" src={DUA_VIDEO.captions} />
      </video>
    </DialogContent>
  </Dialog>
);

/** The film of all the steps, and the button that opens it. at: the second where it begins. */
const WalkFilm = ({ at = 0, className }: { at?: number; className: string }) => {
  const { language, say } = useSay();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`inline-flex items-center gap-2.5 rounded-full py-1 pl-1 pr-4 font-extrabold transition ${className}`}>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-800 text-white"><Play aria-hidden className="ml-0.5 h-4 w-4 fill-current" /></span>{say.video}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[min(96vw,calc(76svh*1.778),76rem)] max-w-none gap-2 rounded-2xl border-[3px] border-amber-400 bg-emerald-950 p-2 text-white sm:rounded-3xl sm:p-3">
          <DialogTitle className="px-8 text-center font-marcellus text-xl font-normal">{say.title}</DialogTitle>
          <DialogDescription className="sr-only">{say.eleven}</DialogDescription>
          <video controls autoPlay playsInline onPlay={stop} onLoadedMetadata={(e) => { if (at) e.currentTarget.currentTime = at; }} src={WALK_VIDEO.src} poster={at ? undefined : WALK_VIDEO.poster} aria-label={say.title} className="aspect-video w-full rounded-xl bg-black">
            <track kind="captions" srcLang="om" label="Afaan Oromoo" src={WALK_VIDEO.captions.om} default={language === 'om'} />
            <track kind="captions" srcLang="en" label="English" src={WALK_VIDEO.captions.en} />
          </video>
        </DialogContent>
      </Dialog>
    </>
  );
};

const WatchVideo = ({ onClick }: { onClick: () => void }) => {
  const { say } = useSay();
  return (
    <button type="button" onClick={onClick} className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-2.5 rounded-full bg-white py-1.5 pl-1.5 pr-4 font-extrabold text-emerald-950 shadow-lg transition hover:scale-105 md:bottom-5 md:left-5 md:text-lg">
      <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-800 text-white md:h-11 md:w-11"><Play aria-hidden className="ml-0.5 h-4 w-4 fill-current md:h-5 md:w-5" /></span>{say.video}
    </button>
  );
};

/** The eleven numbers. The steps that are finished can be opened again. */
const Numbers = ({ at, reached, onGo }: { at: number; reached: number; onGo: (i: number) => void }) => {
  const { language, say } = useSay();
  return (
    <nav aria-label={say.steps}>
      <ol className="mx-auto flex max-w-xl justify-center gap-1 sm:gap-2">
        {WALK.map((s, i) => {
          const done = i < reached;
          return (
            <li key={s.id} className="min-w-0 max-w-[2.7rem] flex-1">
              <button
                type="button"
                disabled={i > reached}
                aria-current={i === at ? 'step' : undefined}
                aria-label={`${say.step(i + 1)}${done ? `, ${s.whole.title[language]}, ${say.done}` : ''}`}
                onClick={() => onGo(i)}
                className={`grid aspect-square w-full place-items-center rounded-full text-sm font-extrabold sm:text-base ${i === at ? 'bg-amber-400 text-amber-950 ring-[3px] ring-amber-200' : done ? 'bg-emerald-50 text-emerald-950 ring-[3px] ring-inset ring-emerald-700 hover:bg-emerald-100' : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-300'}`}
              >
                {i + 1}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

/** Pick the step that comes next, from three pictures or from all of them. */
const ChooseStep = ({ at, all, seed, onRight, onMistake }: { at: number; all: boolean; seed: string; onRight: () => void; onMistake: () => void }) => {
  const { language, say } = useSay();
  const [out, setOut] = useState<string[]>([]);
  const step = WALK[at];
  const options = useMemo(() => {
    if (all) return shuffled(WALK, seed);
    const others = shuffled(WALK.filter((_, i) => i !== at && Math.abs(i - at) <= 4), `${seed}:${at}`).slice(0, 2);
    return shuffled([step, ...others], `${seed}:${at}:mix`);
  }, [all, at, seed, step]);
  const stuck = out.length >= (all ? 3 : 2);
  const pick = (s: WalkStep) => {
    if (s.id === step.id) return onRight();
    setOut([...out, s.id]);
    onMistake();
  };
  return (
    <section className={`${CARD} space-y-4 p-4 md:p-7`}>
      <p className="text-center font-marcellus text-2xl text-emerald-950 md:text-3xl">{at === 0 ? say.how : say.after(WALK[at - 1].whole.title[language])}</p>
      <ul className={`grid gap-2.5 sm:gap-4 ${all ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-1 sm:grid-cols-3'}`}>
        {options.map((s) => {
          const done = all && WALK.indexOf(s) < at;
          const no = out.includes(s.id);
          return (
            <li key={s.id}>
              <button
                type="button"
                disabled={done || no}
                onClick={() => pick(s)}
                className={`h-full w-full overflow-hidden rounded-2xl border-[3px] text-center shadow-sm transition ${all ? '' : 'flex items-center gap-3 text-left sm:block sm:text-center'} ${done ? 'border-emerald-600 bg-emerald-50' : no ? 'border-slate-200 bg-slate-100 text-slate-500' : stuck && s.id === step.id ? 'border-amber-500 bg-amber-100 ring-4 ring-amber-200 motion-safe:animate-pulse' : 'border-amber-300 bg-white hover:-translate-y-0.5 hover:shadow-md'}`}
              >
                <span className={`relative block aspect-[4/3] overflow-hidden ${all ? 'w-full' : 'w-36 shrink-0 sm:w-full'} ${no ? 'opacity-40' : ''}`}>
                  <WuduPhoto id={s.whole.picture} sizes={all ? '16rem' : '(min-width: 640px) 22rem, 9rem'} />
                  {done && <span className="absolute inset-0 grid place-items-center bg-emerald-950/55"><span className="grid h-9 w-9 place-items-center rounded-full bg-amber-400 font-extrabold text-amber-950">{WALK.indexOf(s) + 1}</span></span>}
                </span>
                <span className={`grid min-h-[2.8rem] place-items-center px-1.5 py-1 font-extrabold leading-tight ${all ? 'text-[13px] sm:text-sm' : 'text-lg sm:text-base'}`}>{s.whole.title[language]}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p role="status" className="min-h-[1.5rem] text-center font-semibold text-slate-700">{stuck ? say.look : out.length > 0 ? say.notYet : ''}</p>
    </section>
  );
};

/** Do one step: count to three with the water, or do it once. A finished step can be looked at again. */
const DoStep = ({ index, presses, again, onPress, onNext, onBack }: { index: number; presses: number; again: boolean; onPress: () => void; onNext: () => void; onBack: () => void }) => {
  const { language, say } = useSay();
  const [early, setEarly] = useState(false); // tried to go on before the step was finished
  const [film, setFilm] = useState(false);
  const action = useRef<HTMLDivElement>(null);
  const step = WALK[index];
  const parts = step.parts.length;
  const all = step.times * parts;
  const done = again || presses >= all;
  const washes = step.times > 1;
  const part = again ? step.whole : step.parts[Math.min(presses, all - 1) % parts];
  const last = index === WALK.length - 1;
  const Icon = STEP_ICONS[step.id] ?? ShowerHead;
  // The button stays in sight on a small phone, also when a line of words comes in above it.
  useEffect(() => { if (presses || early) action.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [presses, early]);

  return (
    <Beside
      long={step.id === 'dua'}
      picture={(
        <>
          <BigPhoto id={part.picture} />
          {washes && presses > 0 && !again && <Water key={presses} />}
          <Sign mark={index + 1} name={part.title[language]} times={step.id === 'head-ears' || washes ? step.times : undefined} />
          {washes && (
            <div role="img" aria-label={say.washed(again ? step.times : Math.floor(presses / parts), step.times)} className="absolute bottom-3 left-3 z-10 flex gap-1.5 rounded-full bg-white/80 px-3.5 py-1.5 shadow-lg backdrop-blur-sm md:bottom-5 md:left-5 md:gap-2.5 md:px-5 md:py-2">
              {Array.from({ length: step.times }, (_, i) => <WashDrop key={i} n={i + 1} level={again ? 1 : Math.min(1, Math.max(0, presses / parts - i))} />)}
            </div>
          )}
          {step.id === 'dua' && <WatchVideo onClick={() => setFilm(true)} />}
          <div className="absolute bottom-3 right-3 z-10 flex gap-2.5 md:bottom-5 md:right-5 md:gap-3">
            {index > 0 && <button type="button" aria-label={say.before} onClick={onBack} className="grid h-11 w-11 place-items-center rounded-full bg-white text-emerald-900 shadow-lg transition hover:bg-amber-100 md:h-14 md:w-14"><ArrowLeft className="h-6 w-6" /></button>}
            <button type="button" aria-label={last ? say.finish : say.next} aria-disabled={!done} onClick={() => (done ? onNext() : setEarly(true))} className={`grid h-11 w-11 place-items-center rounded-full shadow-lg transition md:h-14 md:w-14 ${done ? 'bg-emerald-800 text-white ring-[3px] ring-white hover:bg-emerald-900 motion-safe:animate-soft-bounce' : 'bg-slate-200/90 text-slate-500'}`}>{last ? <Check className="h-6 w-6" strokeWidth={3} /> : <ArrowRight className="h-6 w-6" />}</button>
          </div>
          {step.id === 'dua' && <Film open={film} title={part.title[language]} onClose={() => setFilm(false)} />}
        </>
      )}
      card={(
        <>
          {step.id !== 'dua' && <span aria-hidden className="hidden h-24 w-28 place-items-center rounded-3xl border-[5px] border-amber-400 bg-emerald-800 text-white [@media(min-width:768px)_and_(min-height:800px)]:grid"><Icon className="h-12 w-12" /></span>}
          <div key={part.picture} className="motion-safe:animate-in motion-safe:fade-in">
            <p dir="rtl" lang="ar" className="font-arabic text-[1.8rem] leading-[1.6] text-emerald-900 md:text-4xl md:leading-[1.7]">{part.ar}</p>
            <Sound>{part.tr}</Sound>
            <h3 className="sr-only font-marcellus text-3xl leading-tight text-emerald-950 md:not-sr-only md:mt-1.5 lg:text-4xl">{part.title[language]}</h3>
            <p className={`mx-auto mt-1 max-w-md leading-relaxed text-slate-800 md:mt-2 md:block md:text-lg ${done && !again ? 'hidden' : ''}`}>{part.how[language]}</p>
          </div>
          {step.id in WALK_VIDEO.from && <WalkFilm at={WALK_VIDEO.from[step.id]} className="border-2 border-emerald-200 bg-white text-emerald-950 hover:border-emerald-500" />}
          {step.audio && <Listen line={{ ar: part.ar, tr: part.tr, audio: step.audio }} say={say.listen} />}
          {step.id === 'dua' && (
            <div className="w-full space-y-2">
              {DUA_LINES.map(({ line }, i) => (
                <Reading key={line.ar} line={line} idle="bg-emerald-50" className="flex items-center gap-2 px-3 py-2">
                  <Listen small line={line} say={say.listen} />
                  <div className="min-w-0 flex-1"><p dir="rtl" lang="ar" className="font-arabic text-2xl leading-[1.9] text-slate-900">{line.ar}</p><Sound>{line.tr}</Sound><p className="text-slate-800">{language === 'om' ? DUA_OM[i] : line.en}</p></div>
                </Reading>
              ))}
            </div>
          )}
          <div ref={action} className="scroll-mb-4 space-y-2.5">
            <p role="status" className="font-bold text-emerald-800">{done ? (washes ? say.enough : say.well) : early ? say.first : ''}</p>
            {done
              ? <Button size="lg" className={`${GO} motion-safe:animate-pop`} onClick={onNext}>{last ? <>{say.finish}<Check className="ml-2 h-5 w-5" strokeWidth={3} /></> : <>{say.next}<ArrowRight className="ml-2 h-5 w-5" /></>}</Button>
              : (
                <Button key={`${early}`} size="lg" className={`${GO} ${early ? 'motion-safe:animate-pop' : ''}`} onClick={() => { setEarly(false); onPress(); }}>
                  {washes ? <><Droplet className="mr-2 h-5 w-5 fill-current" />{part.press[language]}: {say.counts[Math.floor(presses / parts)]}</> : <><Check className="mr-2 h-5 w-5" strokeWidth={3} />{part.press[language]}</>}
                </Button>
              )}
          </div>
        </>
      )}
    />
  );
};

/** Where a student stopped, to go on from there. */
interface Place { way: number; reached: number; chosen: boolean; presses: Record<string, number>; mistakes: number }

const Walk = ({ way, seed, from, onFinish, onStop }: { way: number; seed: string; from?: Place; onFinish: (mistakes: number) => void; onStop: (place: Place) => void }) => {
  const { say } = useSay();
  const [reached, setReached] = useState(from?.reached ?? 0); // the furthest step so far
  const [at, setAt] = useState(reached); // the step on the screen
  const [chosen, setChosen] = useState(from?.chosen ?? way === 0); // whether the furthest step has been picked
  const [presses, setPresses] = useState(from?.presses ?? {});
  const [mistakes, setMistakes] = useState(from?.mistakes ?? 0);
  const top = useRef<HTMLDivElement>(null); // the page moves back to here for every step
  const again = at < reached;
  const choosing = !again && !chosen;
  const seen = useRef(`${at}${choosing}`);
  useEffect(() => {
    if (seen.current === `${at}${choosing}`) return;
    seen.current = `${at}${choosing}`;
    if (way < 2 || !choosing) top.current?.scrollIntoView({ block: 'start' }); // all the pictures at once stay where they are
  }, [at, choosing, way]);
  useEffect(() => fetchPhotos(WALK.slice(at, at + 2).flatMap((s) => s.parts.map((p) => p.picture))), [at]);

  const next = () => {
    if (again) return setAt(at + 1);
    if (at === WALK.length - 1) return onFinish(mistakes);
    setReached(at + 1);
    setAt(at + 1);
    setChosen(way === 0);
  };
  const { id } = WALK[at];
  return (
    <article className="mx-auto max-w-6xl space-y-3 md:space-y-4">
      <TopRow back={say.stop} step={say.step(at + 1)} onBack={() => onStop({ way, reached, chosen, presses, mistakes })} />
      <div ref={top} className="space-y-3 md:space-y-4">
        <Numbers at={at} reached={reached} onGo={setAt} />
        {choosing
          ? <ChooseStep key={at} at={at} all={way === 2} seed={seed} onMistake={() => setMistakes((m) => m + 1)} onRight={() => (way === 2 ? next() : setChosen(true))} />
          : <DoStep key={`${id}${again}`} index={at} presses={presses[id] ?? 0} again={again} onPress={() => setPresses((p) => ({ ...p, [id]: (p[id] ?? 0) + 1 }))} onNext={next} onBack={() => setAt(at - 1)} />}
      </div>
    </article>
  );
};

/** A small picture of a step, with its number. */
const Tile = ({ picture, name, mark, ready }: { picture: string; name: Both; mark: ReactNode; ready?: boolean }) => {
  const { language } = useSay();
  return (
    <li className={`relative aspect-[4/3] overflow-hidden rounded-xl border-2 sm:rounded-2xl sm:border-[3px] ${ready ? 'border-emerald-600' : 'border-amber-300'}`}>
      <WuduPhoto id={picture} sizes="(min-width: 1024px) 11rem, 22vw" />
      <span className="sr-only">{name[language]}</span>
      <span aria-hidden className={`absolute left-1 top-1 grid h-6 w-6 place-items-center rounded-full text-xs font-extrabold shadow sm:h-8 sm:w-8 sm:text-base ${ready ? 'bg-emerald-700 text-white' : 'bg-amber-400 text-amber-950'}`}>{mark}</span>
    </li>
  );
};

const WuduWalk = ({ stars, onStars, onHome }: { stars: number; onStars: (n: number) => void; onHome: () => void }) => {
  const { say } = useSay();
  const [way, setWay] = useState(() => Math.min(stars, 2));
  const [stage, setStage] = useState<'choose' | 'walk' | 'done'>('choose');
  const [round, setRound] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [place, setPlace] = useState<Place>();
  const show = (next: typeof stage) => { setStage(next); window.scrollTo({ top: 0 }); };
  const start = (w: number) => { setWay(w); setRound((r) => r + 1); show('walk'); };
  const waiting = place?.way === way ? place : undefined; // the walk that was stopped, for the same amount of help

  if (stage === 'walk') {
    return <Walk key={round} way={way} seed={`walk:${round}:${way}`} from={waiting} onStop={(p) => { setPlace(p); show('choose'); }} onFinish={(m) => { setPlace(undefined); setMistakes(m); onStars(way + 1); show('done'); }} />;
  }

  if (stage === 'done') {
    return (
      <article className="mx-auto max-w-6xl space-y-4">
        <Confetti burst={round} />
        <TopRow back={say.course} onBack={onHome} />
        <Beside
          picture={<><BigPhoto id="mat" /><Sign mark={<Check className="h-6 w-6 md:h-9 md:w-9" strokeWidth={4} />} name={say.ready} /></>}
          card={(
            <>
              <div>
                <p dir="rtl" lang="ar" className="font-arabic text-4xl leading-[1.7] text-emerald-900">بَارَكَ اللَّهُ فِيكَ</p>
                <Sound>BārakAllāhu fīk</Sound>
                <h2 className="mt-1 font-marcellus text-3xl leading-tight text-emerald-950 lg:text-4xl">{say.well}</h2>
                <p className="text-lg font-semibold text-emerald-900">{say.complete}</p>
              </div>
              <Stars count={way + 1} size="h-11 w-11" />
              <p className="max-w-md text-slate-800">{way < 2 ? say.lessHelp : mistakes ? say.mistakes(mistakes) : say.noMistakes}</p>
              <div className="flex flex-wrap justify-center gap-2.5">
                {way < 2 && <Button size="lg" className={GO} onClick={() => start(way + 1)}>{say.nextWay(say.ways[way + 1].name)}<ArrowRight className="ml-2 h-5 w-5" /></Button>}
                <Button size="lg" variant="outline" className="rounded-full" onClick={() => show('choose')}><RotateCcw className="mr-2 h-5 w-5" />{say.again}</Button>
                <Button size="lg" variant="ghost" className="rounded-full" onClick={onHome}><ArrowLeft className="mr-2 h-5 w-5" />{say.course}</Button>
              </div>
            </>
          )}
        />
        <p className={`${CARD} flex gap-3 p-4 text-emerald-950 md:text-lg`}><Droplet aria-hidden className="h-6 w-6 shrink-0 text-sky-600" /><span><b>{say.real}</b> {say.show}</span></p>
      </article>
    );
  }

  return (
    <article className="mx-auto max-w-6xl space-y-4">
      <TopRow back={say.course} onBack={onHome} />
      <CoursePanel title={say.title} arabic="صِفَةُ الْوُضُوء" below={<><p className="mx-auto mb-3 mt-1 max-w-xl text-white/90">{say.intro}</p><WalkFilm className="bg-white text-emerald-950 shadow-lg hover:bg-amber-100" /></>}>
        <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[1.6fr_1fr] lg:items-center lg:gap-8 lg:p-8">
          <ol aria-label={say.eleven} className="grid grid-cols-4 gap-2 sm:gap-3">
            {WALK.map((s, i) => <Tile key={s.id} picture={s.whole.picture} name={s.whole.title} mark={i + 1} />)}
            <Tile picture="mat" name={{ en: SAY.en.ready, om: SAY.om.ready }} mark={<Check className="h-4 w-4" strokeWidth={3.5} />} ready />
          </ol>
          <div className="space-y-5">
            <section aria-label={say.help} className="space-y-3">
              <h3 className="font-marcellus text-2xl text-emerald-950">{say.help}</h3>
              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                {say.ways.map(({ name, text }, i) => {
                  const Icon = WAY_ICONS[i];
                  return (
                    <button key={name} type="button" aria-pressed={i === way} onClick={() => setWay(i)} className={`flex items-center gap-3 rounded-2xl border-[3px] p-3 text-left transition ${i === way ? 'border-amber-500 bg-amber-100' : 'border-emerald-100 bg-white hover:border-emerald-300'}`}>
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald-800 text-white"><Icon aria-hidden className="h-5 w-5" /></span>
                      <span><span className="block font-extrabold leading-tight text-slate-900">{name}</span><span className="block text-sm text-slate-700">{text}</span><Stars count={i + 1} size="h-4 w-4" /></span>
                    </button>
                  );
                })}
              </div>
            </section>
            <div className="text-center"><Button size="lg" className={GO} onClick={() => start(way)}>{waiting ? say.goOn(waiting.reached + 1) : say.start}<ArrowRight className="ml-2 h-5 w-5" /></Button></div>
          </div>
          <p className="flex gap-2 rounded-2xl bg-sky-50 px-4 py-3 text-sm text-sky-950 lg:col-span-2"><Info aria-hidden className="h-5 w-5 shrink-0 text-sky-700" />{say.schools}</p>
        </div>
      </CoursePanel>
    </article>
  );
};

export default WuduWalk;
