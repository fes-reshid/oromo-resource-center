// The Wudu Course: what wudu is, how to do it, what keeps it, and the du‘a after it.
//
// The six parts we must do follow “The Conditions of Salah”, the book the workshop uses for salah. The steps follow how
// ‘Uthman showed the Prophet’s ﷺ wudu (Sahih al-Bukhari 159). Where the schools of fiqh differ, the lesson says to follow
// the teacher. Every Arabic text and reference here should be checked by the workshop's teachers before it is relied on.

import { PASSAGES, chunksOf, type Passage, type PassageItem } from './course-passages';
import type { CoursePart } from './course-plan';
import type { MatnLine, PicturePoint, Topic, TopicLesson } from './course-topics';
import type { QuizQuestion } from './course-january-2027';

// ---------------------------------------------------------------------------
// The du‘a after wudu, in eight short parts
// ---------------------------------------------------------------------------

const fromSalah = (id: string) => PASSAGES.find((p) => p.id === id)!;
const AFTER = fromSalah('after-wudu'); // the two lines, from Hisnul Muslim
const AYAH = fromSalah('ayah-of-wudu');

const cut = (line: MatnLine, counts: number[]) => {
  const words = line.ar.split(' ');
  let at = 0;
  return counts.map((n) => words.slice(at, (at += n)).join(' ').replace(/،$/, ''));
};
const ARABIC = [...cut(AFTER.items[0].line, [6, 4, 3, 2]), ...cut(AFTER.items[1].line, [2, 2, 1, 2])];

/** Each part the way our teacher says it for the children to repeat. */
export const DUA: MatnLine[] = [
  ['Ash-hadu an lā ilāha illallāh', 'I bear witness that there is no god but Allah,'],
  ['waḥdahū lā sharīka lah', 'alone, with no partner,'],
  ['wa ash-hadu anna Muḥammadan', 'and I bear witness that Muhammad'],
  ['‘abduhū wa rasūluh', 'is His servant and His Messenger.'],
  ['Allāhumma-j‘alnī', 'O Allah, make me'],
  ['minat-tawwābīn', 'one of those who turn back to You,'],
  ['waj‘alnī', 'and make me'],
  ['minal-mutaṭahhirīn', 'one of those who keep themselves pure.'],
].map(([tr, en], i) => ({ ar: ARABIC[i], tr, en, source: AFTER.items[i < 4 ? 0 : 1].line.source, audio: `dua-after-wudu-${i + 1}` }));

/** “What comes next?”: the two wrong choices for each part. Picked by hand, so nothing unsuitable stands beside the name of Allah or His Messenger ﷺ. */
export const DUA_CHOICES: [number, number][] = [[4, 6], [4, 2], [4, 6], [4, 6], [6, 7], [7, 6], [4, 2], [5, 4]];

export const DUA_TITLE = 'دُعَاءُ بَعْدَ الْوُضُوءِ';

export const EIGHT_GATES: MatnLine = {
  ar: 'فُتِحَتْ لَهُ ثَمَانِيَةُ أَبْوَابِ الْجَنَّةِ يَدْخُلُ مِنْ أَيِّهَا شَاءَ',
  tr: 'Futiḥat lahu thamāniyatu abwābil-jannah, yadkhulu min ayyihā shā’',
  en: 'The eight gates of Jannah are opened for that person, to go in by whichever one they want.',
  source: 'Jami‘ at-Tirmidhi 55; Sahih Muslim 234',
};

export const DUA_REVIEW: QuizQuestion[] = [
  { question: 'When do we say this du‘a?', options: ['After we finish wudu', 'Before we eat', 'When we wake up'], answer: 0 },
  { question: 'What do we bear witness to in the du‘a?', options: ['There is no god but Allah, and Muhammad ﷺ is His servant and His Messenger', 'We have prayed all five prayers today', 'Our water was clean'], answer: 0 },
  { question: 'At the end of the du‘a, what do we ask Allah for?', options: ['To make us of those who turn back to Him and keep themselves pure', 'To send us rain', 'To give us a long life'], answer: 0 },
  { question: 'What is opened for someone who makes wudu well and says these words?', options: ['The eight gates of Jannah', 'The door of the masjid', 'The gate of the city'], answer: 0 },
  { question: 'What does “at-tawwabin” mean?', options: ['Those who turn back to Allah', 'Those who are patient', 'Those who give to the poor'], answer: 0 },
];

// ---------------------------------------------------------------------------
// Our teacher’s video, with every word in English
// ---------------------------------------------------------------------------

export const DUA_VIDEO = {
  src: '/videos/the-dua-after-wudu.mp4',
  poster: '/videos/the-dua-after-wudu.jpg',
  title: 'Our teacher teaches the du‘a after wudu',
  captions: '/videos/the-dua-after-wudu.vtt', // the same words as below, for full screen: change both together
};

/** Seconds in the video. part: this part of the du‘a, counting from 0. */
export interface Caption { from: number; to: number; en: string; part?: number }

const said = (from: number, to: number, en: string): Caption => ({ from, to, en });
const taught = (from: number, to: number, part: number): Caption => ({ from, to, part, en: DUA[part].en });

export const CAPTIONS: Caption[] = [
  said(1.2, 4.3, 'Peace be upon you, and the mercy of Allah and His blessings.'),
  said(4.4, 8.4, 'Our brothers and sisters, as we have been shown,'),
  said(8.4, 12, 'we make wudu for salah. And this is the du‘a after wudu.'),
  said(12, 13.7, 'We give it as homework too.'),
  said(13.8, 18.3, 'As much as you can, please help the children to learn it by heart.'),
  said(18.4, 20, 'Say it after me, children!'),
  taught(20, 24, 0),
  taught(25.4, 28.2, 1),
  taught(29.7, 32.4, 2),
  taught(34, 36.2, 3),
  taught(37.2, 39.4, 4),
  taught(40.5, 42.6, 5),
  taught(43.8, 45.2, 6),
  taught(45.7, 48, 7),
  said(48.7, 52.2, 'This is homework. Mothers and fathers, please help us.'),
  said(52.3, 57.2, 'We gave homework yesterday too, and this morning the children knew it by heart. I was so happy!'),
  said(57.3, 62.6, 'So this is the homework. The Messenger of Allah ﷺ taught us to say this after wudu.'),
  said(62.7, 65.8, 'We want to keep these children on the Sunnah,'),
  said(65.9, 68.3, 'on the path of the Messenger ﷺ.'),
  said(68.4, 71.3, 'Please help us. Peace be upon you, and the mercy of Allah and His blessings.'),
];

