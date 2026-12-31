import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, Headphones, Info, MapPin, Printer, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { startOf, type Passage, type PassageItem } from '@/content/course-passages';
import type { Topic } from '@/content/course-topics';
import { printChart, printSheet } from '@/lib/course/print';
import { ArabicLine, AyahHint, Words } from './Ayah';
import { ClosedNote } from './Closed';
import { StarMedal } from './CourseArt';
import { linesOf, textsOf, type CourseBook } from './courseBook';
import type { Closed } from './CourseFrame';
import { BackButton, CoursePanel, GoldBar } from './CoursePanel';
import { Confetti, GamePlayer, Stars } from './games';
import { ACTIVITIES, WHEN_ID, activitiesFor, beadKey, blanksFor, starKey, starsFor, whenGame, type Activity } from './heartActivities';
import { GoldenBeads, LinePicker, MatchMeaning, PutInOrder, Rounds, SayToSomeone, VanishingWords, WhatNext } from './HeartGames';
import { LearnLine, TestMe } from './HeartLearn';
import MoreBand from './MoreBand';
import { LinePhoto } from './LinePhoto';
import { Listen, ListenAll, Reading } from './Listen';
import { Sound, SoundSwitch } from './Sounds';
import type { GameProgress } from './useCourseProgress';
import { isDue, type Memory } from './useMemory';

interface Props {
  book: CourseBook;
  topic?: Topic; // only this topic's texts; every text when left out
  text?: Passage;
  play?: string; // an activity, or 'review' or 'when'
  tabs?: React.ReactNode;
  progress: GameProgress;
  memory: Memory;
  closed: Closed;
  onLearned: (id: string) => void;
  onRecalled: (id: string) => void;
  onGame: (id: string, stars: number) => void;
  onPractised: () => void; // something was finished, for “Do these three today”
  onOpen: (to: { text?: string; play?: string }) => void;
  onMore: (text?: string) => void; // to the page of the texts that nobody has to know, or to one of them there
  onHome: () => void;
}

const isActivity = (play?: string): play is Activity => Boolean(play && play in ACTIVITIES);

// ---------------------------------------------------------------------------
// The list of texts
// ---------------------------------------------------------------------------

/** ‘after’ is the topic that has to be finished before this text opens. */
const TextCard = ({ passage, after, memory, onOpen }: { passage: Passage; after?: Topic; memory: Memory; onOpen: () => void }) => {
  const known = passage.items.filter((i) => memory[i.id]).length;
  const all = known === passage.items.length;
  return (
    <button type="button" onClick={onOpen} className={`flex h-full w-full flex-col rounded-3xl border-[3px] p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${after ? 'border-dashed border-slate-300 bg-slate-50' : all ? 'border-amber-400 bg-white' : 'border-emerald-100 bg-white'}`}>
      <span className="flex items-start justify-between gap-2">
        <span>
          <span className="block font-marcellus text-xl leading-tight text-emerald-950">{passage.title}</span>
          <span className="block text-sm text-slate-700">{passage.when}</span>
        </span>
        {all && <StarMedal size="h-10 w-10"><Check className="h-4 w-4" strokeWidth={4} /></StarMedal>}
      </span>
      <span dir="rtl" lang="ar" className="my-2 block text-right font-arabic text-2xl leading-[1.9] text-emerald-800">{startOf(passage)}</span>
      <span className="mt-auto block">
        {after ? <ClosedNote after={after} /> : (
          <>
            <span className="block h-2 overflow-hidden rounded-full bg-emerald-100"><span className="block h-full rounded-full bg-amber-400" style={{ width: `${(known / passage.items.length) * 100}%` }} /></span>
            <span className="mt-1 block text-sm font-semibold text-slate-700">{known} of {passage.items.length} {passage.items.length === 1 ? 'line' : 'lines'} by heart</span>
          </>
        )}
      </span>
    </button>
  );
};

/** “When do we say it?” is about the words of salah, so it opens with that topic. */
const whenIsOpen = (book: CourseBook, closed: Closed) => {
  const words = book.topics.find((t) => t.id === 'words-of-salah');
  return Boolean(words && !closed.topic(words));
};

