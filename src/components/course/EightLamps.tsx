import { Flame } from 'lucide-react';
import { DUA, DUA_CHOICES, DUA_TITLE, EIGHT_GATES } from '@/content/wudu-course';
import { Arabic } from './HiddenLine';
import { Proof } from './PictureLesson';
import SayTheParts, { type PartsToSay } from './SayTheParts';
import { LampArch } from './WuduScenes';

// Eight parts of the du‘a, eight lamps. The student says a part, and its lamp lights up.

const Lamps = ({ lit, now }: { lit: number[]; now?: number }) => (
  <ol className="grid grid-cols-4 gap-x-3 gap-y-3 rounded-3xl border-[3px] border-amber-300 bg-gradient-to-b from-[#04222f] to-[#0a4f63] p-3 sm:grid-cols-8 sm:gap-2.5 sm:p-4">
    {DUA.map((d, i) => (
      <li key={d.audio} aria-label={`Lamp ${i + 1}${lit.includes(i) ? ', lit' : ''}`} aria-current={i === now ? 'step' : undefined} className="mx-auto w-full max-w-[4.6rem]"><LampArch lit={lit.includes(i)} now={i === now}>{i + 1}</LampArch></li>
    ))}
  </ol>
);

const LAMPS: PartsToSay = {
  title: 'Light the eight lamps',
  arabic: DUA_TITLE,
  below: 'Say each part of the du‘a, and its lamp lights up.',
  lines: DUA,
  choices: DUA_CHOICES,
  ways: [['Listen and say', 'Hear each part, then say it'], ['What comes next?', 'Pick the part that follows'], ['From my heart', 'Say it with nothing to read']],
  prizes: (lit, now) => <Lamps lit={lit} now={now} />,
  saidIcon: Flame,
  ask: (at) => (
    <>
      {at > 0
        ? <div className="rounded-3xl bg-emerald-50 px-4 py-2"><Arabic>{DUA[at - 1].ar}</Arabic></div>
        : <p className="text-lg font-semibold text-slate-800">The du‘a after wudu begins with…</p>}
      <p className="font-marcellus text-2xl text-emerald-950">{at ? 'What comes next?' : 'Which one?'}</p>
    </>
  ),
  hint: 'Not that one. Say it from the beginning, and listen for what follows.',
  part: (n) => `part ${n}`,
  done: 'Masha’Allah! All eight lamps are lit.',
  missed: (n) => `You tried ${n} other ${n === 1 ? 'part' : 'parts'} on the way. Say the whole du‘a once more.`,
  end: (
    <>
      <Proof line={EIGHT_GATES} />
      <p className="rounded-2xl bg-sky-50 px-4 py-3 text-sm text-sky-950">Our lamps are only a picture to help us remember. Jannah is far more beautiful than anything we can draw.</p>
    </>
  ),
  again: 'Light them again',
};

const EightLamps = (props: { stars: number; onStars: (n: number) => void; onHeart: () => void; onHome: () => void }) => <SayTheParts say={LAMPS} {...props} />;

export default EightLamps;