// ---------------------------------------------------------------------------
// The eleven steps
// ---------------------------------------------------------------------------

export interface WuduStep extends PicturePoint { id: string }

export const WUDU_STEPS: WuduStep[] = [
  { id: 'niyyah', ar: 'النِّيَّةُ', tr: 'An-niyyah', en: 'Make the intention', how: 'Know in your heart that you are making wudu for Allah. You don’t need to say it out loud.' },
  { id: 'bismillah', ar: 'بِسْمِ اللَّهِ', tr: 'Bismillāh', en: 'Say Bismillah', how: 'We begin with the name of Allah.', audio: 'bismillah' },
  { id: 'hands', ar: 'غَسْلُ الْكَفَّيْنِ', tr: 'Ghaslul-kaffayn', en: 'Wash your hands', how: 'Wash both hands up to the wrists, and rub between your fingers.', times: 3 },
  { id: 'mouth-nose', ar: 'الْمَضْمَضَةُ وَالِاسْتِنْشَاقُ', tr: 'Al-maḍmaḍatu wal-istinshāq', en: 'Rinse your mouth and nose', how: 'Take water in your right hand. Swirl some in your mouth, breathe a little into your nose, then blow it out with your left hand.', times: 3 },
  { id: 'face', ar: 'غَسْلُ الْوَجْهِ', tr: 'Ghaslul-wajh', en: 'Wash your face', how: 'From the top of your forehead to under your chin, and from ear to ear.', times: 3 },
  { id: 'right-arm', ar: 'غَسْلُ الْيَدِ الْيُمْنَى', tr: 'Ghaslul-yadil-yumnā', en: 'Wash your right arm', how: 'From your fingertips up to your elbow. Wash the elbow too.', times: 3 },
  { id: 'left-arm', ar: 'غَسْلُ الْيَدِ الْيُسْرَى', tr: 'Ghaslul-yadil-yusrā', en: 'Wash your left arm', how: 'Now the left arm in the same way, with the elbow.', times: 3 },
  { id: 'head-ears', ar: 'مَسْحُ الرَّأْسِ وَالْأُذُنَيْنِ', tr: 'Masḥur-ra’si wal-udhunayn', en: 'Wipe your head and ears', how: 'With wet hands, wipe from the front of your head to the back, and to the front again. Then wipe your ears: first fingers inside, thumbs behind.', times: 1 },
  { id: 'right-foot', ar: 'غَسْلُ الرِّجْلِ الْيُمْنَى', tr: 'Ghaslur-rijlil-yumnā', en: 'Wash your right foot', how: 'Wash up to the ankle, with the heel, and between your toes.', times: 3 },
  { id: 'left-foot', ar: 'غَسْلُ الرِّجْلِ الْيُسْرَى', tr: 'Ghaslur-rijlil-yusrā', en: 'Wash your left foot', how: 'Now the left foot in the same way. Remember the heel!', times: 3 },
  { id: 'dua', ar: DUA_TITLE, tr: 'Du‘ā’u ba‘dal-wuḍū’', en: 'Say the du‘a', how: 'Finish with the du‘a after wudu: “Ash-hadu an lā ilāha illallāh…”' },
].map((s) => ({ ...s, art: s.id }));

export const SCHOOLS = 'The steps follow how ‘Uthman showed the Prophet’s ﷺ wudu (Sahih al-Bukhari 159). The schools of fiqh differ on some small details, so follow your teacher.';

// ---------------------------------------------------------------------------
// The lessons
// ---------------------------------------------------------------------------

const ayahParts = chunksOf(AYAH.items[0]).map((c) => c.ar);

/** What we must do in wudu, as the book lists it. */
const FARD: MatnLine[] = [
  { ar: 'غَسْلُ الْوَجْهِ وَمِنْهُ الْمَضْمَضَةُ وَالِاسْتِنْشَاقُ', tr: 'Ghaslul-wajhi wa minhul-maḍmaḍatu wal-istinshāq', en: 'Washing the face, with rinsing the mouth and nose.' },
  { ar: 'غَسْلُ الْيَدَيْنِ إِلَى الْمِرْفَقَيْنِ', tr: 'Ghaslul-yadayni ilal-mirfaqayn', en: 'Washing the arms up to the elbows.' },
  { ar: 'مَسْحُ جَمِيعِ الرَّأْسِ وَمِنْهُ الْأُذُنَانِ', tr: 'Masḥu jamī‘ir-ra’si wa minhul-udhunān', en: 'Wiping the whole head, with the ears.' },
  { ar: 'غَسْلُ الرِّجْلَيْنِ إِلَى الْكَعْبَيْنِ', tr: 'Ghaslur-rijlayni ilal-ka‘bayn', en: 'Washing the feet up to the ankles.' },
  { ar: 'التَّرْتِيبُ', tr: 'At-tartīb', en: 'Doing them in this order.' },
  { ar: 'الْمُوَالَاةُ', tr: 'Al-muwālāh', en: 'Doing them one after the other, with no long stop.' },
].map((l, i) => ({ ...l, label: `Must do ${i + 1}`, source: 'The Conditions of Salah', name: true }));

