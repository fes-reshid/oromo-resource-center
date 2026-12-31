// The words of “Make wudu with me”, in English and in Afaan Oromo.
//
// The steps, their Arabic, their English and how many times they are washed come from the Wudu Course (WUDU_STEPS).
// The Oromo of the du‘a is from Hisnul Muslim. The other Oromo was written for this page: an Oromo speaker should read
// it before it is relied on.

import { SCHOOLS, WUDU_STEPS } from './wudu-course';

export type Both = { en: string; om: string };

/** One thing to do: its picture, its name, what to do, and what the button says. */
export interface WalkPart { picture: string; ar: string; tr: string; title: Both; how: Both; press: Both }

/** A step of wudu. Two parts are done one after the other with the same water: mouth and nose, head and ears. */
export interface WalkStep { id: string; times: number; audio?: string; whole: WalkPart; parts: WalkPart[] }

interface Words { press: Both; om: { title: string; how: string }; parts?: WalkPart[] }

const WORDS: Record<string, Words> = {
  niyyah: {
    press: { en: 'I made my intention', om: 'Niyyaa godheera' },
    om: { title: 'Niyyaa godhadhu', how: 'Wuduu kana Rabbiif jettee akka gootu onnee kee keessatti beeki. Sagaleen dubbachuun hin barbaachisu.' },
  },
  bismillah: {
    press: { en: 'I said Bismillah', om: 'Bismillaah jedheera' },
    om: { title: 'Bismillaah jedhi', how: 'Maqaa Rabbiitiin jalqabna.' },
  },
  hands: {
    press: { en: 'Wash hands', om: 'Harka dhiqi' },
    om: { title: 'Harka kee dhiqi', how: 'Harka kee lamaan hanga morma harkaatti dhiqi. Gidduu quba keetiis sukkuumi.' },
  },
  'mouth-nose': {
    press: { en: 'Rinse', om: 'Lulluuqadhu' },
    om: { title: 'Afaaniifi funyaan kee lulluuqadhu', how: 'Harka mirgaatiin bishaan fudhadhu. Afaan kee lulluuqadhu, xiqqoo immoo funyaan keetti ol harkisi; achiin harka bitaatiin alatti baasi.' },
    parts: [
      {
        picture: 'mouth', ar: 'الْمَضْمَضَةُ', tr: 'Al-maḍmaḍah',
        title: { en: 'Rinse your mouth', om: 'Afaan kee lulluuqadhu' },
        how: { en: 'Take water in your right hand. Swirl some of it in your mouth, then spit it out.', om: 'Harka mirgaatiin bishaan fudhadhu. Afaan kee keessa naannessiitii tufi.' },
        press: { en: 'Rinse mouth', om: 'Afaan lulluuqadhu' },
      },
      {
        picture: 'nose', ar: 'الِاسْتِنْشَاقُ', tr: 'Al-istinshāq',
        title: { en: 'Sniff water into your nose', om: 'Funyaan keetti bishaan ol harkisi' },
        how: { en: 'Breathe a little of the same water into your nose, then blow it out with your left hand.', om: 'Bishaanuma sana irraa xiqqoo funyaan keetti ol harkisi. Achiin harka bitaatiin alatti baasi.' },
        press: { en: 'Clean nose', om: 'Funyaan qulqulleessi' },
      },
    ],
  },
  face: {
    press: { en: 'Wash face', om: 'Fuula dhiqi' },
    om: { title: 'Fuula kee dhiqi', how: 'Adda kee irraa hanga areeda keetiitti, gurra tokko irraa hanga gurra kaaniitti dhiqi.' },
  },
  'right-arm': {
    press: { en: 'Wash right arm', om: 'Harka mirgaa dhiqi' },
    om: { title: 'Harka mirgaa dhiqi', how: 'Quba kee irraa hanga ciqilee keetiitti dhiqi. Ciqilees dhiqi.' },
  },
  'left-arm': {
    press: { en: 'Wash left arm', om: 'Harka bitaa dhiqi' },
    om: { title: 'Harka bitaa dhiqi', how: 'Harka bitaas akkasuma, ciqilee wajjin dhiqi.' },
  },
  'head-ears': {
    press: { en: 'Wipe', om: 'Haxaa’i' },
    om: { title: 'Mataafi gurra kee haxaa’i', how: 'Harka jiidhaadhaan mataa kee fuuldura irraa gara duubaatti, achiin deebisii gara fuulduraatti haxaa’i. Sana booda gurra kee haxaa’i.' },
    parts: [
      {
        picture: 'head', ar: 'مَسْحُ الرَّأْسِ', tr: 'Masḥur-ra’s',
        title: { en: 'Wipe your head', om: 'Mataa kee haxaa’i' },
        how: { en: 'With wet hands, wipe from the front of your head to the back, and to the front again.', om: 'Harka jiidhaadhaan mataa kee fuuldura irraa gara duubaatti, achiin deebisii gara fuulduraatti haxaa’i.' },
        press: { en: 'Wipe head', om: 'Mataa haxaa’i' },
      },
      {
        picture: 'ears', ar: 'مَسْحُ الْأُذُنَيْنِ', tr: 'Masḥul-udhunayn',
        title: { en: 'Wipe your ears', om: 'Gurra kee haxaa’i' },
        how: { en: 'With the same wet hands: your first fingers inside your ears, and your thumbs behind them.', om: 'Harkuma jiidhaa sanaan: quba agarsiiftuutiin keessa isaa, quba abbuudduutiin immoo duuba isaa haxaa’i.' },
        press: { en: 'Wipe ears', om: 'Gurra haxaa’i' },
      },
    ],
  },
  'right-foot': {
    press: { en: 'Wash right foot', om: 'Miila mirgaa dhiqi' },
    om: { title: 'Miila mirgaa dhiqi', how: 'Hanga koronyootti dhiqi. Koomeefi gidduu quba miilaas dhiqi.' },
  },
  'left-foot': {
    press: { en: 'Wash left foot', om: 'Miila bitaa dhiqi' },
    om: { title: 'Miila bitaa dhiqi', how: 'Miila bitaas akkasuma dhiqi. Koomee hin dagatin!' },
  },
  dua: {
    press: { en: 'I said the du‘a', om: 'Du’aa’ii jedheera' },
    om: { title: 'Du’aa’ii jedhi', how: 'Du’aa’ii wuduu boodaatiin xumuri.' },
  },
};