const TextList = ({ book, topic, progress, memory, closed, onOpen, onMore }: Pick<Props, 'book' | 'topic' | 'progress' | 'memory' | 'closed' | 'onOpen' | 'onMore'>) => {
  const texts = topic ? book.passages.filter((p) => p.topic === topic.id) : book.passages;
  const items = topic ? texts.flatMap((p) => p.items) : linesOf(book);
  const known = items.filter((i) => memory[i.id]).length;
  const due = textsOf(book).filter((p) => !topic || p.topic === topic.id).flatMap((p) => p.items).filter((i) => isDue(memory[i.id])).length;
  const more = book.more && !closed.text(book.more.passages[0]) && (!topic || book.more.near.includes(topic.id)) ? book.more : undefined;
  const mine = more && (!topic || topic.id === more.topic) ? more.passages.filter((p) => p.items.some((i) => memory[i.id])) : []; // the ones this student has begun to learn
  const next = texts.find((p) => !closed.text(p) && p.items.some((i) => !memory[i.id]));
  const isSalah = book.id === 'salah';
  const hasWords = whenIsOpen(book, closed) && (!topic || ['words-of-salah', 'standing'].includes(topic.id));
  return (
    <CoursePanel
      above={topic?.title}
      arabic={topic ? undefined : book.byHeart}
      title="Learn it by heart"
      below={<GoldBar value={known} total={items.length}>{known} of {items.length} lines by heart</GoldBar>}
    >
      <div className="space-y-8 p-5 md:p-8">
        <div className="flex flex-wrap justify-center gap-3">
          {due > 0 && <Button size="lg" className="rounded-full bg-amber-400 font-bold text-amber-950 hover:bg-amber-300" onClick={() => onOpen({ play: 'review' })}><RotateCcw className="mr-2 h-5 w-5" />Review {due} {due === 1 ? 'line' : 'lines'} today</Button>}
          {next && <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={() => onOpen({ text: next.id, play: 'steps' })}>Learn a new line<ArrowRight className="ml-2 h-5 w-5" /></Button>}
          {isSalah && (
            <>
              <Button size="lg" variant="outline" className="rounded-full" asChild><Link to="/listen"><Headphones className="mr-2 h-5 w-5" />Listen to the whole salah</Link></Button>
              <Button size="lg" variant="outline" className="rounded-full" onClick={() => printChart(topic?.id)}><Printer className="mr-2 h-5 w-5" />Print my chart</Button>
            </>
          )}
        </div>
        {(topic ? [topic] : book.shelves).map((t) => (topic || texts.some((p) => p.topic === t.id)) && (
          <section key={t.id} aria-label={t.title} className="space-y-3">
            {!topic && <h3 className="font-marcellus text-2xl text-emerald-950">{t.title}</h3>}
            <ul className="grid gap-3 sm:grid-cols-2">
              {texts.filter((p) => p.topic === t.id).map((p) => <li key={p.id}><TextCard passage={p} after={closed.text(p)} memory={memory} onOpen={() => onOpen({ text: p.id })} /></li>)}
            </ul>
          </section>
        ))}
        {mine.length > 0 && (
          <section aria-label="My du‘as" className="space-y-3">
            <h3 className="font-marcellus text-2xl text-emerald-950">My du‘as</h3>
            <ul className="grid gap-3 sm:grid-cols-2">{mine.map((p) => <li key={p.id}><TextCard passage={p} memory={memory} onOpen={() => onOpen({ text: p.id })} /></li>)}</ul>
          </section>
        )}
        {more && <MoreBand progress={progress} onOpen={() => onMore()} />}
        {hasWords && (
          <button type="button" onClick={() => onOpen({ play: 'when' })} className="flex w-full items-center gap-4 rounded-3xl bg-gradient-to-r from-sky-950 to-sky-800 p-4 text-left text-white shadow-md transition hover:-translate-y-0.5 md:p-5">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-amber-400 text-sky-950"><MapPin className="h-7 w-7" /></span>
            <span className="flex-1"><span className="block font-marcellus text-2xl">When do we say it?</span><span className="block text-sm">Match the words to their place in the salah.</span></span>
            <Stars count={progress.games[WHEN_ID] ?? 0} size="h-5 w-5" />
          </button>
        )}
      </div>
    </CoursePanel>
  );
};

