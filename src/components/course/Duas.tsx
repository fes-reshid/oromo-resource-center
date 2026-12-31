import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, BookHeart, Check, ChevronRight, MapPin, Printer, Repeat } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PASSAGES, chunksOf } from '@/content/course-passages';
import { DUAS, PLACES, duasOf, placeOf, type Dua, type Place, type PlaceId } from '@/content/salah-duas';
import { printChart } from '@/lib/course/print';
import { PostureMark, StarMedal } from './CourseArt';
import type { PageTools } from './CourseFrame';
import { BackButton, CoursePanel } from './CoursePanel';
import { LanternGarden, SmallLantern } from './DuaArt';
import { WHERE_ID, WHERE_OPENS, duasRead, isRead, lanternsOf, nextDua, readKey, type Stop } from './duaProgress';
import { Confetti, Stars, shuffled } from './games';
import { PickGame, Rounds, type Question } from './HeartGames';
import { Arabic } from './HiddenLine';
import { Listen, ListenAll, ListenText, Reading } from './Listen';
import { Sound, SoundSwitch } from './Sounds';

// All the du‘as of the salah, from the opening takbir until after the salam. Nobody has to know them all.
// The address says what is open: &play= a place of the salah or the game ‘where’, and &text= one du‘a.

type Tools = Pick<PageTools, 'progress' | 'memory' | 'onGame' | 'mark' | 'play' | 'text' | 'tabs' | 'open' | 'home'>;

const HERE = { topic: 'sunan', part: 'duas' };
const GOLD = 'h-14 rounded-full bg-amber-400 px-8 text-lg font-extrabold text-amber-950 hover:bg-amber-300';

const SHORT = 60; // letters: a longer text shows only how it starts

/** What we already know at this place, one row for each text: hear it, or open it to learn it. */
const Known = ({ place, open }: { place: Place; open: Tools['open'] }) => (
  <section aria-label="What you say here already" className="rounded-3xl bg-emerald-50 p-3 sm:p-4">
    <h3 className="px-1 pb-2 font-bold text-emerald-950">You say this here already</h3>
    <ul className="space-y-2">
      {place.known!.map(([id, from, to]) => {
        const passage = PASSAGES.find((p) => p.id === id)!;
        const items = passage.items.slice(from, to);
        const lines = items.map((i) => i.line);
        const whole = lines.length <= 2 && lines.every((l) => l.ar.length <= SHORT);
        const rows = whole ? lines.map((l) => ({ heard: [l], ar: l.ar, words: l.en })) : [{ heard: lines, ar: `${chunksOf(items[0])[0].ar.replace(/،$/, '')}\u00a0…`, words: passage.title }];
        return rows.map(({ heard, ar, words }) => (
          <li key={ar}>
            <Reading line={heard[0]} idle="bg-white" className="flex items-center gap-3 p-3 shadow-sm">
              <ListenText id={`known-${id}-${ar}`} name={words} lines={heard} />
              <button type="button" onClick={() => open({ topic: passage.topic, part: 'memorise', text: passage.id })} className="group flex min-w-0 flex-1 items-center gap-2 text-left">
                <span className="min-w-0 flex-1">
                  <span dir="rtl" lang="ar" className="block text-right font-arabic text-2xl leading-[1.9] text-slate-900">{ar}</span>
                  <span className="block text-sm font-semibold text-emerald-800">{words}</span>
                </span>
                <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-amber-600 transition group-hover:translate-x-0.5" />
              </button>
            </Reading>
          </li>
        ));
      })}
    </ul>
  </section>
);

// ---------------------------------------------------------------------------
// One du‘a
// ---------------------------------------------------------------------------

const TIMES = 2; // how often it is said aloud before its lantern lights

