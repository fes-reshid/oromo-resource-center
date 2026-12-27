// Week 1, Day 1 (26 December 2026) of the January workshop course.
//
// Memorisation lesson in the style of a matn such as Tuhfat al-Atfal: short
// lines of Arabic that children read three times, then hide and say from
// memory. Every Arabic text and reference here should be checked by the
// workshop's teachers (Ustaaz Munzir / Sheikh Abdi) before it is relied on.
// Where the schools of fiqh differ on a detail, the lesson says to follow the
// teacher.

import type { Game, QuizQuestion } from './course-january-2027';

export interface MatnLine {
  ar: string;
  tr: string; // how it sounds
  en: string; // what it means
  source: string;
  label?: string; // e.g. "Before wudu"
}

export interface DayPart {
  id: string;
  title: string;
  arabicTitle: string;
  intro: string;
  lines: MatnLine[];
  points?: string[];
  note?: string;
  activity: Game;
}

export interface Day {
  id: string;
  week: number;
  day: number;
  date: string;
  isoDate: string; // YYYY-MM-DD in Melbourne time
  title: string;
  parts: DayPart[];
  review: QuizQuestion[];
}

export const WEEK1_DAY1: Day = {
  id: 'w1d1',
  week: 1,
  day: 1,
  date: 'Saturday 26 December 2026',
  isoDate: '2026-12-26',
  title: 'Taharah, wudu and the start of prayer',
  parts: [
    {
      id: 'taharah',
      title: 'Taharah: being clean',
      arabicTitle: 'الطَّهَارَة',
      intro: 'Taharah means being clean and pure. A Muslim keeps the body, the clothes and the place of prayer clean, and makes wudu before salah.',
      lines: [
        {
          ar: 'الطُّهُورُ شَطْرُ الْإِيمَانِ',
          tr: 'Aṭ-ṭuhūru shaṭrul-īmān',
          en: 'Purity is half of faith.',
          source: 'Sahih Muslim 223',
        },
        {
          ar: 'إِنَّ اللَّهَ يُحِبُّ التَّوَّابِينَ وَيُحِبُّ الْمُتَطَهِّرِينَ',
          tr: 'Innallāha yuḥibbut-tawwābīna wa yuḥibbul-mutaṭahhirīn',
          en: 'Indeed, Allah loves those who turn back to Him, and He loves those who keep themselves pure.',
          source: 'Qur’an 2:222',
        },
      ],
      activity: {
        id: 'w1d1-taharah',
        kind: 'match',
        module: 'w1d1',
        title: 'Taharah words',
        intro: 'Tap a word, then tap what it means.',
        pairs: [
          { left: 'Taharah', right: 'Being clean and pure' },
          { left: 'Najasah', right: 'Dirt that must be washed off, like urine' },
          { left: 'Wudu', right: 'Washing parts of the body for salah' },
          { left: 'Ghusl', right: 'Washing the whole body' },
          { left: 'Tayammum', right: 'Using clean earth when water can’t be used' },
        ],
      },
    },
    {
      id: 'wudu',
      title: 'Why we make wudu',
      arabicTitle: 'الْوُضُوء',
      intro: 'Wudu is the washing we do before salah. Without it, the prayer is not accepted.',
      lines: [
        {
          ar: 'لَا يَقْبَلُ اللَّهُ صَلَاةَ أَحَدِكُمْ إِذَا أَحْدَثَ حَتَّى يَتَوَضَّأَ',
          tr: 'Lā yaqbalullāhu ṣalāta aḥadikum idhā aḥdatha ḥattā yatawaḍḍa’',
          en: 'Allah does not accept the prayer of any of you who has broken his wudu, until he makes wudu.',
          source: 'Sahih al-Bukhari 6954',
        },
      ],
      activity: {
        id: 'w1d1-wudu',
        kind: 'build',
        module: 'w1d1',
        title: 'Build the hadith',
        intro: 'Tap the words in the right order to build the hadith.',
        words: ['لَا', 'يَقْبَلُ', 'اللَّهُ', 'صَلَاةَ', 'أَحَدِكُمْ', 'إِذَا', 'أَحْدَثَ', 'حَتَّى', 'يَتَوَضَّأَ'],
      },
    },
    {
      id: 'how-wudu',
      title: 'How to make wudu',
      arabicTitle: 'صِفَةُ الْوُضُوء',
      intro: 'Allah tells us the parts of wudu in Surah al-Ma’idah. The Prophet ﷺ showed us how to do it, step by step.',
      lines: [
        {
          ar: 'يَا أَيُّهَا الَّذِينَ آمَنُوا إِذَا قُمْتُمْ إِلَى الصَّلَاةِ فَاغْسِلُوا وُجُوهَكُمْ وَأَيْدِيَكُمْ إِلَى الْمَرَافِقِ وَامْسَحُوا بِرُءُوسِكُمْ وَأَرْجُلَكُمْ إِلَى الْكَعْبَيْنِ',
          tr: 'Yā ayyuhal-ladhīna āmanū idhā qumtum ilaṣ-ṣalāti faghsilū wujūhakum wa aydiyakum ilal-marāfiqi wamsaḥū bi-ru’ūsikum wa arjulakum ilal-ka‘bayn',
          en: 'O you who believe, when you stand up for the prayer, wash your faces and your arms up to the elbows, wipe over your heads, and wash your feet up to the ankles.',
          source: 'Qur’an 5:6',
        },
      ],
      points: [
        'Make the intention in your heart.',
        'Say Bismillah.',
        'Wash your hands three times.',
        'Rinse your mouth and nose three times.',
        'Wash your face three times.',
        'Wash your arms up to the elbows three times, right arm first.',
        'Wipe over your head and ears once.',
        'Wash your feet up to the ankles three times, right foot first.',
      ],
      note: 'The steps follow how ‘Uthman showed the Prophet’s ﷺ wudu (Sahih al-Bukhari 159). The schools of fiqh differ on some details, so follow your teacher.',
      activity: {
        id: 'w1d1-how-wudu',
        kind: 'order',
        module: 'w1d1',
        title: 'Wudu in order',
        intro: 'Tap the steps of wudu in the right order.',
        items: [
          'Make the intention',
          'Say Bismillah',
          'Wash the hands',
          'Rinse the mouth and nose',
          'Wash the face',
          'Wash the arms up to the elbows',
          'Wipe the head and ears',
          'Wash the feet up to the ankles',
        ],
      },
    },
    {
      id: 'wudu-duas',
      title: 'What we say before and after wudu',
      arabicTitle: 'أَذْكَارُ الْوُضُوء',
      intro: 'We start wudu with the name of Allah. When we finish, we say the shahadah and ask Allah to make us pure.',
      lines: [
        {
          label: 'Before wudu',
          ar: 'بِسْمِ اللَّهِ',
          tr: 'Bismillāh',
          en: 'In the name of Allah.',
          source: 'Sunan Abi Dawud 101; Sunan Ibn Majah 399',
        },
        {
          label: 'After wudu',
          ar: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
          tr: 'Ash-hadu an lā ilāha illallāhu waḥdahū lā sharīka lah, wa ash-hadu anna Muḥammadan ‘abduhū wa rasūluh',
          en: 'I bear witness that there is no god but Allah, alone, with no partner, and I bear witness that Muhammad is His servant and His Messenger.',
          source: 'Sahih Muslim 234',
        },
        {
          label: 'After wudu',
          ar: 'اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ، وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ',
          tr: 'Allāhumma-j‘alnī minat-tawwābīn, waj‘alnī minal-mutaṭahhirīn',
          en: 'O Allah, make me one of those who turn back to You, and make me one of those who keep themselves pure.',
          source: 'Jami‘ at-Tirmidhi 55',
        },
      ],
      note: 'The Prophet ﷺ said that whoever makes wudu well and then says the shahadah, the eight gates of Jannah are opened for him (Sahih Muslim 234).',
      activity: {
        id: 'w1d1-wudu-duas',
        kind: 'blanks',
        module: 'w1d1',
        title: 'Find the missing word',
        intro: 'Pick the word that finishes each line.',
        items: [
          { text: 'بِسْمِ ___', answer: 'اللَّهِ', options: ['اللَّهِ', 'الْحَمْدُ', 'أَكْبَرُ'] },
          { text: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا ___ لَهُ', answer: 'شَرِيكَ', options: ['شَرِيكَ', 'رَبَّ', 'مِثْلَ'] },
          { text: 'وَأَشْهَدُ أَنَّ مُحَمَّدًا ___ وَرَسُولُهُ', answer: 'عَبْدُهُ', options: ['عَبْدُهُ', 'حَبِيبُهُ', 'صَاحِبُهُ'] },
          { text: 'اللَّهُمَّ اجْعَلْنِي مِنَ ___', answer: 'التَّوَّابِينَ', options: ['التَّوَّابِينَ', 'الصَّابِرِينَ', 'الشَّاكِرِينَ'] },
          { text: 'وَاجْعَلْنِي مِنَ ___', answer: 'الْمُتَطَهِّرِينَ', options: ['الْمُتَطَهِّرِينَ', 'الْمُحْسِنِينَ', 'الصَّالِحِينَ'] },
        ],
      },
    },
    {
      id: 'start-prayer',
      title: 'What we say at the start of prayer',
      arabicTitle: 'افْتِتَاحُ الصَّلَاة',
      intro: 'We begin salah with Allahu akbar. Then we say the opening du‘a, seek refuge with Allah, and say Bismillah before al-Fatihah.',
      lines: [
        {
          label: 'Takbir',
          ar: 'اللَّهُ أَكْبَرُ',
          tr: 'Allāhu akbar',
          en: 'Allah is the Greatest.',
          source: 'Sahih al-Bukhari 757',
        },
        {
          label: 'Opening du‘a',
          ar: 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَٰهَ غَيْرُكَ',
          tr: 'Subḥānakallāhumma wa biḥamdik, wa tabārakasmuk, wa ta‘ālā jadduk, wa lā ilāha ghayruk',
          en: 'Glory be to You, O Allah, and all praise is Yours. Blessed is Your name, high is Your majesty, and there is no god but You.',
          source: 'Sunan Abi Dawud 775; Jami‘ at-Tirmidhi 243',
        },
        {
          label: 'Seeking refuge',
          ar: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ',
          tr: 'A‘ūdhu billāhi minash-shayṭānir-rajīm',
          en: 'I seek refuge with Allah from Shaytan, the outcast.',
          source: 'Qur’an 16:98',
        },
        {
          label: 'Bismillah',
          ar: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
          tr: 'Bismillāhir-raḥmānir-raḥīm',
          en: 'In the name of Allah, the Most Merciful, the Most Kind.',
          source: 'Qur’an 1:1',
        },
      ],
      note: 'The Prophet ﷺ also used other opening du‘as (for example Sahih al-Bukhari 744). Follow your teacher on which one to use and how to say it.',
      activity: {
        id: 'w1d1-start-prayer',
        kind: 'memory',
        module: 'w1d1',
        title: 'Memory Flip: start of prayer',
        intro: 'Flip two cards at a time. Match each phrase with its meaning.',
        show: 6,
        pairs: [
          { left: 'Allāhu akbar', right: 'Allah is the Greatest' },
          { left: 'Subḥānakallāhumma', right: 'Glory be to You, O Allah' },
          { left: 'wa biḥamdik', right: 'and all praise is Yours' },
          { left: 'wa tabārakasmuk', right: 'blessed is Your name' },
          { left: 'wa ta‘ālā jadduk', right: 'high is Your majesty' },
          { left: 'wa lā ilāha ghayruk', right: 'there is no god but You' },
          { left: 'A‘ūdhu billāh', right: 'I seek refuge with Allah' },
        ],
      },
    },
    {
      id: 'eating',
      title: 'The manners of eating',
      arabicTitle: 'آدَابُ الطَّعَام',
      intro: '‘Umar ibn Abi Salamah was a boy who lived in the Prophet’s ﷺ home. His hand used to move all over the plate, so the Prophet ﷺ taught him three manners.',
      lines: [
        {
          ar: 'يَا غُلَامُ، سَمِّ اللَّهَ، وَكُلْ بِيَمِينِكَ، وَكُلْ مِمَّا يَلِيكَ',
          tr: 'Yā ghulām, sammillāh, wa kul biyamīnik, wa kul mimmā yalīk',
          en: 'Young boy, say Bismillah, eat with your right hand, and eat from what is in front of you.',
          source: 'Sahih al-Bukhari 5376; Sahih Muslim 2022',
        },
      ],
      activity: {
        id: 'w1d1-eating',
        kind: 'sort',
        module: 'w1d1',
        title: 'Good table manners',
        intro: 'Is it what the Prophet ﷺ taught, or something we avoid?',
        buckets: ['The Prophet ﷺ taught this', 'We avoid this'],
        items: [
          { text: 'Say Bismillah before eating', bucket: 0 },
          { text: 'Start eating without Bismillah', bucket: 1 },
          { text: 'Eat with the right hand', bucket: 0 },
          { text: 'Eat with the left hand', bucket: 1 },
          { text: 'Eat from what is in front of you', bucket: 0 },
          { text: 'Reach all over the plate', bucket: 1 },
        ],
      },
    },
  ],
  review: [
    { question: 'What does Taharah mean?', options: ['Being clean and pure', 'Fasting', 'Giving charity'], answer: 0 },
    { question: '“Aṭ-ṭuhūru shaṭrul-īmān” means purity is…', options: ['Half of faith', 'A small thing', 'Only for adults'], answer: 0 },
    { question: 'Allah does not accept a prayer without…', options: ['Wudu', 'A new prayer mat', 'Shoes'], answer: 0 },
    { question: 'What do we say before wudu?', options: ['Bismillah', 'Amin', 'As-salamu ‘alaykum'], answer: 0 },
    { question: 'Which part do we wipe, not wash, in wudu?', options: ['The head', 'The face', 'The feet'], answer: 0 },
    { question: 'What do we say after wudu?', options: ['Ash-hadu an lā ilāha illallāh…', 'Subḥāna rabbiyal-a‘lā', 'Rabbighfir lī'], answer: 0 },
    { question: 'How do we start the prayer?', options: ['Allāhu akbar', 'As-salāmu ‘alaykum', 'Amin'], answer: 0 },
    { question: 'In the hadith, which hand do we eat with?', options: ['The right hand', 'The left hand', 'Either hand'], answer: 0 },
    { question: 'The boy was told to eat from…', options: ['What is in front of him', 'The middle of the plate', 'Anyone’s plate'], answer: 0 },
  ],
};

export const WEEK1_DAY2: Day = {
  id: 'w1d2',
  week: 1,
  day: 2,
  date: 'Sunday 27 December 2026',
  isoDate: '2026-12-27',
  title: 'Salah: why and how we pray',
  parts: [
    {
      id: 'what-is-salah',
      title: 'What is Salah?',
      arabicTitle: 'مَا هِيَ الصَّلَاة',
      intro: 'Salah is the prayer we offer five times a day. It is the second pillar of Islam, and the first thing we will be asked about on the Day of Judgement.',
      lines: [
        {
          ar: 'أَوَّلُ مَا يُحَاسَبُ بِهِ الْعَبْدُ يَوْمَ الْقِيَامَةِ صَلَاتُهُ',
          tr: 'Awwalu mā yuḥāsabu bihil-‘abdu yawmal-qiyāmati ṣalātuh',
          en: 'The first thing a person will be brought to account for on the Day of Judgement is his prayer.',
          source: 'Jami‘ at-Tirmidhi 413',
        },
      ],
      note: 'A rak‘ah is one full unit of salah: standing, bowing (ruku‘) and two prostrations (sujud). Each salah has a set number of rak‘ahs.',
      activity: {
        id: 'w1d2-what-is-salah',
        kind: 'match',
        module: 'w1d2',
        title: 'Salah words',
        intro: 'Tap a word, then tap what it means.',
        pairs: [
          { left: 'Salah', right: 'The five daily prayers' },
          { left: 'Rak‘ah', right: 'One full unit of standing, bowing and two prostrations' },
          { left: 'Qiyam', right: 'Standing in prayer' },
          { left: 'Ruku‘', right: 'Bowing' },
          { left: 'Sujud', right: 'Prostration' },
        ],
      },
    },
    {
      id: 'why-we-pray',
      title: 'Why we pray',
      arabicTitle: 'لِمَاذَا نُصَلِّي',
      intro: 'Allah tells us salah is for remembering Him, and that it keeps us away from bad deeds.',
      lines: [
        {
          ar: 'إِنَّنِي أَنَا اللَّهُ لَا إِلَٰهَ إِلَّا أَنَا فَاعْبُدْنِي وَأَقِمِ الصَّلَاةَ لِذِكْرِي',
          tr: 'Innanī Anallāhu lā ilāha illā Anā fa‘budnī wa aqimiṣ-ṣalāta lidhikrī',
          en: 'Indeed, I am Allah; there is no god but Me, so worship Me and establish prayer for My remembrance.',
          source: 'Qur’an 20:14',
        },
        {
          ar: 'إِنَّ الصَّلَاةَ تَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنكَرِ',
          tr: 'Innaṣ-ṣalāta tanhā ‘anil-faḥshā’i wal-munkar',
          en: 'Indeed, prayer keeps away from shameful and wrong deeds.',
          source: 'Qur’an 29:45',
        },
      ],
      activity: {
        id: 'w1d2-why-we-pray',
        kind: 'sort',
        module: 'w1d2',
        title: 'What does salah do?',
        intro: 'Is it something salah does, or not?',
        buckets: ['What salah does', 'Not what salah does'],
        items: [
          { text: 'Reminds us of Allah', bucket: 0 },
          { text: 'Keeps us away from bad deeds', bucket: 0 },
          { text: 'Takes the place of fasting', bucket: 1 },
          { text: 'Earns reward and forgiveness', bucket: 0 },
          { text: 'Makes zakah unnecessary', bucket: 1 },
        ],
      },
    },
    {
      id: 'how-we-pray',
      title: 'How we pray',
      arabicTitle: 'كَيْفِيَّةُ الصَّلَاة',
      intro: 'The Prophet ﷺ told us to pray exactly as he prayed. Every salah follows the same cycle of standing, bowing and prostrating.',
      lines: [
        {
          ar: 'صَلُّوا كَمَا رَأَيْتُمُونِي أُصَلِّي',
          tr: 'Ṣallū kamā ra’aytumūnī uṣallī',
          en: 'Pray as you have seen me praying.',
          source: 'Sahih al-Bukhari 631',
        },
      ],
      points: [
        'Face the Qiblah and make the intention.',
        'Say Allahu akbar to begin.',
        'Stand and recite al-Fatihah and more Qur’an.',
        'Bow (ruku‘) and say the tasbih.',
        'Stand up straight again.',
        'Go down into sujud and say the tasbih.',
        'Sit up, then go into a second sujud.',
        'Repeat this for each rak‘ah, then sit for the tashahhud.',
        'Finish by saying the salam.',
      ],
      note: 'This is the overall shape of every salah. The exact wording and some details differ a little between the schools of fiqh, so follow your teacher.',
      activity: {
        id: 'w1d2-how-we-pray',
        kind: 'order',
        module: 'w1d2',
        title: 'The shape of salah',
        intro: 'Tap the parts of salah in the right order.',
        items: [
          'Face the Qiblah, make the intention',
          'Say Allahu akbar to begin',
          'Stand and recite',
          'Bow (ruku‘)',
          'Stand up straight again',
          'Go down into sujud',
          'Sit up between the two sujud',
          'Go into the second sujud',
          'Sit for the tashahhud',
          'Finish with the salam',
        ],
      },
    },
    {
      id: 'conditions-of-salah',
      title: 'Conditions of Salah (part 1)',
      arabicTitle: 'شُرُوطُ الصَّلَاة',
      intro: 'Before we even start to pray, a few things must be true for the salah to be valid. Here are the first ones — we will learn more next lesson.',
      lines: [
        {
          ar: 'لَا صَلَاةَ إِلَّا بِطَهُورٍ',
          tr: 'Lā ṣalāta illā biṭahūr',
          en: 'There is no prayer without purification.',
          source: 'Sahih Muslim 224',
        },
        {
          ar: 'فَوَلِّ وَجْهَكَ شَطْرَ الْمَسْجِدِ الْحَرَامِ',
          tr: 'Fawalli wajhaka shaṭral-masjidil-ḥarām',
          en: 'So turn your face toward al-Masjid al-Haram.',
          source: 'Qur’an 2:144',
        },
      ],
      points: [
        'Being Muslim.',
        'Being pure: wudu (or ghusl when needed) and a clean body, clothes and place.',
        'Covering the ‘awrah.',
        'Facing the Qiblah.',
        'The time of that salah must have come in.',
      ],
      note: 'There are a few more conditions and things that make salah obligatory on a person — we will cover those in the next lesson.',
      activity: {
        id: 'w1d2-conditions',
        kind: 'match',
        module: 'w1d2',
        title: 'Conditions of salah',
        intro: 'Tap a condition, then tap what it means.',
        pairs: [
          { left: 'Taharah', right: 'Being pure before you pray' },
          { left: 'Qiblah', right: 'Facing the direction of the Ka‘bah' },
          { left: '‘Awrah', right: 'The parts of the body that must be covered' },
          { left: 'Waqt', right: 'The time of that salah has come in' },
        ],
      },
    },
  ],
  review: [
    { question: 'Salah is the ___ pillar of Islam.', options: ['Second', 'Fourth', 'Fifth'], answer: 0 },
    { question: 'What is a rak‘ah?', options: ['One full unit of standing, bowing and two prostrations', 'A type of du‘a', 'A name for wudu'], answer: 0 },
    { question: 'The first thing judged on the Day of Judgement is…', options: ['Our prayer', 'Our wealth', 'Our food'], answer: 0 },
    { question: 'Qur’an 20:14 says we worship Allah and pray for…', options: ['His remembrance', 'A reward only', 'Other people to see'], answer: 0 },
    { question: 'What does salah keep us away from?', options: ['Shameful and wrong deeds', 'Eating and drinking', 'Speaking'], answer: 0 },
    { question: 'The Prophet ﷺ told us to pray…', options: ['As we have seen him pray', 'However we like', 'Only on Fridays'], answer: 0 },
    { question: 'Which of these is a condition of salah?', options: ['Facing the Qiblah', 'Wearing green', 'Standing on one foot'], answer: 0 },
    { question: '“Lā ṣalāta illā biṭahūr” means there is no prayer without…', options: ['Purification', 'Shoes', 'A mosque'], answer: 0 },
  ],
};

export const DAYS: Day[] = [WEEK1_DAY1, WEEK1_DAY2];

/** Today's date in Melbourne, as YYYY-MM-DD. */
export function melbourneToday(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Melbourne', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** The lesson set for today in Melbourne, if there is one — falling back to the
 *  most recent lesson so far, or the first lesson if the course hasn't started yet. */
export function todaysDay(now = new Date()) {
  const today = melbourneToday(now);
  const sorted = [...DAYS].sort((a, b) => a.isoDate.localeCompare(b.isoDate));
  const exact = sorted.find((d) => d.isoDate === today);
  if (exact) return exact;
  const pastDays = sorted.filter((d) => d.isoDate < today);
  return pastDays[pastDays.length - 1] ?? sorted[0];
}
