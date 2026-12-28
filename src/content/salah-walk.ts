// One whole salah, position by position, for “Practise my whole salah”.
// The words are taken from the lessons, and the ranks follow the list of 14 pillars and 8 wajibat taught in class.
// The schools of fiqh differ on some of this, so the page tells students to follow their teacher.

import { TOPICS, type MatnLine } from './course-topics';

export type Posture = 'ready' | 'stand' | 'bow' | 'rise' | 'sujud' | 'sit' | 'salam';
export type Rank = 'condition' | 'pillar' | 'wajib' | 'sunnah';

export interface WalkSay {
  title: string;
  rank: Rank;
  lines: MatnLine[];
  extra?: string; // how many times, or which way to turn
}

export interface WalkStep {
  id: string;
  rakah: number; // 0 before the salah starts
  posture: Posture;
  title: string;
  arabicTitle: string;
  dos: { text: string; rank: Rank }[];
  says: WalkSay[];
  note?: string;
}

export interface Prayer {
  id: string; // progress key, with 'pray-' in front
  name: string;
  arabic: string;
  rakahs: 2 | 3 | 4;
  when: string;
}

export const PRAYERS: Prayer[] = [
  { id: 'fajr', name: 'Fajr', arabic: 'الْفَجْر', rakahs: 2, when: 'Dawn' },
  { id: 'dhuhr', name: 'Dhuhr', arabic: 'الظُّهْر', rakahs: 4, when: 'After midday' },
  { id: 'asr', name: '‘Asr', arabic: 'الْعَصْر', rakahs: 4, when: 'Afternoon' },
  { id: 'maghrib', name: 'Maghrib', arabic: 'الْمَغْرِب', rakahs: 3, when: 'After sunset' },
  { id: 'isha', name: '‘Isha', arabic: 'الْعِشَاء', rakahs: 4, when: 'Night' },
];

export const RANKS: Record<Rank, { name: string; meaning: string }> = {
  condition: { name: 'Condition', meaning: 'needed before we start' },
  pillar: { name: 'Pillar', meaning: 'salah cannot stand without it' },
  wajib: { name: 'Wajib', meaning: 'we must do it' },
  sunnah: { name: 'Sunnah', meaning: 'extra reward' },
};

const lines = (lessonId: string, from = 0, to?: number): MatnLine[] =>
  (TOPICS.flatMap((t) => t.lessons).find((l) => l.id === lessonId)?.lines ?? []).slice(from, to);

const AMEEN: MatnLine = { ar: 'آمِينَ', tr: 'Āmīn', en: 'O Allah, answer us.', source: 'Sahih al-Bukhari 780' };

const TASBIH = 'Once is a must. Saying it three times is a sunnah.';

