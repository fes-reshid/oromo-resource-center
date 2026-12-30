import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Heart, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { STORIES } from '@/content/islam-course';
import { BackButton, CoursePanel } from './CoursePanel';
import { Confetti, Stars, shuffled } from './games';
import { IslamPicture } from './IslamArt';
import { GoldShield } from './IslamScenes';

// Ten little stories, one for each number: what would I do? Every answer gets a kind reason, and a story can be tried again.

const starsFor = (wise: number) => (wise === STORIES.length ? 3 : wise >= 8 ? 2 : 1);

const TenStories = ({ stars, onStars, onHome }: { stars: number; onStars: (n: number) => void; onHome: () => void }) => {
  const [round, setRound] = useState(0);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number[]>([]); // the answers of this story, in the order they were tapped
  const [wise, setWise] = useState<boolean[]>([]); // for each finished story: right at the first try
  const top = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const done = at === STORIES.length;
  const story = STORIES[at];
  const order = useMemo(() => shuffled([0, 1, 2], `stories:${round}:${at}`), [round, at]);
  const last = story?.choices[picked[picked.length - 1]];
  const right = Boolean(last?.right);
  const first = wise.filter(Boolean).length;
  useEffect(() => {
    if (moved.current) top.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    moved.current = true;
  }, [at, round]);

  const next = () => {
    const now = [...wise, picked.length === 1];
    setWise(now);
    setPicked([]);
    setAt(at + 1);
    if (now.length === STORIES.length) onStars(starsFor(now.filter(Boolean).length));
  };
  const again = () => { setRound(round + 1); setAt(0); setWise([]); setPicked([]); };

  return (
    <article className="mx-auto max-w-3xl space-y-5">
      {done && <Confetti burst={round + 1} />}
      <BackButton onClick={onHome}>The course</BackButton>
      <div ref={top} className="scroll-mt-28">
        <CoursePanel title="What would I do?" arabic="مَاذَا أَفْعَل؟" below={<p className="mt-1 text-white/90">Ten little stories. Think first, then choose.</p>}>
          <div className="space-y-5 p-4 sm:p-6 md:p-8">
            <ol aria-label="Stories" className="grid grid-cols-10 gap-1 rounded-2xl bg-gradient-to-r from-[#15123f] via-[#3a1c5f] to-[#8c2f62] p-2 sm:gap-2 sm:p-3">
              {STORIES.map(({ story: text }, i) => <li key={text} aria-label={`Story ${i + 1}${i < at ? ', done' : ''}`} aria-current={i === at ? 'step' : undefined} className="mx-auto w-full max-w-[3rem]"><GoldShield won={i < at} now={i === at}><span className="text-xs sm:text-base">{i < at ? <Check className="h-3.5 w-3.5 sm:h-5 sm:w-5" strokeWidth={4} /> : i + 1}</span></GoldShield></li>)}
            </ol>

            {done ? (
              <div className="space-y-5 text-center">
                <Stars count={starsFor(first)} size="h-12 w-12" />
                <h3 className="font-marcellus text-3xl text-emerald-950">{first === STORIES.length ? 'Masha’Allah! Ten wise choices.' : 'Well done! You finished all ten stories.'}</h3>
                <p className="text-lg text-slate-700">{first} of {STORIES.length} were right the first time.{first < STORIES.length && ' Try once more, and read slowly.'}</p>
                <p className="rounded-2xl bg-amber-50 px-4 py-3 text-amber-950 ring-2 ring-amber-200">If one of these stories happens to you, you are not alone. Talk to your parents or your teacher.</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Button size="lg" variant="outline" className="rounded-full" onClick={again}><RotateCcw className="mr-2 h-5 w-5" />Read them again</Button>
                  <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={onHome}>Back to the course</Button>
                </div>
              </div>
            ) : (
              <div key={`${round}-${at}`} className="space-y-4 motion-safe:animate-in motion-safe:fade-in">
                <div className="overflow-hidden rounded-3xl border-[3px] border-amber-300 bg-white shadow-lg sm:flex">
                  <span className="block aspect-[16/9] w-full shrink-0 sm:aspect-auto sm:w-64"><IslamPicture id={story.art} /></span>
                  <p className="p-5 text-xl font-semibold leading-relaxed text-slate-900"><span className="mb-1 block text-sm font-bold text-amber-800">Story {at + 1} of {STORIES.length}</span>{story.story}</p>
                </div>
                <h3 className="text-center font-marcellus text-2xl text-emerald-950">What would you do?</h3>
                <div className="grid gap-2.5">
                  {order.map((i) => {
                    const { text, right: isRight } = story.choices[i];
                    const tried = picked.includes(i);
                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={tried || right}
                        onClick={() => setPicked([...picked, i])}
                        className={`flex items-center gap-3 rounded-2xl border-[3px] px-4 py-3 text-left text-lg font-semibold leading-snug transition ${tried ? (isRight ? 'border-emerald-600 bg-emerald-50 text-emerald-950' : 'border-slate-300 bg-slate-100 text-slate-600') : right ? 'border-slate-200 bg-white text-slate-600' : 'border-amber-300 bg-white text-slate-900 shadow-sm hover:-translate-y-0.5 hover:shadow-md'}`}
                      >
                        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 ${tried && isRight ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-amber-400'}`}>{tried && isRight && <Check aria-hidden className="h-5 w-5" strokeWidth={4} />}</span>
                        {text}
                      </button>
                    );
                  })}
                </div>
                <div role="status">
                  {last && (
                    <div className={`flex items-start gap-3 rounded-2xl p-4 text-lg leading-snug ring-2 motion-safe:animate-in motion-safe:fade-in ${right ? 'bg-emerald-100 text-emerald-950 ring-emerald-300' : 'bg-amber-50 text-amber-950 ring-amber-200'}`}>
                      <Heart aria-hidden className={`mt-0.5 h-6 w-6 shrink-0 ${right ? 'fill-emerald-600 text-emerald-700' : 'text-amber-700'}`} />
                      <p>{last.say}{!right && <b className="mt-1 block">What else could you do?</b>}</p>
                    </div>
                  )}
                </div>
                {right && <div className="text-center"><Button size="lg" className="rounded-full bg-amber-400 font-extrabold text-amber-950 hover:bg-amber-300" onClick={next}>{at + 1 === STORIES.length ? 'See my stars' : 'Next story'}<ArrowRight className="ml-1.5 h-5 w-5" /></Button></div>}
              </div>
            )}
            {!done && stars > 0 && at === 0 && !picked.length && <p className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-700">Your best so far <Stars count={stars} size="h-5 w-5" /></p>}
          </div>
        </CoursePanel>
      </div>
    </article>
  );
};

export default TenStories;
