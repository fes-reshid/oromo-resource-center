// The final examination of the Salah Course. First six parts to answer on the screen, for 50 marks.
// Then two rak‘ahs, which the student films and a teacher marks, for the other 50.
// The questions are put together from the lessons in components/course/examPaper.ts. Only what is new is written here.

import type { MatnLine } from './course-topics';

export type ExamPartId = 'know' | 'order' | 'where' | 'words' | 'kind' | 'stories';

export interface ExamPart {
  id: ExamPartId;
  title: string;
  help: string;
  marks: number;
}

export const EXAM_PARTS: ExamPart[] = [
  { id: 'know', title: 'What I know', help: 'Pick the right answer.', marks: 10 },
  { id: 'order', title: 'One rak‘ah in order', help: 'Tap what comes first, then what comes next, until all ten have a number.', marks: 10 },
  { id: 'where', title: 'Where do I say it?', help: 'Read the words. Where in the salah do they belong?', marks: 8 },
  { id: 'words', title: 'The missing word', help: 'Say the line. Which word has gone?', marks: 8 },
  { id: 'kind', title: 'Which kind is it?', help: 'A condition, a pillar, a wajib or a sunnah?', marks: 8 },
  { id: 'stories', title: 'What should they do?', help: 'Read the story and help them.', marks: 6 },
];

export const WRITTEN_MARKS = EXAM_PARTS.reduce((n, p) => n + p.marks, 0); // 50

export const EXAM_DUA: MatnLine = {
  label: 'When something is hard',
  ar: 'اللَّهُمَّ لاَ سَهْلَ إِلاَّ مَا جَعَلْتَهُ سَهْلاً، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلاً',
  tr: 'Allāhumma lā sahla illā mā ja‘altahu sahlā, wa anta taj‘alul-ḥazna idhā shi’ta sahlā',
  en: 'O Allah, nothing is easy except what You make easy, and You make the hard thing easy when You wish.',
  source: 'Hisnul Muslim; Ibn Hibban 2427',
  audio: 'when-hard',
};

export const BEFORE_WE_BEGIN = [
  'Sit somewhere quiet, and do it by yourself.',
  'Be honest. Allah sees us, also when nobody else does.',
  'There is no clock. Take your time.',
  'You can change an answer until you finish. You can also stop, and come back on this same phone or computer.',
];

export interface ExamStory {
  id: string; // keeps an answer with its story, so it never changes
  text: string;
  options: [string, string, string]; // the first one is right
  topic: string; // where it is taught
}

/** Six of these are in each examination. Every answer is taught in a lesson. */
export const EXAM_STORIES: ExamStory[] = [
  { id: 'first-tashahhud', topic: 'wajibat', text: 'Yusuf is praying Maghrib. He forgets the first tashahhud and stands up.', options: ['Make two extra sujuds for it', 'Leave the salah and start a new one', 'Nothing. It does not matter'] },
  { id: 'talking', topic: 'breaks', text: 'Ahmad is in his salah. His brother asks him, “Where is my bag?” Ahmad knows that he may not talk now.', options: ['Say nothing, and tell him after the salam', 'Answer quickly, and carry on', 'Whisper the answer, because a whisper is fine'] },
  { id: 'laughing', topic: 'breaks', text: 'Two friends are praying. Something funny happens, and Musa laughs out loud.', options: ['Start his salah again', 'Carry on, and make two extra sujuds', 'Carry on, because laughing is only a small thing'] },
  { id: 'opening-dua', topic: 'sunan', text: 'Hawa is reciting al-Fatihah. She remembers that she did not say the opening du‘a.', options: ['Carry on. Her salah counts', 'Stop, and start again from the takbir', 'Go and make wudu again'] },
  { id: 'one-sujud', topic: 'wajibat', text: 'Ibrahim made only one sujud in this rak‘ah. He remembers it while he is still in his salah.', options: ['Go back, do the sujud, then make two extra sujuds', 'Carry on, because one sujud is enough for a rak‘ah', 'Carry on, and say “Rabbighfir li” one more time'] },
  { id: 'no-surah', topic: 'sunan', text: 'Zahra has recited al-Fatihah. Now she cannot remember any surah to recite after it.', options: ['Go into ruku‘. The surah is a sunnah', 'Leave the salah until she remembers', 'Say at-Tahiyyat while she is standing'] },
  { id: 'dirty-clothes', topic: 'conditions', text: 'Maryam is ready to pray. Then she sees something impure on her dress.', options: ['Wash it off, or put on a clean dress', 'Pray in it. Only the heart has to be clean', 'Pray, but make the salah shorter than usual'] },
  { id: 'too-early', topic: 'conditions', text: 'Bilal has made wudu for Dhuhr, but the time of Dhuhr has not come in yet.', options: ['Wait until the time comes in', 'Pray Dhuhr now, because he is ready', 'Pray half of it now and half of it later'] },
  { id: 'no-wudu', topic: 'purity', text: 'It is time for ‘Asr. Sumayya has been to the toilet since she last made wudu.', options: ['Make wudu, then pray', 'Pray. One wudu is enough for the day', 'Wash her hands, then pray'] },
  { id: 'which-way', topic: 'conditions', text: 'Khalid is at a friend’s house. He wants to pray, but he does not know where the Qiblah is.', options: ['Find out first, then pray', 'Face the biggest window', 'Turn a little in every rak‘ah'] },
  { id: 'sick', topic: 'pillars', text: 'Fatuma is sick today, and she is not able to stand up.', options: ['Pray sitting down', 'Pray only the salam', 'Leave her salah until she is well'] },
  { id: 'too-fast', topic: 'pillars', text: 'Adam goes into ruku‘ and comes straight up again. He was not still for a moment.', options: ['Slow down. Being still is a pillar', 'Nothing. A fast salah is a good salah', 'Say Ameen louder to make up for it'] },
  { id: 'behind-imam', topic: 'words-of-salah', text: 'You are praying behind an imam. He rises and says “Sami‘allahu liman hamidah”.', options: ['Say “Rabbana wa lakal-hamd”', 'Say “Subhana Rabbiyal-A‘la”', 'Say “Ameen”'] },
];