export const WALK: WalkStep[] = WUDU_STEPS.map((s) => {
  const { press, om, parts } = WORDS[s.id];
  const whole: WalkPart = { picture: s.art, ar: s.ar, tr: s.tr, title: { en: s.en, om: om.title }, how: { en: s.how, om: om.how }, press };
  return { id: s.id, times: s.times ?? 1, audio: s.audio, whole, parts: parts ?? [whole] };
});

/** The two lines of the du‘a after wudu in Oromo, word for word from Hisnul Muslim. */
export const DUA_OM = [
  'Dhugaan gabbaramaan Rabbii tokkicha hiriyaa hin qabne malee akka hin jirre ragaan baha. Muhammadis gabrichaafi ergamaa Isaa ta’uu ragaan baha.',
  'Yaa Rabbi warra tawbachuu baay’isuufi qulqulleeffannaa baay’isuu irraa nu taasisi.',
];

/** The film of all the steps. from: the second where a step begins, so that a step opens its own part of the film. */
export const WALK_VIDEO = {
  src: '/videos/make-wudu-with-me.mp4',
  poster: '/videos/make-wudu-with-me.jpg',
  captions: { en: '/videos/make-wudu-with-me.en.vtt', om: '/videos/make-wudu-with-me.om.vtt' },
  from: { niyyah: 4, bismillah: 9.8, hands: 15.4, 'mouth-nose': 20.5, face: 31.1, 'right-arm': 35.5, 'left-arm': 43, 'head-ears': 47.3, 'right-foot': 58.7, 'left-foot': 63.8 } as Record<string, number>,
};

/** What the buttons and messages say. */
const EN = {
  course: 'The course',
  stop: 'Stop for now',
  letters: (on: boolean) => `English letters: ${on ? 'on' : 'off'}`,
  lettersShort: (on: boolean) => `Letters: ${on ? 'on' : 'off'}`,
  listen: ['Listen', 'Stop'] as [string, string],
  making: 'Making wudu',
  step: (n: number) => `Step ${n} of ${WALK.length}`,
  steps: 'The steps of wudu',
  done: 'done',
  counts: ['one', 'two', 'three'],
  times: (n: number) => (n === 1 ? 'Once' : `${n} times`),
  washed: (n: number, of: number) => `${n} of ${of}`,
  next: 'Next step',
  before: 'The step before',
  finish: 'Finish my wudu',
  first: 'Finish this step first.',
  well: 'Well done!',
  enough: 'Three is enough. We close the tap and save the water.',
  video: 'Watch video',
  how: 'How does wudu begin?',
  after: (title: string) => `What comes after “${title}”?`,
  notYet: 'Not yet. That one is at another time.',
  look: 'Look for the one with the gold light.',
  title: 'Make wudu with me',
  intro: 'Wudu is the washing before salah. It makes us clean and ready to pray.',
  help: 'How much help do you want?',
  ways: [
    { name: 'With help', text: 'Every step is shown to you' },
    { name: 'What comes next?', text: 'You choose each step, then do it' },
    { name: 'On my own', text: 'Find all eleven steps from memory' },
  ],
  start: 'Start my wudu',
  goOn: (n: number) => `Go on with step ${n}`,
  eleven: 'All eleven steps, from the intention to the du‘a',
  ready: 'Now I am ready for salah',
  complete: 'Your wudu is complete.',
  lessHelp: 'You did every step in order. Next time, try it with less help for more stars.',
  noMistakes: 'All eleven steps from memory, with no mistakes!',
  mistakes: (n: number) => `You found all eleven steps, with ${n} other ${n === 1 ? 'try' : 'tries'} on the way.`,
  nextWay: (name: string) => `Next: ${name}`,
  again: 'Choose again',
  real: 'Now do it for real.',
  show: 'Show someone at home how you make wudu for your next salah.',
  schools: SCHOOLS,
};