export function walkOf(prayer: Prayer): WalkStep[] {
  const steps: WalkStep[] = [
    {
      id: 'ready',
      rakah: 0,
      posture: 'ready',
      title: 'Get ready',
      arabicTitle: 'شُرُوطُ الصَّلَاة',
      dos: [
        { text: 'Make wudu. Check that your body, your clothes and your place are clean.', rank: 'condition' },
        { text: 'Cover your body properly, and check that the time of the salah has come in.', rank: 'condition' },
        { text: 'Face the Qiblah.', rank: 'condition' },
        { text: `Make the intention in your heart to pray ${prayer.name}.`, rank: 'condition' },
      ],
      says: [],
    },
    {
      id: 'takbir',
      rakah: 1,
      posture: 'stand',
      title: 'The opening takbir',
      arabicTitle: 'تَكْبِيرَةُ الْإِحْرَام',
      dos: [
        { text: 'Stand up straight, if you are able.', rank: 'pillar' },
        { text: 'Raise both hands.', rank: 'sunnah' },
      ],
      says: [{ title: 'Say aloud', rank: 'pillar', lines: lines('start-prayer', 0, 1) }],
    },
    {
      id: 'opening',
      rakah: 1,
      posture: 'stand',
      title: 'The opening du‘a',
      arabicTitle: 'دُعَاءُ الِاسْتِفْتَاح',
      dos: [
        { text: 'Put your right hand over your left.', rank: 'sunnah' },
        { text: 'Look at the place of sujud.', rank: 'sunnah' },
      ],
      says: [
        { title: 'The opening du‘a', rank: 'sunnah', lines: lines('say-opening') },
        { title: 'Seek refuge', rank: 'sunnah', lines: lines('start-prayer', 2, 3) },
      ],
    },
  ];

  for (let r = 1; r <= prayer.rakahs; r++) {
    const last = r === prayer.rakahs;
    const at = (id: string) => `${id}-${r}`;
    steps.push({
      id: at('fatihah'),
      rakah: r,
      posture: 'stand',
      title: r === 1 ? 'Al-Fatihah' : `Stand for rak‘ah ${r}`,
      arabicTitle: r === 1 ? 'سُورَةُ الْفَاتِحَة' : 'الْقِيَام',
      dos: r === 1 ? [] : [{ text: 'Say “Allahu akbar” and stand up straight.', rank: 'wajib' }],
      says: [
        { title: 'Al-Fatihah', rank: 'pillar', lines: lines('say-fatihah') },
        { title: 'Then say', rank: 'sunnah', lines: [AMEEN] },
      ],
      note: r > 2 ? 'In this rak‘ah we recite al-Fatihah only.' : undefined,
    });
    if (r <= 2) {
      steps.push({
        id: at('surah'),
        rakah: r,
        posture: 'stand',
        title: 'A short surah',
        arabicTitle: 'سُورَةٌ بَعْدَ الْفَاتِحَة',
        dos: [],
        says: [{ title: 'Al-Ikhlas, or any surah you know', rank: 'sunnah', lines: lines('say-ikhlas'), extra: 'Start with “Bismillahir-rahmanir-rahim”.' }],
      });
    }
    steps.push(
      {
        id: at('ruku'),
        rakah: r,
        posture: 'bow',
        title: 'Ruku‘: bowing',
        arabicTitle: 'الرُّكُوع',
        dos: [
          { text: 'Say “Allahu akbar” as you go down.', rank: 'wajib' },
          { text: 'Bow with a flat back, and be still.', rank: 'pillar' },
          { text: 'Put your hands on your knees.', rank: 'sunnah' },
        ],
        says: [{ title: 'While bowing', rank: 'wajib', lines: lines('say-ruku', 0, 1), extra: TASBIH }],
      },
      {
        id: at('rise'),
        rakah: r,
        posture: 'rise',
        title: 'Rise from the ruku‘',
        arabicTitle: 'الرَّفْعُ مِنَ الرُّكُوع',
        dos: [{ text: 'Stand up straight, and be still.', rank: 'pillar' }],
        says: [
          { title: 'While rising', rank: 'wajib', lines: lines('say-ruku', 1, 2) },
          { title: 'Standing straight', rank: 'wajib', lines: lines('say-ruku', 2, 3), extra: '“Rabbana wa lakal-hamd” is the part we must say. The rest brings extra reward.' },
        ],
        note: 'Behind an imam, he says the first one and you say the second.',
      },
      {
        id: at('sujud-1'),
        rakah: r,
        posture: 'sujud',
        title: 'The first sujud',
        arabicTitle: 'السَّجْدَةُ الْأُولَى',
        dos: [
          { text: 'Say “Allahu akbar” as you go down.', rank: 'wajib' },
          { text: 'Go down on seven body parts, and be still: the forehead with the nose, both hands, both knees and the toes of both feet.', rank: 'pillar' },
        ],
        says: [{ title: 'In sujud', rank: 'wajib', lines: lines('say-sujud', 0, 1), extra: TASBIH }],
      },
      {
        id: at('between'),
        rakah: r,
        posture: 'sit',
        title: 'Sit between the two sujuds',
        arabicTitle: 'الْجَلْسَةُ بَيْنَ السَّجْدَتَيْن',
        dos: [
          { text: 'Say “Allahu akbar” as you rise.', rank: 'wajib' },
          { text: 'Sit up straight, and be still.', rank: 'pillar' },
        ],
        says: [{ title: 'While sitting', rank: 'wajib', lines: lines('say-sujud', 1, 2) }],
      },
      {
        id: at('sujud-2'),
        rakah: r,
        posture: 'sujud',
        title: 'The second sujud',
        arabicTitle: 'السَّجْدَةُ الثَّانِيَة',
        dos: [
          { text: 'Say “Allahu akbar” as you go down.', rank: 'wajib' },
          { text: 'Go down on the seven body parts again, and be still.', rank: 'pillar' },
        ],
        says: [{ title: 'In sujud', rank: 'wajib', lines: lines('say-sujud', 0, 1), extra: TASBIH }],
      },
    );
    if (r === 2 && !last) {
      steps.push({
        id: at('first-sitting'),
        rakah: r,
        posture: 'sit',
        title: 'The first sitting',
        arabicTitle: 'التَّشَهُّدُ الْأَوَّل',
        dos: [
          { text: 'Say “Allahu akbar” as you rise.', rank: 'wajib' },
          { text: 'Sit for the first tashahhud.', rank: 'wajib' },
        ],
        says: [{ title: 'At-Tahiyyat', rank: 'wajib', lines: lines('say-tahiyyat') }],
      });
    }
  }

  const end = prayer.rakahs;
  steps.push(
    {
      id: 'last-sitting',
      rakah: end,
      posture: 'sit',
      title: 'The last sitting',
      arabicTitle: 'التَّشَهُّدُ الْأَخِير',
      dos: [
        { text: 'Say “Allahu akbar” as you rise.', rank: 'wajib' },
        { text: 'Sit for the last tashahhud.', rank: 'pillar' },
      ],
      says: [{ title: 'At-Tahiyyat', rank: 'pillar', lines: lines('say-tahiyyat') }],
    },
    {
      id: 'salawat',
      rakah: end,
      posture: 'sit',
      title: 'Salawat on the Prophet ﷺ',
      arabicTitle: 'الصَّلَاةُ عَلَى النَّبِيِّ ﷺ',
      dos: [],
      says: [{ title: 'Stay sitting and say', rank: 'pillar', lines: lines('say-salawat') }],
    },
    {
      id: 'last-dua',
      rakah: end,
      posture: 'sit',
      title: 'The last du‘a',
      arabicTitle: 'الدُّعَاءُ قَبْلَ السَّلَام',
      dos: [],
      says: [{ title: 'Ask for four protections', rank: 'sunnah', lines: lines('say-ending', 0, 2) }],
    },
    {
      id: 'salam',
      rakah: end,
      posture: 'salam',
      title: 'The two salams',
      arabicTitle: 'التَّسْلِيمَتَان',
      dos: [],
      says: [{ title: 'Turn your head and say', rank: 'pillar', lines: lines('say-ending', 2), extra: 'Once to the right, then once to the left.' }],
    },
  );
  return steps;
}
