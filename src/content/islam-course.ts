// “Keep My Islam Safe”: the ten things that break Islam, from the poster of the Oromo Resource Centre.
//
// The list and its order are those of the poster. Each number has a lesson that says what it means and, above all, what
// keeps us safe from it. The list is taught for looking after our own Islam and never for judging other people: the
// poster’s important note comes before the first number, and every lesson after it shows it again.
// Every Arabic text, reference and explanation here should be checked by the workshop's teachers before it is relied on.

import { chunksOf, type Passage, type PassageItem } from './course-passages';
import type { CoursePart } from './course-plan';
import type { MatnLine, Topic } from './course-topics';

export const POSTER = { src: '/posters/ten-things-that-break-islam.jpg', title: 'The Ten Things That Break Islam', arabic: 'نَوَاقِضُ الْإِسْلَامِ الْعَشَرَةُ' };
const FROM_POSTER = `ORC poster: ${POSTER.title}`;

// ---------------------------------------------------------------------------
// The poster
// ---------------------------------------------------------------------------

export interface Thing {
  line: MatnLine;
  short: string; // its name in a few words
  memory: string; // key for “known by heart”; changing it loses what students already know
  keeper: string; // what keeps me safe from it
  art: string;
  lesson: [topic: string, lesson: string];
}

const THINGS: [key: string, short: string, ar: string, tr: string, en: string, keeper: string, art: string, topic: string][] = [
  ['ten-1-3:0', 'Shirk', 'الشِّرْكُ بِاللَّهِ', 'Ash-shirku billāh', 'Worshipping anyone besides Allah. Praying, asking, or bowing to anyone besides Allah.', 'I worship Allah alone.', 'kaabah', 'is-tawhid'],
  ['ten-1-3:1', 'Someone between me and Allah', 'اتِّخَاذُ الْوَسَائِطِ بَيْنَ الْعَبْدِ وَرَبِّهِ', 'Ittikhādhul-wasā’iṭi baynal-‘abdi wa rabbih', 'Taking mediators between you and Allah. Calling on them, asking them for help, and depending on them.', 'I ask Allah myself. He is near, and He hears me.', 'dua', 'is-tawhid'],
  ['ten-1-3:2', 'Doubting the truth', 'عَدَمُ تَكْفِيرِ الْمُشْرِكِينَ، أَوِ الشَّكُّ فِي كُفْرِهِمْ، أَوْ تَصْحِيحُ مَذْهَبِهِمْ', '‘Adamu takfīril-mushrikīn, awish-shakku fī kufrihim, aw taṣḥīḥu madhhabihim', 'Rejecting or doubting that those who do clear Shirk are disbelievers, or saying their way is right.', 'I am sure that Islam is the truth.', 'lanterns', 'is-tawhid'],
  ['ten-4-6:0', 'Thinking another way is better', 'اعْتِقَادُ أَنَّ هَدْيَ غَيْرِ الرَّسُولِ ﷺ أَفْضَلُ مِنْ هَدْيِهِ', 'I‘tiqādu anna hadya ghayrir-rasūli afḍalu min hadyih', 'Believing another way is better than the way of Prophet Muhammad ﷺ. Like believing human laws are better than the law of Allah and His Messenger.', 'The best way is the way of Prophet Muhammad ﷺ.', 'compass', 'is-sunnah'],
  ['ten-4-6:1', 'Hating something he brought', 'بُغْضُ شَيْءٍ مِمَّا جَاءَ بِهِ الرَّسُولُ ﷺ، وَلَوْ عَمِلَ بِهِ', 'Bughḍu shay’in mimmā jā’a bihir-rasūl, wa law ‘amila bih', 'Hating something taught by Prophet Muhammad ﷺ, even if you do it.', 'I love everything the Prophet ﷺ brought us.', 'heart', 'is-sunnah'],
  ['ten-4-6:2', 'Making fun of Islam', 'الِاسْتِهْزَاءُ بِالْإِسْلَامِ أَوْ بِثَوَابِهِ أَوْ بِعِقَابِهِ', 'Al-istihzā’u bil-islām, aw bithawābih, aw bi‘iqābih', 'Making fun of Islam, its reward or its punishment.', 'I respect everything in Islam, and I never joke about it.', 'mushaf', 'is-sunnah'],
  ['ten-7-10:0', 'Magic', 'السِّحْرُ، وَمِنْهُ الصَّرْفُ وَالْعَطْفُ', 'As-siḥru, wa minhuṣ-ṣarfu wal-‘aṭf', 'Doing magic. Magic separates people falsely, and it is disbelief.', 'I ask Allah to protect me, and I stay away from magic.', 'shield', 'is-path'],
  ['ten-7-10:1', 'Helping against the Muslims', 'مُظَاهَرَةُ الْمُشْرِكِينَ وَمُعَاوَنَتُهُمْ عَلَى الْمُسْلِمِينَ', 'Muẓāharatul-mushrikīna wa mu‘āwanatuhum ‘alal-muslimīn', 'Helping those who fight Muslims, against Muslims.', 'I stand with my Muslim brothers and sisters.', 'wall', 'is-path'],
  ['ten-7-10:2', 'Thinking some people can leave his way', 'اعْتِقَادُ أَنَّ بَعْضَ النَّاسِ يَجُوزُ لَهُمُ الْخُرُوجُ عَنْ شَرِيعَةِ مُحَمَّدٍ ﷺ', 'I‘tiqādu anna ba‘ḍan-nāsi yajūzu lahumul-khurūju ‘an sharī‘ati Muḥammad', 'Believing some people do not need to follow Prophet Muhammad ﷺ.', 'Everyone follows the Prophet ﷺ, and so do I.', 'globe', 'is-path'],
  ['ten-7-10:3', 'Turning away from Islam', 'الْإِعْرَاضُ عَنْ دِينِ اللَّهِ، فَلَا يَتَعَلَّمُهُ وَلَا يَعْمَلُ بِهِ', 'Al-i‘rāḍu ‘an dīnillāh, falā yata‘allamuhu wa lā ya‘malu bih', 'Turning away from Islam completely, not learning it and not doing it.', 'I keep learning Islam, and I live by it.', 'learn', 'is-path'],
];

/** The ten things, in the order of the poster. */
export const TEN: Thing[] = THINGS.map(([key, short, ar, tr, en, keeper, art, topic], i) => ({
  short,
  line: { label: `Number ${i + 1}`, ar, tr, en, source: FROM_POSTER, name: true },
  memory: `memo-${key}`,
  keeper,
  art,
  lesson: [topic, `is-${i + 1}`],
}));

/** In “Ten golden shields”: the two wrong choices for each number. */
export const TEN_CHOICES: [number, number][] = [[6, 9], [7, 3], [4, 8], [0, 5], [1, 7], [2, 6], [9, 3], [5, 0], [4, 1], [8, 2]];

export const NOTE: MatnLine = {
  label: 'Important note',
  ar: 'لَا نُكَفِّرُ شَخْصًا مُعَيَّنًا إِلَّا بِعِلْمٍ، وَتَحَقُّقِ الشُّرُوطِ، وَانْتِفَاءِ الْمَوَانِعِ، وَهَذَا لِأَهْلِ الْعِلْمِ',
  tr: 'Lā nukaffiru shakhṣan mu‘ayyanan illā bi‘ilm, wa taḥaqquqish-shurūṭ, wantifā’il-mawāni‘, wa hādhā li-ahlil-‘ilm',
  en: 'We do not call a specific person a disbeliever without knowledge. This is for scholars.',
  source: FROM_POSTER,
};