const FARD_PICTURES = [
  { art: 'face', en: 'Wash the face', how: 'From the forehead to the chin, and from ear to ear. The mouth and the nose are part of it.' },
  { art: 'right-arm', en: 'Wash the arms', how: 'Both arms, from the fingertips up to the elbows. Wash the elbows too.' },
  { art: 'head-ears', en: 'Wipe the whole head', how: 'All of it, not only the front. The ears are part of the head.' },
  { art: 'right-foot', en: 'Wash the feet', how: 'Both feet up to the ankles, with the heels.' },
  { art: 'in-order', en: 'Keep the order', how: 'Face, arms, head, then feet: the way Allah put them in the ayah.' },
  { art: 'no-stop', en: 'No long stop', how: 'Wash the next part before the last one is dry.' },
];

export const WUDU_TOPICS: Topic[] = [
  {
    id: 'wd-what',
    scene: 'fountain',
    title: 'What is wudu?',
    arabicTitle: 'الْوُضُوء',
    blurb: 'The key to salah, when we need it, and the water we use',
    lessons: [
      {
        id: 'wd-key',
        memo: 'wd-memo-key',
        title: 'The key to salah',
        arabicTitle: 'مِفْتَاحُ الصَّلَاة',
        intro: 'Wudu is a special wash that makes us ready to stand in front of Allah. The Prophet ﷺ said that being pure is the key to salah. Without the key, the door does not open.',
        lines: [
          { ar: 'مِفْتَاحُ الصَّلَاةِ الطُّهُورُ', tr: 'Miftāḥuṣ-ṣalāti aṭ-ṭuhūr', en: 'The key to salah is purity.', source: 'Sunan Abi Dawud 61; Jami‘ at-Tirmidhi 3' },
        ],
        points: [{ art: 'hands', en: 'Wudu makes our body clean' }, { art: 'mat', en: 'It makes us ready to stand in front of Allah' }, { art: 'key', en: 'It opens the door to every salah' }, { art: 'mushaf', en: 'We need it to hold the Mushaf' }],
        activity: {
          id: 'wd-play-key', kind: 'sort', module: 'wudu', title: 'Do I need wudu?', intro: 'Put each card in the right basket.',
          buckets: ['I need wudu', 'I can do it without wudu'],
          items: [
            { text: 'Praying Fajr', bucket: 0 }, { text: 'Making du‘a', bucket: 1 }, { text: 'Praying the ‘Eid prayer', bucket: 0 }, { text: 'Eating lunch', bucket: 1 },
            { text: 'Holding the Mushaf', bucket: 0 }, { text: 'Saying SubhanAllah', bucket: 1 }, { text: 'Praying a sunnah prayer', bucket: 0 }, { text: 'Helping my parents', bucket: 1 },
          ],
        },
      },
      {
        id: 'wd-when',
        memo: 'wd-memo-when',
        title: 'When do we make wudu?',
        arabicTitle: 'مَتَى نَتَوَضَّأ؟',
        intro: 'One wudu can last for more than one salah, until something breaks it. At other times wudu is not a must, but it brings us extra reward.',
        lines: [],
        points: [{ art: 'mat', en: 'A must: before salah, when I have no wudu' }, { art: 'mushaf', en: 'A must: before I hold the Mushaf' }, { art: 'jug', en: 'Extra reward: a new wudu for the next salah' }, { art: 'masjid', en: 'Extra reward: at home, before I walk to the masjid' }, { art: 'bed', en: 'Extra reward: before I go to sleep' }],
        proof: { ar: 'إِذَا أَتَيْتَ مَضْجَعَكَ فَتَوَضَّأْ وُضُوءَكَ لِلصَّلَاةِ', tr: 'Idhā atayta maḍja‘aka fa-tawaḍḍa’ wuḍū’aka liṣ-ṣalāh', en: 'When you go to your bed, make wudu the way you make it for salah.', source: 'Sahih al-Bukhari 247; Sahih Muslim 2710' },
        activity: {
          id: 'wd-play-when', kind: 'match', module: 'wudu', title: 'What do I do?', intro: 'Tap a moment, then tap what to do.',
          pairs: [
            { left: 'It is Maghrib and I have no wudu', right: 'I must make wudu' },
            { left: 'It is ‘Asr and I still have wudu', right: 'I can pray with it, or make a new one for more reward' },
            { left: 'I am going to bed', right: 'I make wudu, as the Prophet ﷺ taught us' },
            { left: 'I want to say SubhanAllah', right: 'I say it at any time, with wudu or without' },
          ],
        },
      },
      {
        id: 'wd-water',
        memo: 'wd-memo-water',
        title: 'The water we use',
        arabicTitle: 'مَاءُ الْوُضُوء',
        intro: 'We make wudu with clean, pure water. Allah made it easy to find: it falls from the sky, runs in rivers, fills the sea and comes out of our taps.',
        lines: [],
        points: [{ art: 'rain', en: 'Rain' }, { art: 'river', en: 'Rivers and springs' }, { art: 'sea', en: 'The sea' }, { art: 'well', en: 'Wells' }, { art: 'snow', en: 'Melted snow and ice' }, { art: 'tap', en: 'The water from our tap' }],
        proof: { ar: 'هُوَ الطَّهُورُ مَاؤُهُ', tr: 'Huwaṭ-ṭahūru mā’uh', en: 'Its water is pure. (The Prophet ﷺ said this about the sea.)', source: 'Sunan Abi Dawud 83; Jami‘ at-Tirmidhi 69' },
        note: 'If there is no water, or water would harm someone who is sick, Allah made it easy for us: we use clean earth. This is called tayammum. Ask your teacher to show you.',
        activity: {
          id: 'wd-play-water', kind: 'pick', module: 'wudu', title: 'Which water?', intro: 'Tap everything we can use for wudu.',
          items: [
            { text: 'Tap water', right: true, art: 'tap' }, { text: 'Rain', right: true, art: 'rain' }, { text: 'Juice', right: false, art: 'juice' }, { text: 'A river', right: true, art: 'river' },
            { text: 'Milk', right: false, art: 'milk' }, { text: 'The sea', right: true, art: 'sea' }, { text: 'A well', right: true, art: 'well' }, { text: 'Tea', right: false, art: 'tea' }, { text: 'Melted snow', right: true, art: 'snow' },
          ],
        },
      },
    ],
    reviewKey: 'wd-review-what',
    review: [
      { question: 'What did the Prophet ﷺ call purity?', options: ['The key to salah', 'The end of salah', 'The time of salah'], answer: 0 },
      { question: 'Which one needs wudu?', options: ['Praying the ‘Eid prayer', 'Eating lunch', 'Saying SubhanAllah'], answer: 0 },
      { question: 'I still have my wudu from Dhuhr. Can I pray ‘Asr with it?', options: ['Yes, nothing has broken it', 'No, never', 'Only in the masjid'], answer: 0 },
      { question: 'What did the Prophet ﷺ teach us to do before we sleep?', options: ['Make wudu', 'Eat something', 'Put on our shoes'], answer: 0 },
      { question: 'Which one can’t we use for wudu?', options: ['Juice', 'Rain', 'Sea water'], answer: 0 },
      { question: 'What do we use when there is no water?', options: ['Clean earth (tayammum)', 'Milk', 'Nothing, we stop praying'], answer: 0 },
    ],
  },
  {
    id: 'wd-gifts',
    scene: 'rain',
    title: 'The gifts of wudu',
    arabicTitle: 'فَضْلُ الْوُضُوء',
    blurb: 'Our sins wash away, and we shine on the Last Day',
    lessons: [
      {
        id: 'wd-sins',
        memo: 'wd-memo-sins',
        title: 'Sins wash away',
        arabicTitle: 'تَخْرُجُ الْخَطَايَا',
        intro: 'When we make wudu well, our sins leave with the water. The sins our eyes looked at, the sins our hands did, and the sins our feet walked to all go, until we are clean.',
        lines: [
          { ar: 'مَنْ تَوَضَّأَ فَأَحْسَنَ الْوُضُوءَ خَرَجَتْ خَطَايَاهُ مِنْ جَسَدِهِ', tr: 'Man tawaḍḍa’a fa-aḥsanal-wuḍū’a kharajat khaṭāyāhu min jasadih', en: 'Whoever makes wudu, and makes it well, his sins leave his body.', source: 'Sahih Muslim 245' },
        ],
        points: [{ art: 'face', en: 'The face: the sins our eyes looked at' }, { art: 'hands', en: 'The hands: the sins our hands did' }, { art: 'right-foot', en: 'The feet: the sins our feet walked to' }, { art: 'clean-heart', en: 'Then we come out clean from our sins' }],
        note: 'These are small sins. If we did something big, we also say sorry to Allah, stop doing it, and put it right.',
        activity: {
          id: 'wd-play-sins', kind: 'match', module: 'wudu', title: 'What leaves with the water?', intro: 'From a hadith in Sahih Muslim (244).',
          pairs: [
            { left: 'I wash my face', right: 'The sins my eyes looked at' },
            { left: 'I wash my hands', right: 'The sins my hands did' },
            { left: 'I wash my feet', right: 'The sins my feet walked to' },
            { left: 'I finish my wudu', right: 'I come out clean from my sins' },
          ],
        },
      },
      {
        id: 'wd-shine',
        memo: 'wd-memo-shine',
        title: 'We will shine',
        arabicTitle: 'غُرًّا مُحَجَّلِينَ',
        intro: 'On the Last Day there will be so many people. The ummah of Muhammad ﷺ will shine with light on their faces, their hands and their feet, because of wudu. That is how the Prophet ﷺ will know us.',
        lines: [],
        proof: { ar: 'إِنَّ أُمَّتِي يُدْعَوْنَ يَوْمَ الْقِيَامَةِ غُرًّا مُحَجَّلِينَ مِنْ آثَارِ الْوُضُوءِ', tr: 'Inna ummatī yud‘awna yawmal-qiyāmati ghurran muḥajjalīna min āthāril-wuḍū’', en: 'My ummah will be called on the Day of Resurrection with shining faces, hands and feet, from the marks of wudu.', source: 'Sahih al-Bukhari 136; Sahih Muslim 246' },
        points: [{ art: 'light-face', en: 'Light on our faces' }, { art: 'light-hands', en: 'Light on our hands and arms' }, { art: 'light-feet', en: 'Light on our feet' }],
        activity: {
          id: 'wd-play-shine', kind: 'blanks', module: 'wudu', title: 'Finish the sentence', intro: 'Pick the missing words.',
          items: [
            { text: 'On the Last Day we will ___ with light.', answer: 'shine', options: ['shine', 'hide', 'sleep'] },
            { text: 'The light will be on our faces, our hands and our ___.', answer: 'feet', options: ['feet', 'clothes', 'books'] },
            { text: 'We will shine from the marks of ___.', answer: 'wudu', options: ['wudu', 'paint', 'the sun'] },
          ],
        },
      },
      {
        id: 'wd-cold',
        memo: 'wd-memo-cold',
        title: 'Even when it is cold',
        arabicTitle: 'عَلَى الْمَكَارِه',
        intro: 'Some mornings are cold, and we are sleepy. The Prophet ﷺ told us three things that wipe away our sins and raise us higher. The first one is making wudu well, even when it is hard.',
        lines: [
          { ar: 'إِسْبَاغُ الْوُضُوءِ عَلَى الْمَكَارِهِ', tr: 'Isbāghul-wuḍū’i ‘alal-makārih', en: 'Making wudu well, even when it is hard.', source: 'Sahih Muslim 251' },
        ],
        points: [{ art: 'cold', en: 'Making wudu well, even when it is hard' }, { art: 'masjid', en: 'Walking many steps to the masjid' }, { art: 'mat', en: 'Waiting for the next salah after a salah' }],
        note: 'You may use warm water. Allah wants things to be easy for us.',
        activity: {
          id: 'wd-play-cold', kind: 'blanks', module: 'wudu', title: 'What would you do?', intro: 'Finish each little story.',
          items: [
            { text: 'It is a cold morning. I ___.', answer: 'still wash every part well', options: ['still wash every part well', 'only wet my fingers', 'pray with no wudu'] },
            { text: 'Dad warms the water for my wudu. I ___.', answer: 'can use the warm water', options: ['can use the warm water', 'must use cold water'] },
            { text: 'I want to run and play, but my heels are dry. I ___.', answer: 'go back and wash them', options: ['go back and wash them', 'say it does not matter'] },
            { text: 'I am tired, and it is time for ‘Isha. I ___.', answer: 'get up and make wudu', options: ['get up and make wudu', 'sleep and miss my salah'] },
          ],
        },
      },
    ],
    reviewKey: 'wd-review-gifts',
    review: [
      { question: 'What leaves our body when we make wudu well?', options: ['Our sins', 'Our strength', 'Our hunger'], answer: 0 },
      { question: 'Which sins leave when we wash our hands?', options: ['The sins our hands did', 'The sins our eyes looked at', 'The sins our feet walked to'], answer: 0 },
      { question: 'What will the ummah of Muhammad ﷺ look like on the Last Day?', options: ['Shining from the marks of wudu', 'The same as everyone else', 'Hidden in the dark'], answer: 0 },
      { question: 'The water is cold. What does the Prophet ﷺ tell us to do?', options: ['Make our wudu well', 'Skip the feet', 'Wait for the summer'], answer: 0 },
      { question: 'What else wipes away sins and raises us higher?', options: ['Walking to the masjid', 'Sleeping late', 'Eating a lot'], answer: 0 },
    ],
  },
  {
    id: 'wd-steps',
    scene: 'waterfall',
    title: 'Step by step',
    arabicTitle: 'صِفَةُ الْوُضُوء',
    blurb: 'Every step of wudu, with its picture',
    lessons: [
      {
        id: 'wd-start',
        memo: 'wd-memo-start',
        title: 'We begin',
        arabicTitle: 'نَبْدَأُ الْوُضُوء',
        intro: 'Wudu begins in the heart, then on the tongue, and then comes the water.',
        lines: [],
        pictures: WUDU_STEPS.slice(0, 4),
        note: SCHOOLS,
        activity: {
          id: 'wd-play-start', kind: 'blanks', module: 'wudu', title: 'Finish the step', intro: 'Pick the missing word.',
          items: [
            { text: 'We make the intention in our ___.', answer: 'heart', options: ['heart', 'hands', 'mouth'] },
            { text: 'Before the water, we say ___.', answer: 'Bismillah', options: ['Bismillah', 'Ameen', 'Assalamu alaikum'] },
            { text: 'We wash our hands ___ times.', answer: 'three', options: ['three', 'five', 'ten'] },
            { text: 'We take water for the mouth and nose with the ___ hand.', answer: 'right', options: ['right', 'left'] },
            { text: 'We blow the water out of the nose with the ___ hand.', answer: 'left', options: ['left', 'right'] },
          ],
        },
      },
      {
        id: 'wd-middle',
        memo: 'wd-memo-middle',
        title: 'Face, arms and head',
        arabicTitle: 'الْوَجْهُ وَالْيَدَانِ وَالرَّأْس',
        intro: 'We wash the face and the arms, and then we wipe the head and the ears. Look where each one starts and where it ends.',
        lines: [],
        pictures: WUDU_STEPS.slice(4, 8),
        activity: {
          id: 'wd-play-middle', kind: 'match', module: 'wudu', title: 'From where to where?', intro: 'Tap a part, then tap how we wash it.',
          pairs: [
            { left: 'The face', right: 'From the forehead to the chin, and from ear to ear' },
            { left: 'The arms', right: 'From the fingertips up to the elbows' },
            { left: 'The head', right: 'Wipe from front to back, and to the front again' },
            { left: 'The ears', right: 'First fingers inside, thumbs behind' },
          ],
        },
      },
      {
        id: 'wd-finish',
        memo: 'wd-memo-finish',
        title: 'Feet, and the du‘a',
        arabicTitle: 'الرِّجْلَانِ وَالدُّعَاء',
        intro: 'We wash the right foot, then the left foot. Then we finish with a beautiful du‘a.',
        lines: [],
        pictures: WUDU_STEPS.slice(8),
        activity: {
          id: 'wd-play-finish', kind: 'sort', module: 'wudu', title: 'Three times, or once?', intro: 'How many times do we do it?',
          buckets: ['Three times', 'Once'],
          items: [
            { text: 'Washing the hands', bucket: 0 }, { text: 'Wiping the head', bucket: 1 }, { text: 'Washing the face', bucket: 0 }, { text: 'Washing the arms', bucket: 0 },
            { text: 'Wiping the ears', bucket: 1 }, { text: 'Rinsing the mouth', bucket: 0 }, { text: 'Washing the feet', bucket: 0 }, { text: 'Saying the du‘a at the end', bucket: 1 },
          ],
        },
      },
    ],
    reviewKey: 'wd-review-steps',
    review: [
      { question: 'What comes first in wudu?', options: ['The intention in the heart', 'Washing the feet', 'Wiping the head'], answer: 0 },
      { question: 'What do we wash straight after saying Bismillah?', options: ['Our hands', 'Our feet', 'Our face'], answer: 0 },
      { question: 'What comes after rinsing the mouth and nose?', options: ['Washing the face', 'Washing the feet', 'Wiping the ears'], answer: 0 },
      { question: 'How far up do we wash our arms?', options: ['Up to the elbows, and the elbows too', 'Up to the wrists', 'Up to the shoulders'], answer: 0 },
      { question: 'How many times do we wipe the head?', options: ['Once', 'Three times', 'Seven times'], answer: 0 },
      { question: 'What do we do when our wudu is finished?', options: ['Say the du‘a after wudu', 'Wash our hands again', 'Go to sleep'], answer: 0 },
    ],
  },
  {
    id: 'wd-best',
    scene: 'river',
    title: 'My best wudu',
    arabicTitle: 'إِسْبَاغُ الْوُضُوء',
    blurb: 'Right side first, no dry spots, and no wasted water',
    lessons: [
      {
        id: 'wd-right',
        memo: 'wd-memo-right',
        title: 'Right side first',
        arabicTitle: 'التَّيَمُّن',
        intro: 'The Prophet ﷺ loved to begin good things with the right. So we wash the right arm before the left arm, and the right foot before the left foot.',
        lines: [],
        proof: { ar: 'كَانَ النَّبِيُّ ﷺ يُعْجِبُهُ التَّيَمُّنُ فِي تَنَعُّلِهِ وَتَرَجُّلِهِ وَطُهُورِهِ وَفِي شَأْنِهِ كُلِّهِ', tr: 'Kānan-nabiyyu ﷺ yu‘jibuhut-tayammunu fī tana‘‘ulihī wa tarajjulihī wa ṭuhūrihī wa fī sha’nihī kullih', en: 'The Prophet ﷺ loved to start with the right: when he put on his shoes, combed his hair, purified himself, and in everything he did.', source: 'Sahih al-Bukhari 168' },
        points: [{ art: 'right-arm', en: 'Right arm, then left arm' }, { art: 'right-foot', en: 'Right foot, then left foot' }, { art: 'shoes', en: 'Right shoe on first' }, { art: 'dates', en: 'Eating with the right hand' }],
        activity: {
          id: 'wd-play-right', kind: 'pick', module: 'wudu', title: 'The right comes first', intro: 'Tap everything we begin with the right.',
          items: [
            { text: 'Putting on my shoes', right: true }, { text: 'Washing my arms', right: true }, { text: 'Taking off my shoes', right: false }, { text: 'Washing my feet', right: true },
            { text: 'Going into the toilet', right: false }, { text: 'Combing my hair', right: true }, { text: 'Going into the masjid', right: true }, { text: 'Blowing my nose', right: false },
          ],
        },
      },
      {
        id: 'wd-spots',
        memo: 'wd-memo-spots',
        title: 'No dry spots!',
        arabicTitle: 'لَا مَكَانَ جَافّ',
        intro: 'The Prophet ﷺ once saw people whose heels were still dry, and he told them to make their wudu fully. Water must reach every spot.',
        lines: [
          { ar: 'أَسْبِغِ الْوُضُوءَ وَخَلِّلْ بَيْنَ الْأَصَابِعِ', tr: 'Asbighil-wuḍū’a wa khallil baynal-aṣābi‘', en: 'Make your wudu fully, and pass water between the fingers.', source: 'Jami‘ at-Tirmidhi 788; Sunan Abi Dawud 142' },
        ],
        points: [{ art: 'dry-hand', en: 'Between the fingers, and under a ring' }, { art: 'right-arm', en: 'The elbows' }, { art: 'right-foot', en: 'The heels, the ankles and between the toes' }, { art: 'dry-arm', en: 'Under a watch' }],
        note: 'Take off anything that keeps the water away from your skin, like paint, glue or a sticker.',
        activity: {
          id: 'wd-play-spots', kind: 'spots', module: 'wudu', title: 'Find the dry spots', intro: 'Some spots are still dry. Tap each one to wash it.',
          pictures: [
            { art: 'dry-hand', title: 'The hand', spots: [{ text: 'Between the fingers', x: 33, y: 42 }, { text: 'Under the ring', x: 49, y: 29 }, { text: 'The thumb', x: 18, y: 47 }] },
            { art: 'dry-arm', title: 'The arm', spots: [{ text: 'The elbow', x: 84, y: 73 }, { text: 'Under the watch', x: 42, y: 65 }] },
            { art: 'dry-foot', title: 'The foot', spots: [{ text: 'The heel', x: 31, y: 77 }, { text: 'The ankle', x: 41, y: 55 }, { text: 'Between the toes', x: 81, y: 73 }] },
          ],
        },
      },
      {
        id: 'wd-save',
        memo: 'wd-memo-save',
        title: 'Save the water',
        arabicTitle: 'لَا نُسْرِفُ فِي الْمَاء',
        intro: 'The Prophet ﷺ made wudu with one mudd of water. That is less than one litre, smaller than a big water bottle. A little water is enough to wash well.',
        lines: [],
        proof: { ar: 'كَانَ النَّبِيُّ ﷺ يَتَوَضَّأُ بِالْمُدِّ', tr: 'Kānan-nabiyyu ﷺ yatawaḍḍa’u bil-mudd', en: 'The Prophet ﷺ used to make wudu with one mudd of water.', source: 'Sahih al-Bukhari 201; Sahih Muslim 325' },
        points: [{ art: 'tap-little', en: 'Open the tap only a little' }, { art: 'tap-off', en: 'Close it while you wipe your head' }, { art: 'three', en: 'Three times is enough, never more' }, { art: 'dry-floor', en: 'Leave the place clean and dry' }],
        activity: {
          id: 'wd-play-save', kind: 'sort', module: 'wudu', title: 'Saver or waster?', intro: 'Does it save water, or waste it?',
          buckets: ['Saves water', 'Wastes water'],
          items: [
            { text: 'I open the tap a little', bucket: 0 }, { text: 'I leave the tap running while I talk', bucket: 1 }, { text: 'I wash my face six times', bucket: 1 }, { text: 'I close the tap when I wipe my head', bucket: 0 },
            { text: 'I play with the water', bucket: 1 }, { text: 'I use a small jug', bucket: 0 }, { text: 'I turn the tap off tightly at the end', bucket: 0 },
          ],
        },
      },
    ],
    reviewKey: 'wd-review-best',
    review: [
      { question: 'Which arm do we wash first?', options: ['The right arm', 'The left arm', 'Both together'], answer: 0 },
      { question: 'Which spot did some people leave dry, so the Prophet ﷺ told them to wash fully?', options: ['The heels', 'The hair', 'The shoulders'], answer: 0 },
      { question: 'There is paint on my hand, and water can’t reach the skin. What do I do?', options: ['Take off the paint, then make wudu', 'Leave it, it is only a little', 'Wash only the other hand'], answer: 0 },
      { question: 'What is the most times we wash a part?', options: ['Three', 'Five', 'As many as we like'], answer: 0 },
      { question: 'How much water did the Prophet ﷺ use for wudu?', options: ['One mudd, only a little', 'A full bath', 'Ten buckets'], answer: 0 },
      { question: 'Why do we pass water between our fingers and toes?', options: ['So that no spot stays dry', 'To cool down', 'To make them longer'], answer: 0 },
    ],
  },
  {
    id: 'wd-quran',
    scene: 'well',
    title: 'Wudu in the Qur’an',
    arabicTitle: 'آيَةُ الْوُضُوء',
    blurb: 'The ayah of wudu, and the 6 things we must do',
    lessons: [
      {
        id: 'wd-ayah',
        memo: 'wd-memo-ayah',
        title: 'The ayah of wudu',
        arabicTitle: 'آيَةُ الْوُضُوء',
        intro: 'Allah Himself teaches us wudu in Surah al-Ma’idah. Listen, and watch each part light up as it is read.',
        lines: [{ ...AYAH.items[0].line, audio: 'ayah-of-wudu' }],
        follow: [
          { at: 0, art: 'mat', ar: ayahParts[0], en: 'O you who believe, when you stand up for the prayer,' },
          { at: 11.7, art: 'face', ar: ayahParts[1], en: 'wash your faces' },
          { at: 15.2, art: 'right-arm', ar: ayahParts[2], en: 'and your arms up to the elbows,' },
          { at: 19.8, art: 'head-ears', ar: ayahParts[3], en: 'wipe over your heads,' },
          { at: 23.5, art: 'right-foot', ar: ayahParts[4], en: 'and wash your feet up to the ankles.' },
        ],
        activity: {
          id: 'wd-play-ayah', kind: 'order', module: 'wudu', title: 'The order of the ayah', intro: 'Tap the parts in the order Allah tells us.',
          items: ['Wash the face', 'Wash the arms to the elbows', 'Wipe the head', 'Wash the feet to the ankles'],
        },
      },
      {
        id: 'wd-fard',
        memo: 'wd-memo-fard',
        title: 'The 6 must-dos',
        arabicTitle: 'فُرُوضُ الْوُضُوء',
        intro: 'Six things in wudu are a must. If we leave one out, our wudu is not complete.',
        lines: FARD,
        pictures: FARD_PICTURES.map((p, i) => ({ ...p, ar: FARD[i].ar, tr: FARD[i].tr })),
        note: 'The schools of fiqh count these a little differently. Follow your teacher.',
        activity: {
          id: 'wd-play-fard', kind: 'memory', module: 'wudu', title: 'Find the pairs', intro: 'Turn over two cards at a time. Match the Arabic with the English.', show: 6,
          pairs: [
            { left: 'الْوَجْهُ', right: 'The face' }, { left: 'الْيَدَانِ', right: 'The arms' }, { left: 'الرَّأْسُ', right: 'The head' },
            { left: 'الرِّجْلَانِ', right: 'The feet' }, { left: 'التَّرْتِيبُ', right: 'In order' }, { left: 'الْمُوَالَاةُ', right: 'No long stop' },
          ],
        },
      },
    ],
    reviewKey: 'wd-review-quran',
    review: [
      { question: 'Which surah has the ayah of wudu?', options: ['Al-Ma’idah', 'Al-Fatihah', 'Al-Ikhlas'], answer: 0 },
      { question: 'In the ayah, what do we wash first?', options: ['The face', 'The feet', 'The head'], answer: 0 },
      { question: 'What does the ayah say about the head?', options: ['Wipe it', 'Wash it three times', 'Cover it'], answer: 0 },
      { question: 'How many must-dos are there in wudu?', options: ['Six', 'Three', 'Ten'], answer: 0 },
      { question: 'What is “at-tartib”?', options: ['Doing the parts in order', 'Using warm water', 'Saying the du‘a'], answer: 0 },
      { question: 'I wash my face, go and play for a long time, and then wash my arms. What did I miss?', options: ['Al-muwalah: no long stop', 'The du‘a', 'Bismillah'], answer: 0 },
    ],
  },
  {
    id: 'wd-keep',
    scene: 'lake',
    title: 'Do I still have wudu?',
    arabicTitle: 'نَوَاقِضُ الْوُضُوء',
    blurb: 'What breaks wudu, and what to do when we are not sure',
    lessons: [
      {
        id: 'wd-breaks',
        memo: 'wd-memo-breaks',
        title: 'What breaks wudu',
        arabicTitle: 'نَوَاقِضُ الْوُضُوء',
        intro: 'Our wudu stays with us until something breaks it. Then we make a new one before we pray.',
        lines: [
          { ar: 'لَا تُقْبَلُ صَلَاةٌ بِغَيْرِ طُهُورٍ', tr: 'Lā tuqbalu ṣalātun bi-ghayri ṭuhūr', en: 'No salah is accepted without purity.', source: 'Sahih Muslim 224' },
        ],
        points: [{ art: 'door', en: 'Going to the toilet' }, { art: 'wind', en: 'Passing wind' }, { art: 'bed', en: 'Sleeping deeply' }, { art: 'dizzy', en: 'Fainting' }],
        note: 'There are a few more, and your teacher will explain them. Eating, drinking and talking do not break your wudu. The scholars differ about camel meat, so ask your teacher.',
        activity: {
          id: 'wd-play-breaks', kind: 'sort', module: 'wudu', title: 'Is my wudu broken?', intro: 'Do I still have it, or do I need a new one?',
          buckets: ['I still have wudu', 'I need a new wudu'],
          items: [
            { text: 'I ate an apple', bucket: 0 }, { text: 'I went to the toilet', bucket: 1 }, { text: 'I drank some water', bucket: 0 }, { text: 'I passed wind', bucket: 1 },
            { text: 'I talked with my friend', bucket: 0 }, { text: 'I slept in my bed all night', bucket: 1 }, { text: 'I got mud on my shoes', bucket: 0 }, { text: 'I fainted', bucket: 1 },
          ],
        },
      },
      {
        id: 'wd-sure',
        memo: 'wd-memo-sure',
        title: 'I’m not sure!',
        arabicTitle: 'الْيَقِينُ وَالشَّكّ',
        intro: 'Sometimes we wonder, “Did my wudu break?” Keep what you are sure about. If you are sure you made wudu, and only think it may have broken, you still have it.',
        lines: [],
        proof: { ar: 'لَا يَنْصَرِفْ حَتَّى يَسْمَعَ صَوْتًا أَوْ يَجِدَ رِيحًا', tr: 'Lā yanṣarif ḥattā yasma‘a ṣawtan aw yajida rīḥā', en: 'He should not leave until he hears a sound or notices a smell.', source: 'Sahih al-Bukhari 177; Sahih Muslim 361' },
        points: ['Sure I made wudu, not sure it broke: I still have it.', 'Sure it broke, not sure I made it again: I make wudu.'],
        activity: {
          id: 'wd-play-sure', kind: 'blanks', module: 'wudu', title: 'What do I do now?', intro: 'Finish each little story.',
          items: [
            { text: 'I made wudu. My tummy moved, but I heard nothing and smelled nothing. ___', answer: 'I still have wudu.', options: ['I still have wudu.', 'I need a new wudu.'] },
            { text: 'I went to the toilet. I can’t remember if I made wudu after it. ___', answer: 'I make wudu.', options: ['I make wudu.', 'I just pray.'] },
            { text: 'I am in salah, and I think, “Did my wudu break?” I’m not sure. ___', answer: 'I carry on praying.', options: ['I carry on praying.', 'I stop and leave.'] },
            { text: 'I made wudu for Dhuhr. It is ‘Asr now, and nothing broke it. ___', answer: 'I can pray with it.', options: ['I can pray with it.', 'I am not allowed to pray.'] },
          ],
        },
      },
    ],
    reviewKey: 'wd-review-keep',
    review: [
      { question: 'Which one breaks wudu?', options: ['Going to the toilet', 'Drinking water', 'Talking'], answer: 0 },
      { question: 'I slept all night. Do I need a new wudu for Fajr?', options: ['Yes', 'No', 'Only if it is cold'], answer: 0 },
      { question: 'I ate an apple after wudu. What now?', options: ['I still have my wudu', 'My wudu is broken', 'I wash only my mouth and hands'], answer: 0 },
      { question: 'I am sure I made wudu, but not sure that it broke. What now?', options: ['I still have my wudu', 'I must make it again', 'I can’t pray today'], answer: 0 },
      { question: 'Is salah accepted without purity?', options: ['No', 'Yes', 'Only on Fridays'], answer: 0 },
    ],
  },
];

