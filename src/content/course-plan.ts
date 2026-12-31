// How the January workshop is arranged: the four parts students see, and the class plan for teachers.
// The workshop runs from 25 December 2026 to 20 January 2027, 5 to 6 days a week, which gives about 20 to 23 classes.

export interface CoursePart {
  number: number;
  title: string;
  blurb: string;
  topics: string[]; // topic ids; the last part is the whole-salah practice and the final examination
}

export const PARTS: CoursePart[] = [
  { number: 1, title: 'Get ready', blurb: 'Get clean, and learn what salah is and why we pray.', topics: ['purity', 'salah'] },
  { number: 2, title: 'Know my prayer', blurb: 'Learn what every salah needs, what makes it beautiful, and what breaks it.', topics: ['conditions', 'pillars', 'wajibat', 'sunan', 'breaks'] },
  { number: 3, title: 'Say my prayer', blurb: 'Learn the words by heart, from the opening takbir to the salam.', topics: ['standing', 'words-of-salah'] },
  { number: 4, title: 'Pray it all', blurb: 'Put everything together, from start to finish.', topics: [] },
];

export interface ClassPlan {
  part: number;
  title: string;
  teach: string;
  memorise: string;
  together: string;
  home: string;
  open: { topic?: string; part?: string; text?: string }; // where the lesson is in the course
}

