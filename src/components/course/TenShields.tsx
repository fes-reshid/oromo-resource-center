import { ShieldCheck } from 'lucide-react';
import { NOTE, TEN, TEN_CHOICES } from '@/content/islam-course';
import { GoldShield } from './IslamScenes';
import SayTheParts, { type PartsToSay } from './SayTheParts';

// Ten things to know, ten golden shields. The student says a number, and wins its shield.

const Shields = ({ won, now }: { won: number[]; now?: number }) => (
  <ol className="grid grid-cols-5 gap-x-2 gap-y-2.5 rounded-3xl border-[3px] border-amber-300 bg-gradient-to-b from-[#15123f] via-[#3a1c5f] to-[#8c2f62] p-3 sm:gap-x-4 sm:p-5 lg:grid-cols-10 lg:gap-2">
    {TEN.map(({ short }, i) => (
      <li key={short} aria-label={`Shield ${i + 1}${won.includes(i) ? ', won' : ''}`} aria-current={i === now ? 'step' : undefined} className="mx-auto w-full max-w-[5.2rem]"><GoldShield won={won.includes(i)} now={i === now}>{i + 1}</GoldShield></li>
    ))}
  </ol>
);

const SHIELDS: PartsToSay = {
  title: 'Win the ten shields',
  arabic: 'أَحْفَظُ النَّوَاقِض',
  below: 'Say each number of the poster, and win its golden shield.',
  lines: TEN.map((t) => t.line),
  names: TEN.map((t) => t.short),
  choices: TEN_CHOICES,
  ways: [['Read and say', 'Read each number, then say it'], ['Which one is it?', 'Find the right one for each number'], ['From my heart', 'Say it with nothing to read']],
  prizes: (won, now) => <Shields won={won} now={now} />,
  saidIcon: ShieldCheck,
  ask: (at) => <p className="font-marcellus text-3xl text-emerald-950">Which one is number {at + 1}?</p>,
  hint: 'Not that one. Think of the poster, and try again.',
  part: (n) => `number ${n}`,
  done: 'Masha’Allah! You won all ten shields.',
  missed: (n) => `You tried ${n} other ${n === 1 ? 'choice' : 'choices'} on the way. Say all ten once more.`,
  end: <p className="rounded-2xl bg-amber-50 px-4 py-3 text-amber-950 ring-2 ring-amber-200"><b className="block">Always remember</b>{NOTE.en}</p>,
  again: 'Win them again',
};

const TenShields = (props: { stars: number; onStars: (n: number) => void; onHeart: () => void; onHome: () => void }) => <SayTheParts say={SHIELDS} {...props} />;

export default TenShields;