// ---------------------------------------------------------------------------
// The lessons
// ---------------------------------------------------------------------------

const AYAH_FIRM: MatnLine = {
  label: 'From the Qur’an',
  ar: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً إِنَّكَ أَنْتَ الْوَهَّابُ',
  tr: 'Rabbanā lā tuzigh qulūbanā ba‘da idh hadaytanā wa hab lanā mil-ladunka raḥmah, innaka antal-Wahhāb',
  en: 'Our Lord, do not let our hearts turn away after You have guided us, and give us mercy from You. You are the One who gives and gives.',
  source: 'Qur’an 3:8',
  audio: 'ayah-firm',
};

const FROM_SHIRK: MatnLine = {
  label: 'To be safe from shirk',
  ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ أَنْ أُشْرِكَ بِكَ وَأَنَا أَعْلَمُ، وَأَسْتَغْفِرُكَ لِمَا لاَ أَعْلَمُ',
  tr: 'Allāhumma innī a‘ūdhu bika an ushrika bika wa ana a‘lam, wa astaghfiruka limā lā a‘lam',
  en: 'O Allah, I ask You to protect me from worshipping anything with You while I know it, and I ask You to forgive me for what I do not know.',
  source: 'Hisnul Muslim; Ahmad 19606',
  audio: 'dua-from-shirk',
};

const PLEASED: MatnLine = {
  label: 'Three times, morning and evening',
  ar: 'رَضِيتُ بِاللَّهِ رَبَّاً، وَبِالْإِسْلاَمِ دِيناً، وَبِمُحَمَّدٍ ﷺ نَبِيّاً',
  tr: 'Raḍītu billāhi rabbā, wa bil-islāmi dīnā, wa bi-Muḥammadin ﷺ nabiyyā',
  en: 'I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad ﷺ as my Prophet.',
  source: 'Hisnul Muslim; Sunan Abi Dawud 5072',
  audio: 'dua-pleased',
};

const lineOf = (n: number) => [TEN[n - 1].line];
const WORRY = 'If something here worries you, talk to your teacher or your parents. Allah loves to forgive those who turn back to Him.';