// ---------------------------------------------------------------------------
// The four parts, and the texts to learn by heart
// ---------------------------------------------------------------------------

export const WUDU_PARTS: CoursePart[] = [
  { number: 1, title: 'Know my wudu', blurb: 'What wudu is, and the gifts Allah gives us for it.', topics: ['wd-what', 'wd-gifts'] },
  { number: 2, title: 'Make my wudu', blurb: 'Every step, and how to make it beautiful.', topics: ['wd-steps', 'wd-best'] },
  { number: 3, title: 'Keep my wudu', blurb: 'What the Qur’an tells us, and what breaks our wudu.', topics: ['wd-quran', 'wd-keep'] },
  { number: 4, title: 'Do it all', blurb: 'Make a whole wudu, light the lamps, and show what you know.', topics: [] },
];

const itemsOf = ({ memo, title, lines }: TopicLesson): PassageItem[] => lines.map((line, i) => ({ id: `${memo}:${i}`, name: line.label ?? title, line }));
const lessonItems = (id: string) => itemsOf(WUDU_TOPICS.flatMap((t) => t.lessons).find((l) => l.id === id)!);
const hadith = (id: string, topic: string, title: string, when: string): Passage => {
  const items = lessonItems(id);
  return { id, topic, title, when, items, chunks: items.flatMap(chunksOf) };
};

/** The du‘a and the ayah keep the ids they have in the Salah Course, so a line known by heart there is known here too. */
export const WUDU_PASSAGES: Passage[] = [
  { ...AFTER, topic: 'wd-dua', title: 'The du‘a after wudu', when: 'When we finish our wudu' },
  hadith('wd-key', 'wd-what', 'The key to salah', 'A hadith about being pure'),
  hadith('wd-sins', 'wd-gifts', 'Sins wash away', 'A hadith about the gift of wudu'),
  hadith('wd-cold', 'wd-gifts', 'Even when it is hard', 'What raises us higher'),
  hadith('wd-spots', 'wd-best', 'Make it fully', 'What the Prophet ﷺ told us about washing well'),
  { ...AYAH, topic: 'wd-quran', items: AYAH.items.map((i) => ({ ...i, line: { ...i.line, audio: 'ayah-of-wudu' } })) },
  { id: 'wd-fard', topic: 'wd-quran', title: 'The 6 must-dos', when: 'What wudu cannot be without', list: true, items: lessonItems('wd-fard'), chunks: FARD.map(({ ar, tr, en }) => ({ ar, tr, en })) },
  hadith('wd-breaks', 'wd-keep', 'No salah without purity', 'A hadith about wudu and salah'),
];