// ---------------------------------------------------------------------------
// Two rak‘ahs, on film
// ---------------------------------------------------------------------------

/** What the teacher looks at. Each one has five marks, so together they make the other half of the examination. */
export const RAKAH_MARKS = [
  { id: 'takbir', title: 'The opening takbir', text: 'Standing up straight, facing the Qiblah' },
  { id: 'fatihah', title: 'Al-Fatihah', text: 'Every ayah, clear and calm' },
  { id: 'ruku', title: 'Ruku‘', text: 'A flat back, still, with its words' },
  { id: 'rise', title: 'Rising from ruku‘', text: 'Standing up straight before going down' },
  { id: 'sujud', title: 'Sujud', text: 'On seven body parts, still, with its words' },
  { id: 'between', title: 'Between the two sujuds', text: 'Sitting up, and saying “Rabbighfir li”' },
  { id: 'second', title: 'The second rak‘ah', text: 'Everything in its right order again' },
  { id: 'tahiyyat', title: 'At-Tahiyyat', text: 'From the start to the shahadah' },
  { id: 'salawat', title: 'Salawat and the last du‘a', text: 'Before the salam' },
  { id: 'calm', title: 'Calm to the end', text: 'No rushing, then the salam right and left' },
] as const;

export const FULL_MARK = 5; // for each of the ten
export const RAKAH_TOTAL = RAKAH_MARKS.length * FULL_MARK; // 50

/** The name of the teacher’s marks in the student’s progress. They are found by it, so it never changes. */
export const RAKAH_TOPIC = 'Final examination: two rak‘ahs';

export const FILM_READY = [
  'A grown-up at home knows that I am making this film.',
  'I have wudu. My body, my clothes and my place are clean.',
  'I am covered properly, and my mat points to the Qiblah.',
  'It is a good time: after Dhuhr, Maghrib or ‘Isha, when we pray two sunnah rak‘ahs anyway.',
];

export const FILM_PLACE = [
  'Turn the phone on its side, so that the film is wide.',
  'Stand it on a chair or some books beside your mat, about three big steps away.',
  'Look at the screen: the whole mat is in the picture, with room above your head.',
];

export const FILM_PRAY = [
  'Start the camera of your phone, then walk to your mat.',
  'Pray two rak‘ahs for Allah, calmly, and forget the phone.',
  'Say the words so that the phone can hear them.',
  'After the two salams, stop the camera.',
];

export const FILM_CHECK = [
  'I can see my whole body, also in sujud.',
  'I can hear my words.',
  'I was still in every position.',
  'It goes from the opening takbir to the second salam.',
];