export const ISLAM_TOPICS: Topic[] = [
  {
    id: 'is-gift',
    scene: 'sunrise',
    title: 'The best gift',
    arabicTitle: 'نِعْمَةُ الْإِسْلَام',
    blurb: 'What Allah gave us, and what it means that something can break it',
    lessons: [
      {
        id: 'is-islam',
        memo: 'is-memo-islam',
        title: 'My Islam is a gift',
        arabicTitle: 'نِعْمَةُ الْإِسْلَام',
        intro: 'Of everything Allah gave us, the best gift is Islam. It tells us who made us, why we are here, and how to live so that Allah is pleased with us. When we have something precious, we look after it.',
        lines: [
          { ar: 'إِنَّ الدِّينَ عِنْدَ اللَّهِ الْإِسْلَامُ', tr: 'Innad-dīna ‘indallāhil-Islām', en: 'The religion with Allah is Islam.', source: 'Qur’an 3:19', audio: 'ayah-islam' },
        ],
        points: [{ art: 'gift', en: 'Allah chose Islam for us' }, { art: 'mushaf', en: 'He sent the Qur’an to guide us' }, { art: 'compass', en: 'He sent the Prophet ﷺ to show us the way' }, { art: 'gate', en: 'It is the way to Jannah' }],
        proof: {
          ar: 'الْيَوْمَ أَكْمَلْتُ لَكُمْ دِينَكُمْ وَأَتْمَمْتُ عَلَيْكُمْ نِعْمَتِي وَرَضِيتُ لَكُمُ الْإِسْلَامَ دِينًا',
          tr: 'Alyawma akmaltu lakum dīnakum wa atmamtu ‘alaykum ni‘matī wa raḍītu lakumul-islāma dīnā',
          en: 'Today I have made your religion complete for you. I have given you all of My blessing, and I have chosen Islam as your religion.',
          source: 'Qur’an 5:3',
          audio: 'ayah-gift',
        },
        activity: {
          id: 'is-play-islam', kind: 'match', module: 'islam', title: 'Words to know', intro: 'Tap a word, then tap what it means.',
          pairs: [
            { left: 'Islam', right: 'Giving ourselves to Allah, and doing what He asks' },
            { left: 'Tawhid', right: 'Worshipping Allah alone' },
            { left: 'Shirk', right: 'Worshipping anyone besides Allah' },
            { left: 'Sunnah', right: 'The way of the Prophet ﷺ' },
            { left: 'Nawaqid', right: 'Things that break something' },
          ],
        },
      },
      {
        id: 'is-breaks',
        memo: 'is-memo-breaks',
        title: 'What does “break” mean?',
        arabicTitle: 'مَا مَعْنَى النَّوَاقِض؟',
        intro: 'You know that some things break our wudu, and some things break our fast. There are also a few very big things that break a person’s Islam. The scholars wrote down ten of them, so that we can stay far away.',
        lines: [
          { ar: 'كُلُّ ابْنِ آدَمَ خَطَّاءٌ وَخَيْرُ الْخَطَّائِينَ التَّوَّابُونَ', tr: 'Kullubni Ādama khaṭṭā’, wa khayrul-khaṭṭā’īnat-tawwābūn', en: 'Every child of Adam makes mistakes, and the best of those who make mistakes are those who turn back to Allah.', source: 'Jami‘ at-Tirmidhi 2499' },
        ],
        points: [{ art: 'bed', en: 'Sleeping deeply breaks our wudu' }, { art: 'dates', en: 'Eating in the day breaks our fast' }, { art: 'poster', en: 'The ten things on the poster break Islam' }],
        note: 'Everyday mistakes do not take a Muslim out of Islam. When we do something wrong, we say sorry to Allah, stop, and do better.',
        activity: {
          id: 'is-play-breaks', kind: 'sort', module: 'islam', title: 'A mistake, or one of the ten?', intro: 'Put each card in the right basket.',
          buckets: ['A mistake. I say sorry and do better', 'One of the ten things'],
          items: [
            { text: 'I shouted at my brother', bucket: 0 }, { text: 'Praying to a statue', bucket: 1 }, { text: 'I forgot to say Bismillah', bucket: 0 }, { text: 'Doing magic', bucket: 1 },
            { text: 'I was lazy with my homework', bucket: 0 }, { text: 'Making fun of Islam', bucket: 1 }, { text: 'I broke a cup and did not say so', bucket: 0 },
          ],
        },
      },
    ],
    reviewKey: 'is-review-gift',
    review: [
      { question: 'What is the best gift Allah gave us?', options: ['Islam', 'Toys', 'A big house'], answer: 0 },
      { question: 'What is Tawhid?', options: ['Worshipping Allah alone', 'Being strong', 'Travelling'], answer: 0 },
      { question: 'What does “nawaqid” mean?', options: ['Things that break something', 'Things that are lost', 'Things we eat'], answer: 0 },
      { question: 'I was unkind to my sister. What do I do?', options: ['Say sorry to her and to Allah, and do better', 'Think I am not a Muslim any more', 'Do it again'], answer: 0 },
      { question: 'Who are the best of those who make mistakes?', options: ['Those who turn back to Allah', 'Those who hide', 'Those who blame others'], answer: 0 },
    ],
  },
  {
    id: 'is-care',
    scene: 'library',
    title: 'Learn it with care',
    arabicTitle: 'تَنْبِيهٌ مُهِمٌّ',
    blurb: 'This list is for me, and never for judging others',
    lessons: [
      {
        id: 'is-note',
        memo: 'is-memo-note',
        title: 'The important note',
        arabicTitle: 'تَنْبِيهٌ مُهِمٌّ',
        intro: 'Before we learn the ten things, we read the note at the bottom of the poster. We learn this list to look after our own Islam. We do not use it to judge other people.',
        lines: [NOTE],
        points: [{ art: 'mirror', en: 'I look at myself first' }, { art: 'books', en: 'Judging is only for scholars' }, { art: 'ask', en: 'When I am not sure, I ask my teacher' }],
        proof: {
          ar: 'أَيُّمَا امْرِئٍ قَالَ لِأَخِيهِ يَا كَافِرُ فَقَدْ بَاءَ بِهَا أَحَدُهُمَا',
          tr: 'Ayyumamri’in qāla li-akhīhi yā kāfir, faqad bā’a bihā aḥaduhumā',
          en: 'If anyone says to his brother, “O disbeliever”, it comes back on one of the two of them.',
          source: 'Sahih Muslim 60',
        },
        note: WORRY,
        activity: {
          id: 'play-ten-note', kind: 'sort', module: 'islam', title: 'What should I do?', intro: 'Is it a good thing to do with this list, or something to leave?',
          buckets: ['I do this', 'I leave this'],
          items: [
            { text: 'Look after my own Islam', bucket: 0 }, { text: 'Tell a classmate they are not a Muslim', bucket: 1 }, { text: 'Ask my teacher when I am worried or unsure', bucket: 0 },
            { text: 'Guess about what is in someone’s heart', bucket: 1 }, { text: 'Keep learning about Allah', bucket: 0 }, { text: 'Use this list to argue with people', bucket: 1 },
          ],
        },
      },
      {
        id: 'is-kind',
        memo: 'is-memo-kind',
        title: 'Kind and fair to everyone',
        arabicTitle: 'الْقِسْطُ وَحُسْنُ الظَّنّ',
        intro: 'A Muslim is sure about Islam and has beautiful manners. We are kind and fair to our neighbours, our classmates and our family, Muslim or not. And we do not guess bad things about people.',
        lines: [
          { ar: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اجْتَنِبُوا كَثِيرًا مِنَ الظَّنِّ إِنَّ بَعْضَ الظَّنِّ إِثْمٌ', tr: 'Yā ayyuhal-ladhīna āmanuj-tanibū kathīram-minaẓ-ẓann, inna ba‘ḍaẓ-ẓanni ithm', en: 'O you who believe, stay away from a lot of guessing about people. Some guessing is a sin.', source: 'Qur’an 49:12', audio: 'ayah-no-guessing' },
        ],
        points: [{ art: 'basket', en: 'I am kind to my neighbours' }, { art: 'scales', en: 'I am fair, even when I am upset' }, { art: 'heart-lock', en: 'Only Allah knows what is in a heart' }, { art: 'speech', en: 'I speak about Islam with gentle words' }],
        proof: { ar: 'إِنَّ اللَّهَ يُحِبُّ الْمُقْسِطِينَ', tr: 'Innallāha yuḥibbul-muqsiṭīn', en: 'Allah loves those who are fair.', source: 'Qur’an 60:8', audio: 'ayah-fair' },
        activity: {
          id: 'is-play-kind', kind: 'blanks', module: 'islam', title: 'What do I say?', intro: 'Finish each little story.',
          items: [
            { text: 'My neighbour is not a Muslim, and she is sick. I ___.', answer: 'visit and help her', options: ['visit and help her', 'stay away from her'] },
            { text: 'A boy did not come to the prayer. I ___.', answer: 'think well of him', options: ['think well of him', 'say he is not a Muslim'] },
            { text: 'My friend asks me about Islam. I ___.', answer: 'answer gently', options: ['answer gently', 'shout', 'laugh at my friend'] },
            { text: 'I see something I do not understand. I ___.', answer: 'ask my teacher', options: ['ask my teacher', 'make up an answer'] },
          ],
        },
      },
    ],
    reviewKey: 'is-review-care',
    review: [
      { question: 'Who is this list for?', options: ['For me, to look after my own Islam', 'For judging my friends', 'For winning arguments'], answer: 0 },
      { question: 'Who may say that a specific person is a disbeliever?', options: ['Only scholars, with knowledge', 'Any student', 'Anyone who is angry'], answer: 0 },
      { question: 'What does Allah tell us to stay away from in Surah al-Hujurat?', options: ['A lot of guessing about people', 'Asking questions', 'Visiting our neighbours'], answer: 0 },
      { question: 'My classmate is not a Muslim. How do I treat them?', options: ['With kindness, and fairly', 'I never speak to them', 'I call them names'], answer: 0 },
      { question: 'I am worried about something in this course. What do I do?', options: ['Talk to my teacher or my parents', 'Keep it a secret', 'Stop learning'], answer: 0 },
    ],
  },
  {
    id: 'is-tawhid',
    scene: 'makkah',
    title: 'Allah alone',
    arabicTitle: 'التَّوْحِيد',
    blurb: 'Numbers 1 to 3 on the poster',
    important: NOTE.en,
    lessons: [
      {
        id: 'is-1',
        memo: 'is-memo-1',
        title: '1. Shirk',
        arabicTitle: 'الشِّرْكُ بِاللَّهِ',
        intro: 'Allah made us. He gives us everything, and He has no partner. So we pray to Him alone, ask Him alone and bow to Him alone. Giving any worship to anyone else is called shirk. It is the biggest of all wrongs, so it is number 1.',
        lines: lineOf(1),
        points: [{ art: 'mat', en: 'I pray to Allah alone' }, { art: 'dua', en: 'I make du‘a to Allah alone' }, { art: 'moon', en: 'I fast for Allah alone' }, { art: 'kaabah', en: 'I face the Ka‘bah, and I worship the Lord of the Ka‘bah' }],
        proof: {
          ar: 'وَإِذْ قَالَ لُقْمَانُ لِابْنِهِ وَهُوَ يَعِظُهُ يَا بُنَيَّ لَا تُشْرِكْ بِاللَّهِ إِنَّ الشِّرْكَ لَظُلْمٌ عَظِيمٌ',
          tr: 'Wa idh qāla Luqmānu libnihī wa huwa ya‘iẓuhū yā bunayya lā tushrik billāh, innash-shirka laẓulmun ‘aẓīm',
          en: 'Luqman said to his son, as he was teaching him: “My dear son, do not worship anything with Allah. Shirk is truly a great wrong.”',
          source: 'Qur’an 31:13',
          audio: 'ayah-luqman',
        },
        activity: {
          id: 'is-play-1', kind: 'pick', module: 'islam', title: 'Only for Allah', intro: 'Tap everything that is worship. We do it only for Allah.',
          items: [
            { text: 'Salah', right: true, art: 'mat' }, { text: 'Du‘a', right: true, art: 'dua' }, { text: 'Playing ball', right: false, art: 'ball' }, { text: 'Fasting', right: true, art: 'moon' }, { text: 'Going around the Ka‘bah', right: true, art: 'kaabah' }, { text: 'Drinking tea', right: false, art: 'tea' },
          ],
        },
      },
      {
        id: 'is-2',
        memo: 'is-memo-2',
        title: '2. Go straight to Allah',
        arabicTitle: 'اتِّخَاذُ الْوَسَائِط',
        intro: 'Some people think Allah is far away, so they call on someone else to pass their du‘a on to Him. But Allah is near. He hears you, even when you whisper. You can ask Him yourself, any time.',
        lines: lineOf(2),
        points: [{ art: 'road', en: 'I ask Allah myself, with nobody in between' }, { art: 'day-night', en: 'By day or by night, He always hears' }, { art: 'home', en: 'At home, at school, anywhere' }],
        proof: {
          ar: 'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ',
          tr: 'Wa idhā sa’alaka ‘ibādī ‘annī fa-innī qarīb, ujību da‘watad-dā‘i idhā da‘ān',
          en: 'When My servants ask you about Me: I am near. I answer the one who calls, when he calls on Me.',
          source: 'Qur’an 2:186',
          audio: 'ayah-near',
        },
        note: 'You can still ask a person for something they can do, like help with a heavy bag. And you can ask your mum, your dad or your teacher to make du‘a for you. They ask Allah too.',
        activity: {
          id: 'is-play-2', kind: 'sort', module: 'islam', title: 'Who do I ask?', intro: 'What do we ask only Allah for, and what can a person help with?',
          buckets: ['I ask only Allah', 'A person can help me'],
          items: [
            { text: 'To forgive my sins', bucket: 0 }, { text: 'To carry a heavy box', bucket: 1 }, { text: 'To give me Jannah', bucket: 0 }, { text: 'To explain a hard word', bucket: 1 },
            { text: 'To guide my heart', bucket: 0 }, { text: 'To tie my shoes', bucket: 1 }, { text: 'To send the rain', bucket: 0 },
          ],
        },
      },
      {
        id: 'is-3',
        memo: 'is-memo-3',
        title: '3. Sure about the truth',
        arabicTitle: 'الْيَقِينُ بِالْحَقّ',
        intro: 'Allah sent many prophets, and all of them said the same thing: worship Allah alone. So a Muslim is sure. Worshipping others besides Allah is disbelief, and we never say that it is right.',
        lines: lineOf(3),
        points: [{ art: 'lanterns', en: 'Every prophet called people to Allah alone' }, { art: 'sun', en: 'The truth is clear, like the sun' }],
        proof: { ar: 'إِنَّ الدِّينَ عِنْدَ اللَّهِ الْإِسْلَامُ', tr: 'Innad-dīna ‘indallāhil-Islām', en: 'The religion with Allah is Islam.', source: 'Qur’an 3:19', audio: 'ayah-islam' },
        note: 'This is about what we believe. We do not point at a person and judge them. That is for scholars. We are kind and fair to people, and we hope that Allah guides them.',
        activity: {
          id: 'is-play-3', kind: 'order', module: 'islam', title: 'One message', intro: 'These prophets all called people to worship Allah alone. Tap them in order, from the first to the last.',
          items: ['Adam, peace be upon him', 'Nuh, peace be upon him', 'Ibrahim, peace be upon him', 'Musa, peace be upon him', '‘Isa, peace be upon him', 'Muhammad ﷺ'],
        },
      },
    ],
    reviewKey: 'is-review-tawhid',
    review: [
      { question: 'What is number 1 on the poster?', options: ['Shirk: worshipping anyone besides Allah', 'Making fun of Islam', 'Doing magic'], answer: 0 },
      { question: 'Who told his son, “Do not worship anything with Allah”?', options: ['Luqman', 'Pharaoh', 'A king'], answer: 0 },
      { question: 'You want to ask Allah for something. What do you do?', options: ['Ask Him yourself. He is near', 'Ask someone who has died', 'Wait until you are older'], answer: 0 },
      { question: 'Can I ask my dad to carry a heavy bag?', options: ['Yes, that is something he can do', 'No, never'], answer: 0 },
      { question: 'What did every prophet teach?', options: ['To worship Allah alone', 'To build big houses', 'To follow the stars'], answer: 0 },
      { question: 'Can we say that worshipping others besides Allah is right?', options: ['No, never', 'Yes, to be polite', 'Only sometimes'], answer: 0 },
    ],
  },
  {
    id: 'is-sunnah',
    scene: 'madinah',
    title: 'The way of the Prophet ﷺ',
    arabicTitle: 'هَدْيُ الرَّسُولِ ﷺ',
    blurb: 'Numbers 4 to 6 on the poster',
    important: NOTE.en,
    lessons: [
      {
        id: 'is-4',
        memo: 'is-memo-4',
        title: '4. The best way',
        arabicTitle: 'خَيْرُ الْهُدَى',
        intro: 'Allah sent the Prophet ﷺ to show us how to live: how to pray, how to eat, how to treat people. Nobody has a better way than his way, because Allah taught him.',
        lines: [...lineOf(4), { label: 'What he taught us', ar: 'خَيْرُ الْهُدَى هُدَى مُحَمَّدٍ', tr: 'Khayrul-hudā hudā Muḥammad', en: 'The best way is the way of Muhammad.', source: 'Sahih Muslim 867' }],
        points: [{ art: 'compass', en: 'He shows me the way to Jannah' }, { art: 'mat', en: 'How to pray' }, { art: 'dates', en: 'How to eat' }, { art: 'bed', en: 'How to sleep' }],
        proof: {
          ar: 'لَقَدْ كَانَ لَكُمْ فِي رَسُولِ اللَّهِ أُسْوَةٌ حَسَنَةٌ لِمَنْ كَانَ يَرْجُو اللَّهَ وَالْيَوْمَ الْآخِرَ وَذَكَرَ اللَّهَ كَثِيرًا',
          tr: 'Laqad kāna lakum fī rasūlillāhi uswatun ḥasanatul-liman kāna yarjullāha wal-yawmal-ākhira wa dhakarallāha kathīrā',
          en: 'In the Messenger of Allah you have a beautiful example to follow, for whoever hopes for Allah and the Last Day, and remembers Allah often.',
          source: 'Qur’an 33:21',
          audio: 'ayah-example',
        },
        note: 'Rules that keep us safe, like the rules of the road and of your school, are good to follow. This number is about thinking that someone else’s way is better than what Allah and His Messenger ﷺ taught us.',
        activity: {
          id: 'is-play-4', kind: 'match', module: 'islam', title: 'His way ﷺ, every day', intro: 'Tap a moment, then tap what the Prophet ﷺ taught us.',
          pairs: [
            { left: 'I start to eat', right: 'I say Bismillah and use my right hand' },
            { left: 'I meet a Muslim', right: 'I say “Assalamu alaikum”' },
            { left: 'I sneeze', right: 'I say “Alhamdulillah”' },
            { left: 'I go into the masjid', right: 'I put my right foot in first' },
            { left: 'I go to bed', right: 'I make wudu and lie on my right side' },
          ],
        },
      },
      {
        id: 'is-5',
        memo: 'is-memo-5',
        title: '5. I love what he brought',
        arabicTitle: 'مَحَبَّةُ مَا جَاءَ بِهِ الرَّسُولُ ﷺ',
        intro: 'We love Allah, so we love everything He sent with His Messenger ﷺ. Really hating something he brought, deep in the heart, breaks Islam, even for a person who still does it.',
        lines: lineOf(5),
        points: [{ art: 'heart', en: 'I love what Allah loves' }, { art: 'dawn-clock', en: 'Fajr is hard, and I still love it' }, { art: 'ask', en: 'If I do not understand, I ask why' }],
        proof: { ar: 'ذَلِكَ بِأَنَّهُمْ كَرِهُوا مَا أَنْزَلَ اللَّهُ فَأَحْبَطَ أَعْمَالَهُمْ', tr: 'Dhālika bi-annahum karihū mā anzalallāhu fa-aḥbaṭa a‘mālahum', en: 'That is because they hated what Allah sent down, so He made their deeds worth nothing.', source: 'Qur’an 47:9', audio: 'ayah-love' },
        note: 'Being tired, hungry or cold is not hating. Finding something hard and still doing it for Allah brings you more reward.',
        activity: {
          id: 'is-play-5', kind: 'sort', module: 'islam', title: 'Hard, or hating?', intro: 'Feeling that something is hard is not number 5. Can you see the difference?',
          buckets: ['It is only hard for me', 'That is hating it'],
          items: [
            { text: 'I am sleepy at Fajr, but I get up', bucket: 0 }, { text: '“I hate that Allah told us to pray”', bucket: 1 }, { text: 'I am hungry when I fast', bucket: 0 },
            { text: 'This surah is long, so I need more time', bucket: 0 }, { text: '“I can’t stand the Sunnah”', bucket: 1 }, { text: 'The water for wudu is cold today', bucket: 0 },
          ],
        },
      },
      {
        id: 'is-6',
        memo: 'is-memo-6',
        title: '6. We never joke about it',
        arabicTitle: 'تَعْظِيمُ الدِّين',
        intro: 'Laughing and playing is fine, and the Prophet ﷺ smiled a lot. But we never make fun of Allah, the Qur’an, the Prophet ﷺ, Jannah or the Fire. They are far too great for jokes.',
        lines: lineOf(6),
        points: [{ art: 'mushaf', en: 'I respect the Qur’an' }, { art: 'adhan', en: 'I listen to the adhan' }, { art: 'speech', en: 'I say good words about Islam' }, { art: 'door', en: 'If others make fun of it, I say no, or I leave' }],
        proof: {
          ar: 'وَلَئِنْ سَأَلْتَهُمْ لَيَقُولُنَّ إِنَّمَا كُنَّا نَخُوضُ وَنَلْعَبُ قُلْ أَبِاللَّهِ وَآيَاتِهِ وَرَسُولِهِ كُنْتُمْ تَسْتَهْزِئُونَ',
          tr: 'Wa la’in sa’altahum layaqūlunna innamā kunnā nakhūḍu wa nal‘ab, qul abillāhi wa āyātihī wa rasūlihī kuntum tastahzi’ūn',
          en: 'If you ask them, they will say, “We were only talking and playing.” Say: “Were you making fun of Allah, His verses and His Messenger?”',
          source: 'Qur’an 9:65',
          audio: 'ayah-respect',
        },
        note: 'If you once laughed without thinking, say sorry to Allah and do not do it again. He loves to forgive.',
        activity: {
          id: 'is-play-6', kind: 'blanks', module: 'islam', title: 'What do I do?', intro: 'Finish each little story.',
          items: [
            { text: 'My friends tell a joke about the adhan. I ___.', answer: 'do not laugh, and I ask them to stop', options: ['do not laugh, and I ask them to stop', 'laugh with them', 'tell it to others'] },
            { text: 'They do not stop. I ___.', answer: 'go somewhere else', options: ['go somewhere else', 'stay and listen'] },
            { text: 'I see a funny video about salah. I ___.', answer: 'close it and do not share it', options: ['close it and do not share it', 'send it to my friends'] },
            { text: 'I want to make people smile. I ___.', answer: 'tell a joke that is clean and true', options: ['tell a joke that is clean and true', 'joke about the angels'] },
          ],
        },
      },
    ],
    reviewKey: 'is-review-sunnah',
    review: [
      { question: 'Whose way is the best way?', options: ['The way of Prophet Muhammad ﷺ', 'The way of famous people', 'Any way'], answer: 0 },
      { question: 'What is number 5 on the poster?', options: ['Hating something the Prophet ﷺ taught', 'Being late', 'Forgetting a surah'], answer: 0 },
      { question: 'I am tired at Fajr, but I get up and pray. Is that hating it?', options: ['No, it is only hard, and I get more reward', 'Yes, it is'], answer: 0 },
      { question: 'Can we joke about the Qur’an or the adhan?', options: ['No, never', 'Yes, with friends', 'Only at home'], answer: 0 },
      { question: 'Friends are making fun of Islam, and they do not stop. What do I do?', options: ['Go somewhere else', 'Laugh with them', 'Film it'], answer: 0 },
      { question: 'What does the Qur’an say we have in the Messenger of Allah ﷺ?', options: ['A beautiful example', 'A long story', 'A hard puzzle'], answer: 0 },
    ],
  },
  {
    id: 'is-path',
    scene: 'lamps',
    title: 'Stay on the path',
    arabicTitle: 'التَّمَسُّكُ بِالدِّين',
    blurb: 'Numbers 7 to 10 on the poster',
    important: NOTE.en,
    lessons: [
      {
        id: 'is-7',
        memo: 'is-memo-7',
        title: '7. No magic',
        arabicTitle: 'السِّحْر',
        intro: 'Magic is real, and it is very bad. It is used to harm people and to split families, and it needs help from the shayatin. We never do it, and we never go to someone who does it. Allah is the One who protects us.',
        lines: lineOf(7),
        points: [{ art: 'shield', en: 'I read Ayat al-Kursi before I sleep' }, { art: 'three-surahs', en: 'I read the last three surahs, morning and evening' }, { art: 'charm-no', en: 'I do not wear a lucky charm' }, { art: 'stars-no', en: 'I do not ask the stars about my future' }],
        proof: { ar: 'وَلَا يُفْلِحُ السَّاحِرُ حَيْثُ أَتَى', tr: 'Wa lā yufliḥus-sāḥiru ḥaythu atā', en: 'The magician will never win, wherever he goes.', source: 'Qur’an 20:69', audio: 'ayah-magic' },
        note: 'Do not be afraid. Nothing can harm us unless Allah allows it. Say your morning and evening du‘as, and tell your parents if something scares you.',
        activity: {
          id: 'is-play-7', kind: 'pick', module: 'islam', title: 'What keeps me safe?', intro: 'Tap everything the Prophet ﷺ taught us for protection.',
          items: [
            { text: 'Ayat al-Kursi', right: true, art: 'shield' }, { text: 'A lucky charm', right: false, art: 'charm' }, { text: 'The last three surahs', right: true, art: 'three-surahs' },
            { text: 'Asking Allah in du‘a', right: true, art: 'dua' }, { text: 'A star sign in a magazine', right: false, art: 'stars' }, { text: 'Bismillah when I leave home', right: true, art: 'home' },
          ],
        },
      },
      {
        id: 'is-8',
        memo: 'is-memo-8',
        title: '8. Brothers and sisters',
        arabicTitle: 'الْمُؤْمِنُونَ إِخْوَة',
        intro: 'All Muslims are one family. A Muslim never helps those who fight the Muslims, and never helps anyone to hurt them.',
        lines: [...lineOf(8), { label: 'What he ﷺ taught us', ar: 'الْمُسْلِمُ أَخُو الْمُسْلِمِ، لَا يَظْلِمُهُ وَلَا يُسْلِمُهُ', tr: 'Al-muslimu akhul-muslim, lā yaẓlimuhū wa lā yuslimuh', en: 'A Muslim is the brother of a Muslim. He does not wrong him, and he does not leave him to be harmed.', source: 'Sahih al-Bukhari 2442' }],
        points: [{ art: 'wall', en: 'We hold each other up, like the bricks of one wall' }, { art: 'basket', en: 'I help a Muslim who needs me' }, { art: 'dua', en: 'I make du‘a for Muslims everywhere' }],
        proof: {
          ar: 'إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ فَأَصْلِحُوا بَيْنَ أَخَوَيْكُمْ وَاتَّقُوا اللَّهَ لَعَلَّكُمْ تُرْحَمُونَ',
          tr: 'Innamal-mu’minūna ikhwatun fa-aṣliḥū bayna akhawaykum, wattaqullāha la‘allakum turḥamūn',
          en: 'The believers are brothers and sisters. So make peace between them, and be mindful of Allah, so that He has mercy on you.',
          source: 'Qur’an 49:10',
          audio: 'ayah-brothers',
        },
        note: 'This does not mean being unkind to people who are not Muslim. Islam never lets us hurt people who live with us in peace. We are good neighbours and good friends.',
        activity: {
          id: 'is-play-8', kind: 'sort', module: 'islam', title: 'One family', intro: 'What does a good brother or sister do?',
          buckets: ['I do this', 'I never do this'],
          items: [
            { text: 'Help a new Muslim family who moved here', bucket: 0 }, { text: 'Help someone who wants to hurt Muslims', bucket: 1 }, { text: 'Make du‘a for Muslims who are in trouble', bucket: 0 },
            { text: 'Tell lies about a Muslim', bucket: 1 }, { text: 'Make peace between two friends', bucket: 0 }, { text: 'Leave my brother alone when he needs help', bucket: 1 },
          ],
        },
      },
      {
        id: 'is-9',
        memo: 'is-memo-9',
        title: '9. For everyone',
        arabicTitle: 'رِسَالَةٌ لِلنَّاسِ كَافَّة',
        intro: 'Allah sent Prophet Muhammad ﷺ to all people, until the Last Day. Rich or poor, young or old, a king or a farmer: nobody is so special that they can leave his way.',
        lines: lineOf(9),
        points: [{ art: 'globe', en: 'He was sent to people in every land' }, { art: 'crown', en: 'Even a king must pray' }, { art: 'mat', en: 'Nobody is too good to need salah' }],
        proof: {
          ar: 'وَمَا أَرْسَلْنَاكَ إِلَّا كَافَّةً لِلنَّاسِ بَشِيرًا وَنَذِيرًا وَلَكِنَّ أَكْثَرَ النَّاسِ لَا يَعْلَمُونَ',
          tr: 'Wa mā arsalnāka illā kāffatal-linnāsi bashīraw-wa nadhīrā, walākinna aktharan-nāsi lā ya‘lamūn',
          en: 'We sent you to all people, to give good news and to warn them, but most people do not know.',
          source: 'Qur’an 34:28',
          audio: 'ayah-everyone',
        },
        note: 'Allah made things easy for people who need it. Someone who is sick may pray sitting down, and a traveller may make some prayers shorter. That is part of his way ﷺ, and not leaving it.',
        activity: {
          id: 'is-play-9', kind: 'sort', module: 'islam', title: 'Right or not right?', intro: 'Does it fit with what we learned?',
          buckets: ['That is right', 'That is not right'],
          items: [
            { text: 'Every king has to pray', bucket: 0 }, { text: '“He is so holy that he can stop praying”', bucket: 1 }, { text: 'A sick person may pray sitting down', bucket: 0 },
            { text: '“Fasting is only for people long ago”', bucket: 1 }, { text: 'The Prophet ﷺ was sent to people everywhere', bucket: 0 }, { text: '“I am famous, so I don’t need the Sunnah”', bucket: 1 },
          ],
        },
      },
      {
        id: 'is-10',
        memo: 'is-memo-10',
        title: '10. I keep learning',
        arabicTitle: 'طَلَبُ الْعِلْم',
        intro: 'The last one is turning away from Islam completely: not wanting to learn it, and not wanting to live by it. You are doing the opposite right now. You are learning!',
        lines: lineOf(10),
        points: [{ art: 'learn', en: 'I learn a little every day' }, { art: 'water-plant', en: 'I do what I have learned' }, { art: 'masjid', en: 'I go where Islam is taught' }],
        proof: { ar: 'وَقُلْ رَبِّ زِدْنِي عِلْمًا', tr: 'Wa qur-rabbi zidnī ‘ilmā', en: 'And say: “My Lord, give me more knowledge.”', source: 'Qur’an 20:114', audio: 'ayah-knowledge' },
        note: 'Missing a class, forgetting a surah or being slow is not number 10. Just start again, a little at a time.',
        activity: {
          id: 'is-play-10', kind: 'memory', module: 'islam', title: 'Find the pairs', intro: 'Turn over two cards at a time. Match each word with its meaning.', show: 5,
          pairs: [
            { left: 'As-sihr', right: 'Magic' }, { left: 'Ad-din', right: 'The religion' }, { left: 'Shari‘ah', right: 'The law Allah sent' }, { left: '‘Ilm', right: 'Knowledge' }, { left: '‘Amal', right: 'Doing what we learned' },
          ],
        },
      },
    ],
    reviewKey: 'is-review-path',
    review: [
      { question: 'What does “as-sihr” mean?', options: ['Magic', 'Prayer', 'Kindness'], answer: 0 },
      { question: 'What do we read before we sleep, to be protected?', options: ['Ayat al-Kursi', 'A star sign', 'A magazine'], answer: 0 },
      { question: 'What are the believers to each other?', options: ['Brothers and sisters', 'Strangers', 'Teams that fight'], answer: 0 },
      { question: 'My neighbour is not a Muslim and lives in peace with us. How do I treat them?', options: ['I am a good neighbour', 'I am rude to them'], answer: 0 },
      { question: 'Who has to follow the Prophet ﷺ?', options: ['Everyone', 'Only children', 'Only people in Madinah'], answer: 0 },
      { question: 'I missed one class. Is that number 10?', options: ['No. I come back and keep learning', 'Yes, it is'], answer: 0 },
      { question: 'What does “Rabbi zidni ‘ilma” ask for?', options: ['More knowledge', 'More money', 'More sleep'], answer: 0 },
    ],
  },
  {
    id: 'is-firm',
    scene: 'tree',
    title: 'Strong like a tree',
    arabicTitle: 'الثَّبَاتُ عَلَى الْإِسْلَام',
    blurb: 'Allah’s mercy, what makes my Islam strong, and du‘as to stay firm',
    lessons: [
      {
        id: 'is-turn',
        memo: 'is-memo-turn',
        title: 'The door is open',
        arabicTitle: 'التَّوْبَة',
        intro: 'What if somebody has done one of these things? The door is still open. If they stop, turn back to Allah and say sorry, He forgives everything, even the biggest wrong. Turning back is called tawbah.',
        lines: [],
        points: [{ art: 'gate', en: 'The door of tawbah is open to everyone' }, { art: 'clean-heart', en: 'Allah forgives, and the heart is clean again' }, { art: 'sun', en: 'It is a new beginning' }],
        proof: {
          ar: 'قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَى أَنْفُسِهِمْ لَا تَقْنَطُوا مِنْ رَحْمَةِ اللَّهِ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا إِنَّهُ هُوَ الْغَفُورُ الرَّحِيمُ',
          tr: 'Qul yā ‘ibādiyal-ladhīna asrafū ‘alā anfusihim lā taqnaṭū mir-raḥmatillāh, innallāha yaghfirudh-dhunūba jamī‘ā, innahū huwal-Ghafūrur-Raḥīm',
          en: 'Say: “My servants who have done wrong to themselves, never give up on the mercy of Allah. Allah forgives all sins. He is the Forgiving, the Merciful.”',
          source: 'Qur’an 39:53',
          audio: 'ayah-hope',
        },
        activity: {
          id: 'is-play-turn', kind: 'order', module: 'islam', title: 'How do I turn back?', intro: 'Put the steps of tawbah in order.',
          items: ['I stop doing it', 'I feel sorry in my heart', 'I say “Astaghfirullah”', 'I promise not to do it again', 'I do something good'],
        },
      },
      {
        id: 'is-strong',
        memo: 'is-memo-strong',
        title: 'Like a good tree',
        arabicTitle: 'كَشَجَرَةٍ طَيِّبَة',
        intro: 'Allah tells us that a good word is like a good tree. “There is no god but Allah” is the best of words. When it is in our heart, its roots hold us firm, and our good deeds grow up like branches.',
        lines: [
          { ar: 'أَلَمْ تَرَ كَيْفَ ضَرَبَ اللَّهُ مَثَلًا كَلِمَةً طَيِّبَةً كَشَجَرَةٍ طَيِّبَةٍ أَصْلُهَا ثَابِتٌ وَفَرْعُهَا فِي السَّمَاءِ', tr: 'Alam tara kayfa ḍaraballāhu mathalan kalimatan ṭayyibatan ka-shajaratin ṭayyibatin aṣluhā thābitun wa far‘uhā fis-samā’', en: 'Do you not see how Allah gives an example? A good word is like a good tree: its root is firm, and its branches are in the sky.', source: 'Qur’an 14:24', audio: 'ayah-tree' },
        ],
        follow: [
          { at: 0, art: 'mushaf', ar: 'أَلَمْ تَرَ كَيْفَ ضَرَبَ اللَّهُ مَثَلًا', en: 'Do you not see how Allah gives an example?' },
          { at: 4.6, art: 'tree-whole', ar: 'كَلِمَةً طَيِّبَةً كَشَجَرَةٍ طَيِّبَةٍ', en: 'A good word is like a good tree:' },
          { at: 16.2, art: 'tree-roots', ar: 'أَصْلُهَا ثَابِتٌ', en: 'its root is firm,' },
          { at: 19, art: 'tree-sky', ar: 'وَفَرْعُهَا فِي السَّمَاءِ', en: 'and its branches are in the sky.' },
        ],
        activity: {
          id: 'is-play-strong', kind: 'pick', module: 'islam', title: 'Water my tree', intro: 'Tap everything that makes our Islam strong.',
          items: [
            { text: 'My five prayers', right: true, art: 'mat' }, { text: 'Reading the Qur’an', right: true, art: 'mushaf' }, { text: 'Jokes about Islam', right: false, art: 'jokes' }, { text: 'Making du‘a', right: true, art: 'dua' },
            { text: 'Learning with my teacher', right: true, art: 'books' }, { text: 'Never asking questions', right: false, art: 'ask-no' }, { text: 'Going to the masjid', right: true, art: 'masjid' }, { text: 'Helping others', right: true, art: 'basket' },
          ],
        },
      },
      {
        id: 'is-dua',
        memo: 'is-memo-dua',
        title: 'Du‘as to stay firm',
        arabicTitle: 'أَدْعِيَةُ الثَّبَات',
        intro: 'Allah is the One who turns the hearts, so we ask Him to keep ours on Islam. Here are three beautiful things to say.',
        lines: [PLEASED, FROM_SHIRK, AYAH_FIRM],
        activity: {
          id: 'is-play-dua', kind: 'build', module: 'islam', title: 'Build the du‘a', intro: 'Tap the words in the right order.',
          words: ['رَبَّنَا', 'لَا', 'تُزِغْ', 'قُلُوبَنَا', 'بَعْدَ', 'إِذْ', 'هَدَيْتَنَا'],
        },
      },
    ],
    reviewKey: 'is-review-firm',
    review: [
      { question: 'Someone did a big wrong and is truly sorry. Does Allah forgive?', options: ['Yes, He forgives all sins', 'No, it is too late'], answer: 0 },
      { question: 'What is “tawbah”?', options: ['Turning back to Allah', 'A long journey', 'A kind of prayer mat'], answer: 0 },
      { question: 'What is a good word like, in Surah Ibrahim?', options: ['A good tree', 'A fast river', 'A tall mountain'], answer: 0 },
      { question: 'What is the best word?', options: ['There is no god but Allah', 'Good morning', 'Thank you'], answer: 0 },
      { question: 'When do we say “Raditu billahi rabba…”?', options: ['Morning and evening, three times', 'Once a year', 'Only on ‘Eid'], answer: 0 },
      { question: 'What makes our Islam strong?', options: ['Salah, Qur’an, du‘a and learning', 'Never asking questions', 'Staying up late'], answer: 0 },
    ],
  },
];

export const ISLAM_PARTS: CoursePart[] = [
  { number: 1, title: 'What I keep safe', blurb: 'The best gift we have, and how to learn this list with care.', topics: ['is-gift', 'is-care'] },
  { number: 2, title: 'Allah and His Messenger ﷺ', blurb: 'Numbers 1 to 6, with what keeps us safe from each one.', topics: ['is-tawhid', 'is-sunnah'] },
  { number: 3, title: 'Firm on the path', blurb: 'Numbers 7 to 10, and how to stay strong.', topics: ['is-path', 'is-firm'] },
  { number: 4, title: 'Show what I know', blurb: 'Win the ten shields, think about ten stories, and take the final challenge.', topics: [] },
];

// ---------------------------------------------------------------------------
// The texts to learn by heart
// ---------------------------------------------------------------------------

const passageOf = (id: string, topic: string, title: string, when: string, items: PassageItem[]): Passage => ({ id, topic, title, when, items, chunks: items.flatMap(chunksOf) });

/** One line of a lesson. */
const text = (lesson: string, title: string, when: string, at = 0): Passage => {
  const topic = ISLAM_TOPICS.find((t) => t.lessons.some((l) => l.id === lesson))!;
  const { memo, lines } = topic.lessons.find((l) => l.id === lesson)!;
  return passageOf(at ? `${lesson}-${at + 1}` : lesson, topic.id, title, when, [{ id: `${memo}:${at}`, name: title, line: lines[at] }]);
};

export const ISLAM_PASSAGES: Passage[] = [
  {
    id: 'ten-things',
    topic: 'is-ten',
    title: 'The ten things',
    when: 'The whole poster, number by number',
    list: true,
    items: TEN.map(({ line, memory }) => ({ id: memory, name: line.label!, line })),
    chunks: TEN.map(({ line: { ar, tr, en } }) => ({ ar, tr, en })),
  },
  passageOf('ten-note', 'is-ten', 'The important note', 'What we remember every time we read the list', [{ id: 'memo-ten-note:0', name: 'The important note', line: NOTE }]),
  text('is-islam', 'The religion with Allah', 'An ayah about our best gift'),
  text('is-breaks', 'We all make mistakes', 'A hadith about turning back to Allah'),
  text('is-kind', 'No guessing', 'An ayah about thinking well of people'),
  text('is-4', 'The best way', 'What the Prophet ﷺ said when he spoke to the people', 1),
  text('is-8', 'A Muslim is a brother', 'A hadith about our family of believers', 1),
  text('is-strong', 'The good tree', 'An ayah about the best of words'),
  text('is-dua', 'I am pleased with Allah', 'Three times, morning and evening'),
  text('is-dua', 'To be safe from shirk', 'A du‘a we can say at any time', 1),
  text('is-dua', 'Keep our hearts firm', 'A du‘a from the Qur’an', 2),
];

// ---------------------------------------------------------------------------
// “What would I do?”: one little story for each number
// ---------------------------------------------------------------------------

export interface Story { art: string; story: string; choices: { text: string; right?: boolean; say: string }[] }

export const STORIES: Story[] = [
  {
    art: 'statue',
    story: 'You see a statue in a shop. A boy says, “Ask it for something, and you will get it!”',
    choices: [
      { text: 'I ask only Allah.', right: true, say: 'Yes! A statue cannot hear, see or help. Allah hears everything, so we ask Him alone.' },
      { text: 'I try it once, just for fun.', say: 'Not even for fun. Du‘a is worship, and all our worship is for Allah.' },
      { text: 'I ask the statue, and then I ask Allah too.', say: 'We never share our du‘a between Allah and something else. We ask Him alone.' },
    ],
  },
  {
    art: 'dua',
    story: 'You want to ask Allah for something big. Someone says, “You are too small. Ask a person who has died to pass it on.”',
    choices: [
      { text: 'I raise my hands and ask Allah myself.', right: true, say: 'Yes! Allah says, “I am near.” He hears children too, even a whisper.' },
      { text: 'I ask the person who has died to ask Allah for me.', say: 'When we visit a grave, we make du‘a for the person in it. We do not ask them for anything.' },
      { text: 'I wait until I am older.', say: 'You do not have to wait. Allah hears you now, just as you are.' },
    ],
  },
  {
    art: 'lanterns',
    story: 'A classmate says, “It is fine to worship anything you like. It is all the same.”',
    choices: [
      { text: 'I say kindly, “We worship Allah alone.”', right: true, say: 'Beautiful! Every prophet taught that. You were sure about it, and you said it with good manners.' },
      { text: 'I say, “Yes, you are right,” so that nobody is sad.', say: 'We are kind, but we do not say that worshipping others besides Allah is right.' },
      { text: 'I shout and call my classmate names.', say: 'We keep our faith and our good manners. Allah loves those who are fair.' },
    ],
  },
  {
    art: 'compass',
    story: 'Someone says, “This singer’s way of life is better than the way of the Prophet ﷺ.”',
    choices: [
      { text: 'No way is better than his way ﷺ.', right: true, say: 'Yes! Allah taught him, and in him we have the most beautiful example.' },
      { text: 'Maybe. The singer has so many fans.', say: 'Many fans do not make a way better. The best way is the way of Muhammad ﷺ.' },
      { text: 'I am not sure, so I say nothing and forget it.', say: 'When you are not sure, ask your teacher. And remember: the best way is the way of Muhammad ﷺ.' },
    ],
  },
  {
    art: 'dawn-clock',
    story: 'It is time for Fajr. Your bed is warm, and you are so sleepy.',
    choices: [
      { text: 'I say, “O Allah, help me!” and I get up.', right: true, say: 'Masha’Allah! It was hard, and you did it for Allah. That brings more reward.' },
      { text: 'I say, “I hate Fajr!”', say: 'Be careful with that word. Say, “It is hard. O Allah, help me to love it.”' },
      { text: 'I stay in bed, and later I say that I prayed.', say: 'Always tell the truth. If you overslept, pray as soon as you wake up.' },
    ],
  },
  {
    art: 'phone',
    story: 'Your friends made a funny video about the adhan. Everybody is laughing.',
    choices: [
      { text: 'I say, “Let’s not joke about this.”', right: true, say: 'That was brave! The adhan calls us to Allah. We respect it.' },
      { text: 'I laugh with them, so that they like me.', say: 'It is hard to be different, but Allah is more important than being liked.' },
      { text: 'I send the video to other people.', say: 'Then even more people would laugh at the adhan. Close it, and do not share it.' },
    ],
  },
  {
    art: 'stars',
    story: 'You are worried about tomorrow. A website says, “Tell me your birthday, and I will tell you your future!”',
    choices: [
      { text: 'I close it, and I ask Allah for a good day.', right: true, say: 'Yes! Only Allah knows the future, and He is the best one to ask.' },
      { text: 'I read it, but only for a laugh.', say: 'We leave it, even for a laugh. Nobody knows the future except Allah.' },
      { text: 'I close it, but I wear a lucky charm tomorrow.', say: 'A charm cannot help you. Say “Bismillah”, and trust in Allah.' },
    ],
  },
  {
    art: 'wall',
    story: 'Some children want to hurt a Muslim boy, and they ask you to help them.',
    choices: [
      { text: 'I say no, and I get help for him.', right: true, say: 'Yes! A Muslim does not wrong his brother, and he does not leave him to be harmed.' },
      { text: 'I help them, so that they leave me alone.', say: 'We never help anyone to hurt a Muslim. Say no, and tell a grown-up you trust.' },
      { text: 'I walk away, and I tell nobody about it.', say: 'It is good that you did not join in. Now do one more thing: tell a grown-up, so he is safe.' },
    ],
  },
  {
    art: 'crown',
    story: 'Somebody says, “That man is so close to Allah that he does not need to pray any more.”',
    choices: [
      { text: 'Everyone has to pray, all their life.', right: true, say: 'Yes! Nobody was closer to Allah than the Prophet ﷺ, and he never stopped praying.' },
      { text: 'Maybe he is special, and Allah lets him stop.', say: 'Nobody is that special. Even the prophets prayed.' },
      { text: 'Then I will stop too, when I am good enough.', say: 'The better someone is, the more they love salah. We never stop.' },
    ],
  },
  {
    art: 'books',
    story: 'It was a busy week, and you missed two classes. Your Islam book is still in your bag.',
    choices: [
      { text: 'I start again today, with one small lesson.', right: true, say: 'Yes! Allah loves the small things that we keep doing.' },
      { text: 'I am too far behind now, so I give up.', say: 'Never give up. Missing a class is not turning away. Come back, and we will help you.' },
      { text: 'I know enough now. I don’t need it.', say: 'Nobody knows enough. Allah told even the Prophet ﷺ to ask Him for more knowledge.' },
    ],
  },
];