// ---------------------------------------------------------------------------
// One text, and all the ways to learn it
// ---------------------------------------------------------------------------

const SHOWN = 4;

const FullText = ({ passage, memory }: { passage: Passage; memory: Memory }) => {
  const { source } = passage.items[0].line;
  const oneSource = passage.items.length > 1 && passage.items.every((i) => i.line.source === source); // then it stands once, under the last line
  const [all, setAll] = useState(passage.items.length <= SHOWN + 1);
  const alone = passage.items.length === 1 ? passage.items[0].whole : undefined;
  return (
    <div className="space-y-4">
      <ListenAll id={passage.id} lines={passage.items.slice(0, all ? undefined : SHOWN).map((i) => i.whole)} />
      <ol className="divide-y-2 divide-amber-100">
        {passage.items.slice(0, all ? undefined : SHOWN).map((item, i) => (
          <li key={item.id}>
            <Reading line={item.whole} className={`flex gap-3 py-3 ${item.line.photo ? 'items-center' : ''}`}>
              {passage.items.length > 1 && (
                <span className="flex shrink-0 flex-col items-center gap-2">
                  <span className={`mt-2 grid h-8 w-8 place-items-center rounded-full text-sm font-extrabold ${memory[item.id] ? 'bg-amber-400 text-amber-950' : 'bg-emerald-100 text-emerald-950'}`}>
                    {memory[item.id] ? <Check className="h-4 w-4" strokeWidth={4} aria-label={`Line ${i + 1}, by heart`} /> : i + 1}
                  </span>
                  <Listen small line={item.whole} />
                </span>
              )}
              <LinePhoto line={item.line} className="w-20 shrink-0 sm:w-28" medal="" />
              <div className="min-w-0 flex-1 text-center">
                <ArabicLine line={item.whole} tap size="!text-[1.7rem] md:!text-3xl md:!leading-[2]" />
                <Sound><Words line={item.whole} of="tr" /></Sound>
                <p className="text-slate-800"><Words line={item.whole} of="en" /></p>
                {!oneSource && <p className="text-xs text-slate-600">{item.line.source}</p>}
                {alone && !alone.parts && <div className="mt-3"><Listen line={alone} /></div>}
              </div>
            </Reading>
          </li>
        ))}
      </ol>
      {oneSource && <p className="text-center text-xs text-slate-600">{source}</p>}
      {alone && <AyahHint line={alone} className="text-center" />}
      {!all && <Button variant="outline" className="mx-auto flex rounded-full" onClick={() => setAll(true)}>Show all {passage.items.length} lines<ChevronDown className="ml-1.5 h-4 w-4" /></Button>}
    </div>
  );
};

const GROUPS = [
  { key: 'learn', title: 'Learn it' },
  { key: 'play', title: 'Play with it' },
  { key: 'say', title: 'Say it by heart' },
] as const;