const DuaPage = ({ dua, place, progress, memory, onSaid, onLearn, next, onNext }: { dua: Dua; place: PlaceId; next?: Stop; onNext: () => void; onSaid: () => void; onLearn: () => void } & Pick<Tools, 'progress' | 'memory'>) => {
  const [said, setSaid] = useState(0);
  const lit = isRead(dua, progress);
  const just = said >= TIMES; // its lantern was lit a moment ago
  const others = [dua.place, ...(dua.also ?? [])].filter((p) => p !== place).map((p) => placeOf(p).title.toLowerCase());
  const known = dua.lines.filter((_, i) => memory[`${dua.id}:${i}`]).length;
  const { source } = dua.lines[0];
  const say = () => {
    setSaid(said + 1);
    if (said + 1 === TIMES) onSaid();
  };
  return (
    <div className="space-y-5">
      <Confetti burst={just ? 1 : 0} />
      <div className="space-y-2 text-center">
        <h3 className="font-marcellus text-3xl leading-tight text-emerald-950">{dua.title}</h3>
        {(dua.tag || others.length > 0) && (
          <p className="flex flex-wrap justify-center gap-2 text-sm font-bold">
            {dua.tag && <span className="rounded-full bg-indigo-100 px-3 py-1 text-indigo-950">{dua.tag}</span>}
            {others.map((t) => <span key={t} className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-950">Also {t}</span>)}
          </p>
        )}
        <p className="mx-auto max-w-xl text-lg text-slate-800">{dua.story}</p>
      </div>
      <ListenAll id={dua.id} lines={dua.lines} />
      <ol className="divide-y-2 divide-amber-100">
        {dua.lines.map((line) => (
          <li key={line.audio}>
            <Reading line={line} className="flex items-center gap-3 py-3">
              {dua.lines.length > 1 && <Listen small line={line} />}
              <div className="min-w-0 flex-1 text-center">
                {line.times && <p className="mb-1"><span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-sm font-extrabold text-amber-950"><Repeat aria-hidden className="h-4 w-4" />Say it {line.times} times</span></p>}
                <Arabic>{line.ar}</Arabic>
                <Sound>{line.tr}</Sound>
                <p className="text-slate-900">{line.en}</p>
                {dua.lines.length === 1 && <div className="pt-3"><Listen line={line} /></div>}
              </div>
            </Reading>
          </li>
        ))}
      </ol>
      {dua.note && <p className="rounded-2xl bg-sky-50 px-4 py-3 text-sky-950">{dua.note}</p>}
      <p className="text-center text-sm text-slate-600">{source}</p>

      <div className="overflow-hidden rounded-3xl border-[3px] border-amber-300 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 text-center text-white">
        {lit ? (
          <div role="status" className={just ? 'motion-safe:animate-pop' : ''}>
            {just && <div className="relative h-48 overflow-hidden sm:h-64"><LanternGarden lit={lanternsOf(progress)} fresh={DUAS.indexOf(dua)} /></div>}
            <p className="flex items-center justify-center gap-3 px-4 pt-4 font-marcellus text-2xl"><SmallLantern on />{just ? 'Masha’Allah! You lit its lantern.' : 'This lantern is lit.'}</p>
            {just && <p className="font-bold text-amber-200">{duasRead(progress)} of {DUAS.length} lanterns</p>}
            <div className="flex flex-wrap justify-center gap-3 p-4 pb-5">
              {next && <Button size="lg" className={GOLD} onClick={onNext}>Next du‘a<ArrowRight className="ml-2 h-5 w-5" /></Button>}
              <Button size="lg" variant="ghost" className="h-14 rounded-full border-2 border-amber-300 px-6 text-base font-bold text-white hover:bg-white/15 hover:text-white" onClick={onLearn}>
                <BookHeart aria-hidden className="mr-2 h-5 w-5" />{known ? `By heart: ${known} of ${dua.lines.length}` : 'Learn it by heart'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-5">
            <p className="font-bold text-amber-200">Listen first. Then say it aloud two times, and its lantern lights.</p>
            <Button size="lg" className={`mt-3 ${GOLD}`} onClick={say}>I said it aloud ({said} of {TIMES})</Button>
          </div>
        )}
      </div>
    </div>
  );
};

/** One moment of the salah: what we say there already, and its du‘as one at a time. */
const PlacePage = ({ place, tools }: { place: Place; tools: Tools }) => {
  const { progress, memory, text, onGame, mark, open } = tools;
  const duas = duasOf(place.id);
  const at = Math.max(0, duas.findIndex((d) => d.id === (text ?? duas.find((x) => !isRead(x, progress))?.id)));
  const [first] = useState(at); // stays on this du‘a when its lantern lights
  const dua = duas[text ? at : first];
  const next = dua && nextDua(progress, { place: place.id, dua });
  const goTo = ({ place: p, dua: d }: Stop) => open({ ...HERE, play: p, text: d.id });

  // The page opens at its top. A du‘a that was chosen comes to the top itself.
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!text) return;
    const frame = requestAnimationFrame(() => card.current?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [text, place.id]);

  const n = PLACES.indexOf(place);
  const beside = (i: number) => PLACES[i] && { title: PLACES[i].title, go: () => open({ ...HERE, play: PLACES[i].id }) };
  const [before, after] = [beside(n - 1), beside(n + 1)];
  return (
    <CoursePanel
      icon={<StarMedal size="h-20 w-20"><PostureMark posture={place.posture} className="h-8 w-8" /></StarMedal>}
      title={place.title}
      below={<p className="mx-auto mt-1 max-w-lg text-white/90">{place.how}</p>}
    >
      <div className="space-y-6 p-4 md:p-8">
        {place.known && <Known place={place} open={open} />}
        {dua && (
          <div ref={card} className="scroll-mt-24 space-y-5">
            {duas.length > 1 && (
              <nav aria-label="The du‘as of this place" className="flex flex-wrap justify-center gap-2">
                {duas.map((d, i) => {
                  const on = isRead(d, progress);
                  return (
                    <button key={d.id} type="button" aria-current={d === dua ? 'true' : undefined} aria-label={`Du‘a ${i + 1}: ${d.title}${on ? ', its lantern is lit' : ''}`} onClick={() => goTo({ place: place.id, dua: d })} className={`flex h-12 items-center gap-1.5 rounded-full border-2 px-3 font-extrabold ${on ? 'border-amber-500 bg-amber-100 text-amber-950' : 'border-emerald-200 bg-white text-emerald-900'} ${d === dua ? 'ring-[3px] ring-emerald-700' : ''}`}>
                      <SmallLantern on={on} />{i + 1}
                    </button>
                  );
                })}
              </nav>
            )}
            <DuaPage
              key={dua.id}
              dua={dua}
              place={place.id}
              progress={progress}
              memory={memory}
              next={next}
              onNext={() => next && goTo(next)}
              onSaid={() => { onGame(readKey(dua.id), 1); mark('lines'); }}
              onLearn={() => open({ topic: 'sunan', part: 'memorise', text: dua.id })}
            />
          </div>
        )}
      </div>
      <nav aria-label="Before and after" className="flex items-stretch justify-between gap-3 border-t-2 border-amber-200 bg-amber-50 p-3 sm:p-4">
        {before ? <button type="button" onClick={before.go} className="flex flex-1 items-center gap-2 rounded-2xl p-2 text-left font-bold leading-tight text-emerald-900 hover:bg-amber-100"><ArrowLeft aria-hidden className="h-5 w-5 shrink-0 text-amber-700" /><span><span className="block text-sm font-semibold text-slate-600">Before this</span>{before.title}</span></button> : <span className="flex-1" />}
        {after && <button type="button" onClick={after.go} className="flex flex-1 items-center justify-end gap-2 rounded-2xl p-2 text-right font-bold leading-tight text-emerald-900 hover:bg-amber-100"><span><span className="block text-sm font-semibold text-slate-600">After this</span>{after.title}</span><ArrowRight aria-hidden className="h-5 w-5 shrink-0 text-amber-700" /></button>}
      </nav>
    </CoursePanel>
  );
};

// ---------------------------------------------------------------------------
// The game: where do I say it?
// ---------------------------------------------------------------------------

/** Two places where the same du‘a could be right are never in one question. */
const TOO_CLOSE: PlaceId[][] = [['sujud', 'ayah'], ['sujud', 'last'], ['last', 'after'], ['last', 'salawat'], ['sujud', 'between']];

const whereQuestions = (read: Dua[], seed: string): Question[] => shuffled(read, `${seed}:duas`).slice(0, 8).map((dua) => {
  const mine = [dua.place, ...(dua.also ?? [])];
  const others = PLACES.filter((p) => duasOf(p.id).length && !mine.some((m) => m === p.id || TOO_CLOSE.some((two) => two.includes(m) && two.includes(p.id))));
  const options = [placeOf(dua.place), ...shuffled(others, `${seed}:${dua.id}`).slice(0, 3)];
  return {
    prompt: (
      <>
        {dua.lines.slice(0, 2).map((l) => <Arabic key={l.audio}>{l.ar}</Arabic>)}
        <Sound>{dua.lines.slice(0, 2).map((l) => l.tr).join(', ')}</Sound>
        <div className="mt-3"><Listen line={dua.lines[0]} /></div>
      </>
    ),
    ask: 'Where in the salah did you read this?',
    options: shuffled(options, `${seed}:${dua.id}:mix`).map((p) => ({ id: p.id, en: p.title, mark: p.posture })),
    answer: dua.place,
  };
});

const WhereRound = ({ read, seed, onEnd }: { read: Dua[]; seed: string; onEnd: (mistakes: number) => void }) => {
  const questions = useMemo(() => whereQuestions(read, seed), [read, seed]);
  return <PickGame questions={questions} hint="Not there. Think of the place, and try again." onEnd={onEnd} />;
};

const WhereGame = ({ progress, onStars, onBack }: Pick<Tools, 'progress'> & { onStars: (n: number) => void; onBack: () => void }) => {
  const [read] = useState(() => DUAS.filter((d) => isRead(d, progress))); // chosen once, so nothing changes while it is played
  return <Rounds onStars={onStars} onBack={onBack} backLabel="All the du‘as">{(seed, end) => <WhereRound key={seed} read={read} seed={seed} onEnd={end} />}</Rounds>;
};

// ---------------------------------------------------------------------------
// The whole salah, place by place
// ---------------------------------------------------------------------------

const PlaceRow = ({ place, number, progress, onOpen }: { place: Place; number: number; progress: Tools['progress']; onOpen: () => void }) => {
  const duas = duasOf(place.id);
  const all = duas.length > 0 && duas.every((d) => isRead(d, progress));
  return (
    <li className="relative">
      <button type="button" onClick={onOpen} className={`flex w-full items-center gap-3 rounded-2xl border-[3px] px-3 py-2.5 text-left transition hover:-translate-y-0.5 hover:shadow-md sm:gap-4 sm:px-4 ${all ? 'border-amber-400 bg-emerald-800 text-white' : 'border-emerald-100 bg-white text-slate-900'}`}>
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full font-extrabold ${all ? 'bg-amber-400 text-amber-950' : 'bg-emerald-800 text-white'}`}>{all ? <Check aria-label="All its lanterns are lit" className="h-5 w-5" strokeWidth={3.4} /> : number}</span>
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${all ? 'bg-white/15' : 'bg-emerald-100 text-emerald-900'}`}><PostureMark posture={place.posture} className="h-6 w-6" /></span>
        <span className="min-w-0 flex-1">
          <span className={`block font-marcellus text-xl leading-tight sm:text-2xl ${all ? '' : 'text-emerald-950'}`}>{place.title}</span>
          {duas.length
            ? <span className="mt-1 flex flex-wrap gap-1">{duas.map((d) => <SmallLantern key={d.id} on={isRead(d, progress)} />)}<span className="sr-only">{duas.filter((d) => isRead(d, progress)).length} of {duas.length} lanterns are lit</span></span>
            : <span className="block text-sm font-semibold text-slate-600">You know this</span>}
        </span>
        <ChevronRight aria-hidden className={`h-6 w-6 shrink-0 ${all ? 'text-amber-300' : 'text-amber-600'}`} />
      </button>
    </li>
  );
};

const SOMETIMES = PLACES.findIndex((p) => p.id === 'ayah'); // from here on, places that are not in every salah

const PlaceList = ({ progress, open }: Pick<Tools, 'progress' | 'open'>) => {
  const lit = lanternsOf(progress);
  const read = duasRead(progress);
  const next = nextDua(progress);
  const rows = (from: number, to?: number) => (
    <ol className="space-y-2.5">
      {PLACES.slice(from, to).map((p, i) => <PlaceRow key={p.id} place={p} number={from + i + 1} progress={progress} onOpen={() => open({ ...HERE, play: p.id })} />)}
    </ol>
  );
  return (
    <section className="overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] shadow-xl">
      <header className="bg-emerald-950 text-center text-white">
        <div className="relative h-56 overflow-hidden sm:h-72 md:h-80"><LanternGarden lit={lit} /></div>
        <div className="relative px-5 pb-6 pt-4">
          <span aria-hidden className="orc-pattern absolute inset-0" />
          <div className="relative">
            <p dir="rtl" lang="ar" className="font-arabic text-2xl leading-[1.7] text-amber-200">أَدْعِيَةُ الصَّلَاة</p>
            <h2 className="font-marcellus text-3xl md:text-4xl">All the du‘as of the salah</h2>
            <p className="mt-1 text-lg font-bold text-amber-200">{read === lit.length ? 'All 40 lanterns are lit, masha’Allah!' : `${read} of ${lit.length} lanterns are lit`}</p>
          </div>
        </div>
      </header>
      <div className="space-y-6 p-4 md:p-8">
        <div className="space-y-4 text-center">
          <p className="mx-auto max-w-xl text-lg text-slate-800">These are more words that the Prophet ﷺ taught us for the salah, from the opening takbir until after the salam. You do not have to know them all. Say a du‘a aloud and its lantern lights. Then choose one for your own salah.</p>
          {next && <Button size="lg" className={GOLD} onClick={() => open({ ...HERE, play: next.place, text: next.dua.id })}>{read ? 'Light the next lantern' : 'Light my first lantern'}<ArrowRight className="ml-2 h-5 w-5" /></Button>}
        </div>
        {rows(0, SOMETIMES)}
        <div className="space-y-3">
          <h3 className="font-marcellus text-2xl text-emerald-950">Only sometimes</h3>
          {rows(SOMETIMES)}
        </div>
        <button type="button" disabled={read < WHERE_OPENS} onClick={() => open({ ...HERE, play: 'where' })} className="flex w-full items-center gap-4 rounded-3xl bg-gradient-to-r from-sky-950 to-sky-800 p-4 text-left text-white shadow-md transition enabled:hover:-translate-y-0.5 disabled:from-slate-600 disabled:to-slate-500 md:p-5">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-amber-400 text-sky-950"><MapPin aria-hidden className="h-7 w-7" /></span>
          <span className="flex-1"><span className="block font-marcellus text-2xl">Where do I say it?</span><span className="block text-sm">{read < WHERE_OPENS ? `This game opens when ${WHERE_OPENS} lanterns are lit.` : 'A game with the du‘as you have read.'}</span></span>
          <Stars count={progress.games[WHERE_ID] ?? 0} size="h-5 w-5" />
        </button>
        <button type="button" onClick={() => printChart(HERE.topic)} className="mx-auto flex items-center gap-2 text-sm font-bold text-emerald-800 underline underline-offset-4"><Printer aria-hidden className="h-4 w-4" />Print a chart with lanterns to colour</button>
      </div>
    </section>
  );
};

const Duas = (tools: Tools) => {
  const { progress, play, text, tabs, onGame, mark, open, home } = tools;
  const chosen = play ? undefined : DUAS.find((d) => d.id === text);
  const place = PLACES.find((p) => p.id === (chosen?.place ?? play));
  const list = () => open(HERE);
  let page: ReactNode;
  if (place) page = <PlacePage key={place.id} place={place} tools={tools} />;
  else if (play === 'where' && duasRead(progress) >= WHERE_OPENS) {
    page = (
      <CoursePanel title="Where do I say it?" above="The du‘as you have read">
        <div className="p-5 md:p-8"><WhereGame progress={progress} onStars={(n) => { onGame(WHERE_ID, n); mark('lines'); }} onBack={list} /></div>
      </CoursePanel>
    );
  }
  return (
    <article className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <BackButton onClick={page ? list : home}>{page ? 'All the du‘as' : 'The course'}</BackButton>
        {page && <SoundSwitch />}
      </div>
      {!page && tabs}
      {page ?? <PlaceList progress={progress} open={open} />}
      <p className="text-center text-sm text-muted-foreground">Say each du‘a to your teacher too, so they can check how you say it.</p>
    </article>
  );
};

export default Duas;