const OM: typeof EN = {
  course: 'Barnoota',
  stop: 'Ammaaf dhaabi',
  letters: (on) => `Qubee: ${on ? 'banaa' : 'cufaa'}`,
  lettersShort: (on) => `Qubee: ${on ? 'banaa' : 'cufaa'}`,
  listen: ['Dhaggeeffadhu', 'Dhaabi'],
  making: 'Wuduu gochuu',
  step: (n) => `Tarkaanfii ${n} / ${WALK.length}`,
  steps: 'Tarkaanfiilee wuduu',
  done: 'xumurameera',
  counts: ['tokko', 'lama', 'sadii'],
  times: (n) => (n === 1 ? 'Si’a tokko' : `Si’a ${n}`),
  washed: (n, of) => `${n} / ${of}`,
  next: 'Tarkaanfii itti aanu',
  before: 'Tarkaanfii duraa',
  finish: 'Wuduu kiyya xumuri',
  first: 'Dura tarkaanfii kana xumuri.',
  well: 'Gaarii hojjette!',
  enough: 'Sadiin gahaadha. Boombaa cufnee bishaan qusanna.',
  video: 'Viidiyoo ilaali',
  how: 'Wuduun akkamitti jalqaba?',
  after: (title) => `“${title}” booda maaltu itti aana?`,
  notYet: 'Amma miti. Sun yeroo biraati.',
  look: 'Isa ifa warqee qabu barbaadi.',
  title: 'Na waliin wuduu godhi',
  intro: 'Salaata dura qaama qulqulleessuuf wuduu godhi. Tarkaanfii hunda suuta baradhu.',
  help: 'Gargaarsa hagam barbaadda?',
  ways: [
    { name: 'Gargaarsaan', text: 'Tarkaanfiin hundi sitti agarsiifama' },
    { name: 'Maaltu itti aana?', text: 'Tarkaanfii hunda filattee hojjetta' },
    { name: 'Ofii kiyyaan', text: 'Tarkaanfii kudha tokkoon hunda yaadannoodhaan argadhu' },
  ],
  start: 'Wuduu kiyya jalqabi',
  goOn: (n) => `Tarkaanfii ${n} irraa itti fufi`,
  eleven: 'Tarkaanfii kudha tokkoon, niyyaa irraa hanga du’aa’iitti',
  ready: 'Amma salaataaf qophiidha',
  complete: 'Wuduun kee xumurameera.',
  lessHelp: 'Tarkaanfii hunda tartiibaan hojjetteetta. Yeroo itti aanu gargaarsa xiqqaadhaan yaaliitii urjii dabalataa argadhu.',
  noMistakes: 'Tarkaanfii kudha tokkoon hunda yaadannoodhaan, dogoggora malee!',
  mistakes: (n) => `Tarkaanfii kudha tokkoon hunda argatteetta. Yaalii biraa: ${n}.`,
  nextWay: (name) => `Itti aanee: ${name}`,
  again: 'Irra deebi’ii fili',
  real: 'Amma dhugumaan hojjedhu.',
  show: 'Salaata kee itti aanuuf akkamitti wuduu akka gootu nama mana jiru tokkotti agarsiisi.',
  schools: 'Tarkaanfiileen kun akkaataa ‘Usmaan wuduu Nabiyyii ﷺ itti agarsiise hordofu (Sahiih al-Bukhaarii 159). Mazhabonni fiqhii waan xixiqqoo tokko tokko irratti garaagarummaa qabu; kanaafuu barsiisaa kee hordofi.',
};

export const SAY = { en: EN, om: OM };