const TextPage = ({ book, passage, progress, memory, onOpen }: { passage: Passage } & Pick<Props, 'book' | 'progress' | 'memory' | 'onOpen'>) => {
  const ways = activitiesFor(passage);
  const known = passage.items.filter((i) => memory[i.id]).length;
  return (
    <CoursePanel above={passage.when} title={passage.title} below={<GoldBar value={known} total={passage.items.length}>{known} of {passage.items.length} {passage.items.length === 1 ? 'line' : 'lines'} by heart</GoldBar>}>
      <div className="space-y-8 p-5 md:p-8">
        <FullText key={passage.id} passage={passage} memory={memory} />
        {GROUPS.map(({ key, title }, g) => (
          <section key={key} aria-label={title} className="space-y-3">
            <h3 className="flex items-center gap-3 font-marcellus text-2xl text-emerald-950"><StarMedal size="h-11 w-11"><b>{g + 1}</b></StarMedal>{title}</h3>
            <ul className="grid gap-3 sm:grid-cols-2">
              {ways[key].map((a) => {
                const { title: name, text, icon: Icon, colour } = ACTIVITIES[a];
                const stars = starsFor(passage, a, progress, memory);
                return (
                  <li key={a}>
                    <button type="button" onClick={() => onOpen({ text: passage.id, play: a })} className={`flex h-full w-full items-center gap-3 rounded-3xl border-[3px] bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${stars === 3 ? 'border-amber-400' : 'border-emerald-100'}`}>
                      <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white ${colour}`}><Icon className="h-7 w-7" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-lg font-extrabold leading-tight text-slate-900">{name}</span>
                        <span className="block text-sm text-slate-700">{text}</span>
                        <Stars count={stars} size="h-4 w-4" />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <button type="button" onClick={() => printSheet(passage, book)} className="mx-auto flex items-center gap-2 text-sm font-bold text-emerald-800 underline underline-offset-4"><Printer className="h-4 w-4" />Print a practice sheet for this text</button>
      </div>
    </CoursePanel>
  );
};

// ---------------------------------------------------------------------------
// Playing one activity
// ---------------------------------------------------------------------------

const StepByStep = ({ passage, memory, onLearned, onBack }: { passage: Passage; memory: Memory; onLearned: (id: string) => void; onBack: () => void }) => {
  const { items } = passage;
  const known = (i: PassageItem) => Boolean(memory[i.id]);
  const [at, setAt] = useState(() => Math.max(0, items.findIndex((i) => !known(i))));
  const [finished, setFinished] = useState(false);
  const open = (n: number) => { setAt(n); setFinished(false); };
  const next = items.findIndex((i, n) => n !== at && !known(i));
  return (
    <div className="space-y-6">
      <LinePicker items={items} at={at} isDone={known} onPick={open} />
      {finished ? (
        <div className="space-y-4 py-6 text-center motion-safe:animate-pop">
          <Confetti burst={at + 1} />
          <p className="text-2xl font-extrabold text-emerald-800">Masha’Allah! You can say this line from memory.</p>
          <p className="text-slate-700">It will come back tomorrow, so you never lose it.</p>
          {next >= 0
            ? <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={() => open(next)}>Learn the next line<ArrowRight className="ml-2 h-5 w-5" /></Button>
            : <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={onBack}>More ways to practise<ArrowRight className="ml-2 h-5 w-5" /></Button>}
        </div>
      ) : (
        <LearnLine key={items[at].id} item={items[at]} onClose={onBack} onLearned={() => { onLearned(items[at].id); setFinished(true); }} />
      )}
    </div>
  );
};

const MissingWord = ({ passage, onStars, onBack }: { passage: Passage; onStars: (n: number) => void; onBack: () => void }) => {
  const [seed, setSeed] = useState(() => `${Date.now()}`);
  const game = useMemo(() => ({
    id: starKey(passage, 'missing'), kind: 'blanks' as const, module: 'topics', title: ACTIVITIES.missing.title, intro: ACTIVITIES.missing.text, items: blanksFor(passage, seed),
  }), [passage, seed]);
  return <GamePlayer game={game} onResult={onStars} onBack={onBack} backLabel="More ways to practise" onAgain={() => setSeed(`${Date.now()}`)} />;
};

const WhenGame = ({ onStars, onBack }: { onStars: (n: number) => void; onBack: () => void }) => {
  const [seed, setSeed] = useState(() => `${Date.now()}`);
  const game = useMemo(() => whenGame(seed), [seed]);
  return <GamePlayer game={game} onResult={onStars} onBack={onBack} backLabel="Back to the texts" onAgain={() => setSeed(`${Date.now()}`)} />;
};

const Review = ({ book, topic, memory, onRecalled, onLearned, onPractised, onBack }: Props & { onBack: () => void }) => {
  // Chosen once, so a line does not leave the list the moment it is answered.
  const [items] = useState(() => textsOf(book).filter((p) => !topic || p.topic === topic.id).flatMap((p) => p.items).filter((i) => isDue(memory[i.id])));
  if (!items.length) return <p className="py-6 text-center text-lg font-bold text-emerald-800">Nothing to review today. Come back tomorrow, or learn a new line.</p>;
  return <TestMe items={items} onKnew={onRecalled} onForgot={onLearned} onFinish={() => { onPractised(); onBack(); }} onClose={onBack} />;
};

const LearnByHeart = (props: Props) => {
  const { book, topic, text, play, tabs, progress, memory, closed, onLearned, onRecalled, onGame, onPractised, onOpen, onMore, onHome } = props;
  const extra = text && book.more?.passages.includes(text) ? book.more : undefined; // a text that nobody has to know
  const important = (text ? book.topics.find((t) => t.id === text.topic) : topic)?.important;
  const learned = (id: string) => { onLearned(id); onPractised(); };
  const toText = () => onOpen(text ? { text: text.id } : {});

  const activity = (passage: Passage, a: Activity) => {
    const stars = (n: number) => { onGame(starKey(passage, a), n); onPractised(); };
    switch (a) {
      case 'steps':
        return <StepByStep passage={passage} memory={memory} onLearned={learned} onBack={toText} />;
      case 'beads':
        return <GoldenBeads passage={passage} isGold={(i) => beadKey(i) in progress.games} onGold={(i) => { onGame(beadKey(i), 1); onPractised(); }} onBack={toText} />;
      case 'next':
        return <Rounds onStars={stars} onBack={toText}>{(seed, end) => <WhatNext key={seed} passage={passage} others={(extra ?? book).passages} seed={seed} onEnd={end} />}</Rounds>;
      case 'order':
        return <Rounds onStars={stars} onBack={toText}>{(seed, end) => <PutInOrder key={seed} passage={passage} seed={seed} onEnd={end} />}</Rounds>;
      case 'meaning':
        return <Rounds onStars={stars} onBack={toText}>{(seed, end) => <MatchMeaning key={seed} passage={passage} seed={seed} onEnd={end} />}</Rounds>;
      case 'missing':
        return <MissingWord passage={passage} onStars={stars} onBack={toText} />;
      case 'vanish':
        return <VanishingWords passage={passage} onStars={stars} onBack={toText} />;
      case 'say':
        return (
          <SayToSomeone
            passage={passage}
            onBack={toText}
            onPractise={() => onOpen({ text: passage.id, play: 'beads' })}
            onSaid={(n, needHelp) => {
              stars(n);
              passage.items.forEach(({ id }) => {
                if (!needHelp.includes(id)) (memory[id] ? onRecalled : onLearned)(id);
                else if (memory[id]) onLearned(id); // known before, so it comes back tomorrow
              });
            }}
          />
        );
    }
  };

  const page = () => {
    if (play === 'review') {
      return (
        <CoursePanel title="Say your lines" above="So you never lose them">
          <div className="p-5 md:p-8"><Review {...props} onBack={toText} /></div>
        </CoursePanel>
      );
    }
    if (play === 'when' && whenIsOpen(book, closed)) {
      return (
        <CoursePanel title="When do we say it?" above="Match the words to their place in the salah">
          <div className="p-5 md:p-8"><WhenGame onStars={(n) => { onGame(WHEN_ID, n); onPractised(); }} onBack={toText} /></div>
        </CoursePanel>
      );
    }
    if (text && isActivity(play) && Object.values(activitiesFor(text)).flat().includes(play)) {
      return (
        <CoursePanel title={ACTIVITIES[play].title} above={text.title}>
          <div key={`${text.id}-${play}`} className="p-5 md:p-8">{activity(text, play)}</div>
        </CoursePanel>
      );
    }
    if (text) return <TextPage book={book} passage={text} progress={progress} memory={memory} onOpen={onOpen} />;
    return <TextList book={book} topic={topic} progress={progress} memory={memory} closed={closed} onOpen={onOpen} onMore={onMore} />;
  };

  return (
    <article className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {text && play ? <BackButton onClick={toText}>{text.title}</BackButton>
          : extra ? <BackButton onClick={() => onMore(text!.id)}>{extra.title}</BackButton>
          : text || play ? <BackButton onClick={() => onOpen({})}>{topic ? 'Learn by heart' : 'All the texts'}</BackButton>
          : <BackButton onClick={onHome}>The course</BackButton>}
        <SoundSwitch />
      </div>
      {!text && !play && tabs}
      {important && <p className="flex gap-2 rounded-2xl bg-sky-50 px-5 py-3 text-sm text-sky-950"><Info className="h-5 w-5 shrink-0 text-sky-700" /><span><b>Important note:</b> {important}</span></p>}
      {page()}
      <p className="text-center text-sm text-muted-foreground">Say each line to your teacher too, so they can check how you say it.</p>
    </article>
  );
};

export default LearnByHeart;