/** One class after another. The number of a class is its place in this list. */
export const CLASSES: ClassPlan[] = [
  {
    part: 1,
    title: 'Clean and ready',
    teach: 'What taharah is, why we make wudu, and the steps of wudu. Then the manners of eating.',
    memorise: '“Purity is half of faith”, and the words we say after wudu.',
    together: 'One student makes wudu while the class calls out the next step.',
    home: 'Make wudu in front of your family and tell them each step.',
    open: { topic: 'purity' },
  },
  {
    part: 1,
    title: 'What salah is, why we pray and how',
    teach: 'What salah is, why we pray, and the shape of one rak‘ah.',
    memorise: '“Indeed, prayer prohibits immorality and wrongdoing.” Then “Pray as you have seen me praying.”',
    together: 'Each student says one reason why we pray. Then make straight rows and do the movements slowly, without words.',
    home: 'Pray one salah next to a grown-up.',
    open: { topic: 'salah' },
  },
  {
    part: 2,
    title: 'The 9 conditions of salah',
    teach: 'What a condition is, then conditions 1 to 9 in order.',
    memorise: 'The 9 conditions in two groups: 1 to 5, and 6 to 9.',
    together: 'Watch the video and say each name with it. Put cards of the conditions in order. Then find the Qiblah.',
    home: 'Get ready for one salah, and say each condition as you do it.',
    open: { topic: 'conditions' },
  },
  {
    part: 2,
    title: 'The 14 pillars',
    teach: 'What a pillar is, then pillars 1 to 14 in order.',
    memorise: 'The 14 pillars in three groups: 1 to 3, 4 to 8, and 9 to 14.',
    together: 'Write each pillar on a card. Give out the cards, and the class stands in the right order.',
    home: 'Say the 14 pillars to someone.',
    open: { topic: 'pillars' },
  },
  {
    part: 2,
    title: 'The 8 wajibat, and if we forget',
    teach: 'The 8 wajibat, then what to do when we forget a pillar or a wajib.',
    memorise: 'The 8 wajibat in order.',
    together: 'The teacher calls out a part of salah. The class answers: pillar or wajib?',
    home: 'Play “Put it in order” with the 8 wajibat.',
    open: { topic: 'wajibat' },
  },
  {
    part: 2,
    title: 'The sunan and their du‘as',
    teach: 'The sunan we say, the sunan we do, and four short du‘as of the salah.',
    memorise: 'One of the four du‘as. Each student chooses.',
    together: 'In pairs, one student shows a sunnah, and the other says its name.',
    home: 'Open “All the du‘as”, listen to one and say it aloud. It lights your first lantern.',
    open: { topic: 'sunan' },
  },
  {
    part: 2,
    title: 'What breaks the salah, and a review',
    teach: 'Mubxilaatu salaati: the 8 things that break the salah, and what does not break it.',
    memorise: 'The 8 things in order.',
    together: 'Two teams answer the topic challenges of Parts 1 and 2 on the big screen.',
    home: 'Tell your family three things that break the salah, and one that does not.',
    open: { topic: 'breaks' },
  },
  {
    part: 3,
    title: 'Starting the prayer',
    teach: 'The opening takbir, the opening du‘a and seeking refuge with Allah.',
    memorise: '“Subhanaka Allahumma…”, all four parts.',
    together: 'Sit in a circle. Each student says the next part of the du‘a.',
    home: 'Golden beads: say the opening du‘a ten times.',
    open: { topic: 'standing', part: 'say-opening' },
  },
  {
    part: 3,
    title: 'Al-Fatihah, ayat 1 to 4',
    teach: 'What the first four ayat mean, and how Allah answers us.',
    memorise: 'Ayat 1 to 4, with every letter said well.',
    together: 'Repeat each ayah after the teacher. Then the teacher listens to every student.',
    home: 'Recite ayat 1 to 4 to a parent.',
    open: { topic: 'standing', part: 'say-fatihah' },
  },
  {
    part: 3,
    title: 'Al-Fatihah, ayat 5 to 7',
    teach: 'What we ask Allah for, and why we say Ameen.',
    memorise: 'Ayat 5 to 7, then the whole surah.',
    together: 'Recite the whole surah in pairs. One recites and one listens.',
    home: 'Play “Say it to someone” with al-Fatihah.',
    open: { topic: 'standing', part: 'memorise', text: 'fatihah' },
  },
  {
    part: 3,
    title: 'Al-Ikhlas, and everything we say standing',
    teach: 'What al-Ikhlas means, and when we recite a surah.',
    memorise: 'Surah al-Ikhlas.',
    together: 'Stand in rows and say it all, from the opening takbir to the end of the surah.',
    home: 'Say the same words in your own salah.',
    open: { topic: 'standing', part: 'say-ikhlas' },
  },
  {
    part: 3,
    title: 'Ruku‘ and rising',
    teach: 'How to bow with a flat back, how to rise, and what we say.',
    memorise: '“Subhana Rabbiyal-‘Adhim”, “Sami‘allahu liman hamidah” and “Rabbana wa lakal-hamd”.',
    together: 'Bow and rise slowly together. Everyone stays still until the words are finished.',
    home: 'Show your family a still, straight ruku‘. Light one more lantern: a du‘a for ruku‘.',
    open: { topic: 'words-of-salah', part: 'say-ruku' },
  },
  {
    part: 3,
    title: 'Sujud and sitting',
    teach: 'The seven body parts of sujud, and the sitting between the two sujuds.',
    memorise: '“Subhana Rabbiyal-A‘la” and “Rabbighfir li”.',
    together: 'In pairs, check each other’s seven body parts in sujud.',
    home: 'Play “Match the meaning” with the words of sujud. Light one more lantern: a du‘a for sujud.',
    open: { topic: 'words-of-salah', part: 'say-sujud' },
  },
  {
    part: 3,
    title: 'Practice day: one full rak‘ah',
    teach: 'Nothing new today. Fix the small mistakes you have noticed.',
    memorise: 'Everything from the opening takbir to the second sujud.',
    together: 'Practise one rak‘ah in rows, slowly, with the words said aloud.',
    home: 'Practise my whole salah: Fajr, with the words showing.',
    open: { part: 'pray' },
  },
  {
    part: 3,
    title: 'At-Tahiyyat, parts 1 to 3',
    teach: 'What we are saying to Allah, and the peace we send on the Prophet ﷺ and on each other.',
    memorise: 'At-Tahiyyat, parts 1 to 3.',
    together: 'Say it with some words covered on the board. Cover more each time.',
    home: 'Golden beads: say each part ten times.',
    open: { topic: 'words-of-salah', part: 'say-tahiyyat' },
  },
  {
    part: 3,
    title: 'At-Tahiyyat, parts 4 and 5',
    teach: 'The shahadah inside our salah, and when to raise the finger.',
    memorise: 'Parts 4 and 5, then all of at-Tahiyyat.',
    together: 'Pass it around the circle, one part each, until nobody needs help.',
    home: 'Play “Vanishing words” with at-Tahiyyat.',
    open: { topic: 'words-of-salah', part: 'memorise', text: 'tahiyyat' },
  },
  {
    part: 3,
    title: 'Salawat, parts 1 and 2',
    teach: 'Why we send salawat, and who Ibrahim (peace be upon him) is.',
    memorise: '“Allahumma salli ‘ala Muhammad…”, parts 1 and 2.',
    together: 'The teacher says a part, and the class says what comes next.',
    home: 'Golden beads: say parts 1 and 2 ten times.',
    open: { topic: 'words-of-salah', part: 'say-salawat' },
  },
  {
    part: 3,
    title: 'Salawat, parts 3 and 4',
    teach: 'The difference between the two halves: “salli” and “barik”.',
    memorise: '“Allahumma barik ‘ala Muhammad…”, then all of the salawat.',
    together: 'Two groups. One says the first half and the other says the second. Then swap.',
    home: 'Play “What comes next?” with the salawat.',
    open: { topic: 'words-of-salah', part: 'memorise', text: 'salawat' },
  },
  {
    part: 3,
    title: 'The last du‘a and the salam',
    teach: 'The four things we ask Allah to protect us from, how to end the salah, and what we say after it.',
    memorise: 'The four protections and the salam. Then “Astaghfirullah” three times, and “You are Peace”.',
    together: 'Sit together and say it all: at-Tahiyyat, salawat, the last du‘a and the salam.',
    home: 'Teach the four protections to someone at home.',
    open: { topic: 'words-of-salah', part: 'say-ending' },
  },
  {
    part: 4,
    title: 'Fajr and Maghrib from start to end',
    teach: 'How two and three rak‘ahs are put together, and where the first sitting goes.',
    memorise: 'All the words, with only the first letters to help.',
    together: 'Practise Fajr and then Maghrib in rows. The teacher walks around and helps.',
    home: 'Practise my whole salah: Maghrib, with first letters only.',
    open: { part: 'pray' },
  },
  {
    part: 4,
    title: 'Four rak‘ahs, and the final examination',
    teach: 'Dhuhr, ‘Asr and ‘Isha: what changes in the last two rak‘ahs.',
    memorise: 'All the words from memory.',
    together: 'Practise four rak‘ahs. Then open the final examination, and show the class how it works.',
    home: 'Take the final examination. Then film your two rak‘ahs and send the film to your teacher, or get ready to pray them in class.',
    open: { part: 'final' },
  },
  {
    part: 4,
    title: 'Show what you know',
    teach: 'Students who sent no film pray their two rak‘ahs aloud in front of the teacher, who marks them.',
    memorise: 'Nothing new. Each student says one text they know by heart.',
    together: 'Certificates and prizes, with the families watching.',
    home: 'Keep praying all five, and keep saying your lines so you never lose them.',
    open: { part: 'pray' },
  },
];

/** The same shape for every class, so students always know what comes next. */
export const CLASS_SHAPE = [
  'Say last lesson’s lines together',
  'Teach the new lesson',
  'Learn the new lines: listen, repeat, then hide some words',
  'Do it together',
  'Give the home practice',
];
