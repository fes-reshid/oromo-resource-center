import { ACADEMY_EXTRA_QUIZ, ACADEMY_GAMES, ACADEMY_MODULES } from './academy-modules';

// Course content for the January 2027 Islamic Workshop (oromorc.org/course).
//
// Shown only to signed-in students and admins. The text is general teaching,
// based on well-known sources that are cited next to each quote. Please have
// it checked by the workshop's teachers before the workshop starts. Where the
// schools of fiqh differ on a detail, the lesson says so and points students
// to their teacher.

export interface Quote {
  arabic?: string;
  english: string;
  source: string;
}

export interface Step {
  title: string;
  text: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number; // index into options
}

export interface Lesson {
  id: string;
  title: string;
  arabicTitle?: string;
  summary: string;
  points: string[];
  steps?: Step[];
  quotes: Quote[];
  remember: string;
  quiz: QuizQuestion[];
}

export interface CourseModule {
  id: string;
  title: string;
  arabicTitle: string;
  subtitle: string;
  intro: string;
  keyQuote: Quote;
  lessons: Lesson[];
}

export const WORKSHOP = {
  title: 'Special One-Month Islamic Workshop',
  titleOromo: "Kutaa Barnoota Islaamaa Addaa Ji'a Tokkoo",
  dates: '25 December 2026 – 20 January 2027',
  schedule: '5–6 days per week. The full timetable will be announced by the centre.',
  location: 'Oromo Resource Centre, 664–678 Downing St, Mount Cottrell VIC 3024',
  teacher: 'Sheikh Abdi Hussen',
  teacherNote: 'Special guest from Canada',
};

export const COURSE: CourseModule[] = [
  {
    id: 'maratib',
    title: 'Maratib ad-Din',
    arabicTitle: 'مَرَاتِبُ الدِّين',
    subtitle: 'The three levels of the religion: Islam, Iman and Ihsan',
    intro:
      'Our religion has three levels, one built on the other: Islam, Iman and Ihsan. We learn them from one famous hadith, where the angel Jibril came in the form of a man and asked the Prophet ﷺ about each level in front of the Companions.',
    keyQuote: {
      arabic: 'فَإِنَّهُ جِبْرِيلُ أَتَاكُمْ يُعَلِّمُكُمْ دِينَكُمْ',
      english: 'That was Jibril. He came to teach you your religion.',
      source: 'Sahih Muslim 8 · an-Nawawi’s Forty Hadith 2',
    },
    lessons: [
      {
        id: 'maratib-1',
        title: 'The Hadith of Jibril',
        arabicTitle: 'حَدِيثُ جِبْرِيل',
        summary: 'The story behind the three levels, as told by ‘Umar ibn al-Khattab (may Allah be pleased with him).',
        points: [
          '‘Umar said that one day, while the Companions were sitting with the Prophet ﷺ, a man came with very white clothes and very black hair. No sign of travel was on him, and none of them knew him.',
          'He sat right in front of the Prophet ﷺ, knee to knee, and asked him about Islam, then Iman, then Ihsan, then the Hour and its signs.',
          'After each answer the man said, “You have spoken the truth.” The Companions were surprised that he asked and then confirmed the answer.',
          'When he had gone, the Prophet ﷺ told ‘Umar that the man was the angel Jibril, who came to teach them their religion.',
          'So these three levels together are the whole religion, from the outside actions to the heart.',
        ],
        quotes: [
          {
            arabic: 'فَإِنَّهُ جِبْرِيلُ أَتَاكُمْ يُعَلِّمُكُمْ دِينَكُمْ',
            english: 'That was Jibril. He came to teach you your religion.',
            source: 'Sahih Muslim 8 (narrated by ‘Umar) · a shorter version from Abu Hurayrah is in Sahih al-Bukhari 50',
          },
        ],
        remember: 'Islam, Iman and Ihsan are three levels of one religion. The Hadith of Jibril teaches all three.',
        quiz: [
          {
            question: 'Who came to the Prophet ﷺ in the form of a man to ask these questions?',
            options: ['The angel Jibril', 'A traveller from Yemen', 'One of the Companions'],
            answer: 0,
          },
          {
            question: 'How many levels of the religion does this hadith teach?',
            options: ['Two', 'Three', 'Five'],
            answer: 1,
          },
          {
            question: 'Which Companion tells the long version of this story in Sahih Muslim?',
            options: ['Abu Bakr', '‘Umar ibn al-Khattab', '‘Ali ibn Abi Talib'],
            answer: 1,
          },
        ],
      },
      {
        id: 'maratib-2',
        title: 'Islam: the five pillars',
        arabicTitle: 'الإِسْلَام',
        summary: 'The first level is Islam: what we say and do outwardly to submit to Allah.',
        points: [
          'When Jibril asked about Islam, the Prophet ﷺ named five things. These are the five pillars.',
          'Islam is the outward level: the words of the tongue and the actions of the body.',
          'A building stands on its pillars. If a pillar falls, the building is weak. That is why the Prophet ﷺ said Islam is “built on” these five.',
        ],
        steps: [
          { title: 'Shahadah', text: 'To bear witness that there is no god worthy of worship except Allah, and that Muhammad ﷺ is the Messenger of Allah.' },
          { title: 'Salah', text: 'To establish the five daily prayers.' },
          { title: 'Zakah', text: 'To give the zakah charity from one’s wealth when it is due.' },
          { title: 'Sawm', text: 'To fast the month of Ramadan.' },
          { title: 'Hajj', text: 'To make pilgrimage to the House (the Ka‘bah) for whoever is able to.' },
        ],
        quotes: [
          {
            arabic:
              'الإِسْلَامُ أَنْ تَشْهَدَ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ، وَتُقِيمَ الصَّلَاةَ، وَتُؤْتِيَ الزَّكَاةَ، وَتَصُومَ رَمَضَانَ، وَتَحُجَّ الْبَيْتَ إِنِ اسْتَطَعْتَ إِلَيْهِ سَبِيلًا',
            english:
              'Islam is to bear witness that there is no god but Allah and that Muhammad is the Messenger of Allah, to establish the prayer, to give the zakah, to fast Ramadan, and to make pilgrimage to the House if you are able to.',
            source: 'Sahih Muslim 8',
          },
          {
            arabic: 'بُنِيَ الإِسْلَامُ عَلَى خَمْسٍ',
            english: 'Islam is built on five.',
            source: 'Sahih al-Bukhari 8 · Sahih Muslim 16',
          },
        ],
        remember: 'Islam = five pillars, the outward actions. Salah is the pillar we do five times every day.',
        quiz: [
          {
            question: 'Which of these is NOT one of the five pillars of Islam?',
            options: ['Fasting Ramadan', 'Belief in the angels', 'Zakah'],
            answer: 1,
          },
          {
            question: 'Hajj is a pillar for whom?',
            options: ['Every Muslim, every year', 'Whoever is able to go', 'Only people living in Makkah'],
            answer: 1,
          },
          {
            question: 'Islam is the level of…',
            options: ['Outward words and actions', 'Only what is in the heart', 'Seeing Allah'],
            answer: 0,
          },
        ],
      },
      {
        id: 'maratib-3',
        title: 'Iman: the six pillars',
        arabicTitle: 'الإِيمَان',
        summary: 'The second level is Iman: firm belief in the heart in six things.',
        points: [
          'When Jibril asked about Iman, the Prophet ﷺ named six things to believe in. These are the six pillars of Iman.',
          'Iman is mainly in the heart, but it shows in what we say and do.',
          'Iman is a higher level than Islam. Every true believer (mu’min) is a Muslim, but not everyone who has accepted Islam has yet reached full Iman. Allah says this about some Bedouins in Surah al-Hujurat.',
        ],
        steps: [
          { title: 'Allah', text: 'Belief in Allah, His oneness, His names and His attributes.' },
          { title: 'His angels', text: 'Created from light. They obey Allah and never disobey Him.' },
          { title: 'His books', text: 'Such as the Tawrah, the Injil, the Zabur and the Qur’an, the last book.' },
          { title: 'His messengers', text: 'From Adam and Nuh to Ibrahim, Musa and ‘Isa, and the last of them, Muhammad ﷺ.' },
          { title: 'The Last Day', text: 'The Day when everyone is raised and judged for what they did.' },
          { title: 'Al-Qadar', text: 'That everything, good and bad, happens by the decree and knowledge of Allah.' },
        ],
        quotes: [
          {
            arabic:
              'أَنْ تُؤْمِنَ بِاللَّهِ، وَمَلَائِكَتِهِ، وَكُتُبِهِ، وَرُسُلِهِ، وَالْيَوْمِ الْآخِرِ، وَتُؤْمِنَ بِالْقَدَرِ خَيْرِهِ وَشَرِّهِ',
            english:
              'That you believe in Allah, His angels, His books, His messengers and the Last Day, and that you believe in the decree, its good and its bad.',
            source: 'Sahih Muslim 8',
          },
          {
            arabic:
              'قَالَتِ الْأَعْرَابُ آمَنَّا ۖ قُل لَّمْ تُؤْمِنُوا وَلَٰكِن قُولُوا أَسْلَمْنَا وَلَمَّا يَدْخُلِ الْإِيمَانُ فِي قُلُوبِكُمْ',
            english:
              'The Bedouins say, “We have believed.” Say: “You have not yet believed; rather say, ‘We have submitted (accepted Islam),’ for faith has not yet entered your hearts.”',
            source: 'Qur’an, al-Hujurat 49:14',
          },
        ],
        remember: 'Iman = six pillars in the heart. It is the level above Islam.',
        quiz: [
          {
            question: 'How many pillars of Iman are there?',
            options: ['Five', 'Six', 'Seven'],
            answer: 1,
          },
          {
            question: 'Which one is a pillar of Iman?',
            options: ['Fasting Ramadan', 'Belief in al-Qadar (the decree)', 'Giving zakah'],
            answer: 1,
          },
          {
            question: 'Which is true?',
            options: [
              'Every true believer (mu’min) is a Muslim',
              'Iman and Islam mean exactly the same in this hadith',
              'Iman is only what we say with the tongue',
            ],
            answer: 0,
          },
        ],
      },
      {
        id: 'maratib-4',
        title: 'Ihsan: the highest level',
        arabicTitle: 'الإِحْسَان',
        summary: 'The third level is Ihsan: worshipping Allah with excellence, as if you see Him.',
        points: [
          'When Jibril asked about Ihsan, the Prophet ﷺ described two steps.',
          'The higher step: to worship Allah as if you can see Him, with love and full attention.',
          'If you cannot reach that, then the next step: to remember that Allah sees you all the time.',
          'Ihsan is in our worship, like a calm and focused salah, and also in how we treat people, our parents and our work.',
        ],
        quotes: [
          {
            arabic: 'أَنْ تَعْبُدَ اللَّهَ كَأَنَّكَ تَرَاهُ، فَإِنْ لَمْ تَكُنْ تَرَاهُ فَإِنَّهُ يَرَاكَ',
            english: 'That you worship Allah as though you see Him, and if you do not see Him, then indeed He sees you.',
            source: 'Sahih Muslim 8 · Sahih al-Bukhari 50',
          },
          {
            arabic: 'وَأَحْسِنُوا ۛ إِنَّ اللَّهَ يُحِبُّ الْمُحْسِنِينَ',
            english: 'And do good (with excellence). Indeed, Allah loves those who do good.',
            source: 'Qur’an, al-Baqarah 2:195',
          },
        ],
        remember: 'Ihsan = worship Allah as if you see Him. If not, know that He sees you.',
        quiz: [
          {
            question: 'What is the highest of the three levels?',
            options: ['Islam', 'Iman', 'Ihsan'],
            answer: 2,
          },
          {
            question: 'If we cannot worship as if we see Allah, what should we remember?',
            options: ['That Allah sees us', 'That the prayer is short', 'That others are watching'],
            answer: 0,
          },
          {
            question: 'Where can we show Ihsan?',
            options: ['Only in salah', 'In worship and in how we treat people', 'Only in Ramadan'],
            answer: 1,
          },
        ],
      },
    ],
  },
  {
    id: 'sifat-salah',
    title: 'Sifat Salat an-Nabi ﷺ',
    arabicTitle: 'صِفَةُ صَلَاةِ النَّبِيِّ ﷺ',
    subtitle: 'How the Prophet ﷺ prayed, step by step',
    intro:
      'The Prophet ﷺ told us to pray the way we saw him pray. In this topic we go through his prayer from start to finish, with the hadith that describe each step. Some small details differ between the schools of fiqh. When they do, the lesson says so: follow what your teacher shows you.',
    keyQuote: {
      arabic: 'صَلُّوا كَمَا رَأَيْتُمُونِي أُصَلِّي',
      english: 'Pray as you have seen me praying.',
      source: 'Sahih al-Bukhari 631',
    },
    lessons: [
      {
        id: 'salah-1',
        title: 'Before you pray: the conditions',
        arabicTitle: 'شُرُوطُ الصَّلَاة',
        summary: 'Things that must be in place before the prayer starts. Without them the prayer is not valid.',
        points: [
          'A condition (shart) comes before the prayer and lasts through it. If one is missing without an excuse, the prayer is not valid.',
          'These are the conditions most scholars teach. Your teacher may list them in a slightly different order or number.',
        ],
        steps: [
          { title: 'Purity (taharah)', text: 'Being in wudu, and having made ghusl if it is needed.' },
          { title: 'Clean body, clothes and place', text: 'No impurity (najasah) on your body, your clothes or where you pray.' },
          { title: 'Covering the ‘awrah', text: 'Wearing clothes that cover what must be covered in prayer.' },
          { title: 'The time has come in', text: 'Each prayer has its own time. It is prayed after its time starts.' },
          { title: 'Facing the qiblah', text: 'Facing the Ka‘bah in Makkah.' },
          { title: 'Intention (niyyah)', text: 'Knowing in your heart which prayer you are about to pray.' },
        ],
        quotes: [
          {
            arabic: 'لَا تُقْبَلُ صَلَاةُ مَنْ أَحْدَثَ حَتَّى يَتَوَضَّأَ',
            english: 'The prayer of a person who has broken their wudu is not accepted until they make wudu.',
            source: 'Sahih al-Bukhari 135 · Sahih Muslim 225',
          },
          {
            arabic: 'إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا',
            english: 'Indeed, the prayer has been prescribed for the believers at fixed times.',
            source: 'Qur’an, an-Nisa 4:103',
          },
        ],
        remember: 'Before Allahu akbar: wudu, clean, covered, on time, facing the qiblah, with intention.',
        quiz: [
          {
            question: 'Which of these is a condition of the prayer?',
            options: ['Praying in a mosque', 'Facing the qiblah', 'Praying with others'],
            answer: 1,
          },
          {
            question: 'Can you pray Dhuhr before its time starts?',
            options: ['Yes, any time', 'No, it is prayed after its time starts', 'Only on Fridays'],
            answer: 1,
          },
          {
            question: 'Where is the intention made?',
            options: ['In the heart', 'It must be shouted', 'Written on paper'],
            answer: 0,
          },
        ],
      },
      {
        id: 'salah-2',
        title: 'Starting the prayer and the recitation',
        arabicTitle: 'تَكْبِيرَةُ الإِحْرَامِ وَالقِرَاءَة',
        summary: 'From the first Allahu akbar to the end of the recitation while standing.',
        points: [
          'More than one opening du‘a is reported from the Prophet ﷺ. One is given below, and your teacher may teach another.',
          'Where to place the hands on the body differs between the schools of fiqh. Follow your teacher.',
        ],
        steps: [
          { title: 'Stand and face the qiblah', text: 'Stand straight, look at the place of sujud, with the intention in your heart.' },
          { title: 'Takbirat al-ihram', text: 'Say “Allahu akbar” and raise your hands level with your shoulders or ears. This starts the prayer.' },
          { title: 'Hands', text: 'Place the right hand over the left.' },
          { title: 'Opening du‘a', text: 'Say an opening du‘a quietly.' },
          { title: 'Seek refuge and say Bismillah', text: '“A‘udhu billahi min ash-shaytan ir-rajim. Bismillah ir-Rahman ir-Rahim.”' },
          { title: 'Al-Fatihah', text: 'Recite Surah al-Fatihah in every rak‘ah, then say “Amin”.' },
          { title: 'Another surah', text: 'In the first two rak‘ahs, recite another surah or some verses after al-Fatihah.' },
        ],
        quotes: [
          {
            arabic: 'كَانَ يَرْفَعُ يَدَيْهِ حَذْوَ مَنْكِبَيْهِ إِذَا افْتَتَحَ الصَّلَاةَ',
            english: 'He (the Prophet ﷺ) used to raise his hands level with his shoulders when he started the prayer.',
            source: 'Ibn ‘Umar · Sahih al-Bukhari 735 · Sahih Muslim 390 (raising them to the ears is also reported: Sahih Muslim 391)',
          },
          {
            arabic: 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَهَ غَيْرُكَ',
            english: 'Glory be to You, O Allah, and praise. Blessed is Your name, exalted is Your majesty, and there is no god but You.',
            source: 'An opening du‘a · Sunan Abi Dawud 775 · Jami‘ at-Tirmidhi 243',
          },
          {
            arabic: 'لَا صَلَاةَ لِمَنْ لَمْ يَقْرَأْ بِفَاتِحَةِ الْكِتَابِ',
            english: 'There is no prayer for the one who does not recite the Opening of the Book (al-Fatihah).',
            source: 'Sahih al-Bukhari 756 · Sahih Muslim 394',
          },
        ],
        remember: 'Allahu akbar with raised hands, opening du‘a, al-Fatihah in every rak‘ah, then a surah in the first two.',
        quiz: [
          {
            question: 'What is the first Allahu akbar of the prayer called?',
            options: ['Takbirat al-ihram', 'Tashahhud', 'Taslim'],
            answer: 0,
          },
          {
            question: 'Which surah is recited in every rak‘ah?',
            options: ['Surah al-Ikhlas', 'Surah al-Fatihah', 'Surah an-Nas'],
            answer: 1,
          },
          {
            question: 'In which rak‘ahs do we add another surah after al-Fatihah?',
            options: ['Only the last one', 'The first two', 'None'],
            answer: 1,
          },
        ],
      },
      {
        id: 'salah-3',
        title: 'Ruku‘ and standing up again',
        arabicTitle: 'الرُّكُوعُ وَالرَّفْعُ مِنْه',
        summary: 'How the Prophet ﷺ bowed, what he said, and how he stood back up.',
        points: [
          '‘A’ishah described that when the Prophet ﷺ bowed, he did not raise his head up or let it drop down, but kept it level with his back (Sahih Muslim 498).',
          'Stay still in each position before moving to the next one.',
        ],
        steps: [
          { title: 'Go into ruku‘', text: 'Say “Allahu akbar” and bow, with your hands on your knees.' },
          { title: 'Straight back', text: 'Keep your back flat and your head level with it.' },
          { title: 'Say the tasbih', text: '“Subhana rabbiyal-‘adhim” (Glory be to my Lord, the Most Great), usually three times.' },
          { title: 'Stand up', text: 'Rise saying “Sami‘allahu liman hamidah” (Allah hears the one who praises Him).' },
          { title: 'Praise while standing', text: 'Standing straight and still, say “Rabbana wa lakal-hamd” (Our Lord, to You is all praise).' },
        ],
        quotes: [
          {
            arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
            english: 'Glory be to my Lord, the Most Great. (said in ruku‘)',
            source: 'Hudhayfah · Sahih Muslim 772',
          },
          {
            arabic: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ … رَبَّنَا وَلَكَ الْحَمْدُ',
            english: 'Allah hears the one who praises Him … Our Lord, to You is all praise.',
            source: 'Abu Hurayrah · Sahih al-Bukhari 789 · Sahih Muslim 392',
          },
        ],
        remember: 'In ruku‘: back flat, “Subhana rabbiyal-‘adhim”. Rising: “Sami‘allahu liman hamidah, Rabbana wa lakal-hamd”.',
        quiz: [
          {
            question: 'What do we say in ruku‘?',
            options: ['Subhana rabbiyal-a‘la', 'Subhana rabbiyal-‘adhim', 'Rabbighfir li'],
            answer: 1,
          },
          {
            question: 'How should the back be in ruku‘?',
            options: ['Flat and straight', 'Curved down', 'Head held up high'],
            answer: 0,
          },
          {
            question: 'What do we say while standing back up from ruku‘?',
            options: ['Sami‘allahu liman hamidah', 'As-salamu ‘alaykum', 'Amin'],
            answer: 0,
          },
        ],
      },
      {
        id: 'salah-4',
        title: 'Sujud and the sitting between',
        arabicTitle: 'السُّجُودُ وَالجُلُوسُ بَيْنَ السَّجْدَتَيْن',
        summary: 'The prostration on seven parts of the body, and the short sitting between the two sujud.',
        points: [
          'Sujud is the moment a servant is closest to Allah, so it is a good time to make du‘a.',
          'Keep your arms away from your sides and your forearms off the ground.',
        ],
        steps: [
          { title: 'Go down', text: 'Say “Allahu akbar” and go down into sujud.' },
          { title: 'Seven parts', text: 'The forehead with the nose, both hands, both knees and the toes of both feet touch the ground.' },
          { title: 'Say the tasbih', text: '“Subhana rabbiyal-a‘la” (Glory be to my Lord, the Most High), usually three times.' },
          { title: 'Sit up', text: 'Say “Allahu akbar” and sit up calmly.' },
          { title: 'Du‘a while sitting', text: '“Rabbighfir li, rabbighfir li” (My Lord, forgive me).' },
          { title: 'Second sujud', text: 'Say “Allahu akbar” and make the second sujud the same way.' },
        ],
        quotes: [
          {
            arabic: 'أُمِرْتُ أَنْ أَسْجُدَ عَلَى سَبْعَةِ أَعْظُمٍ',
            english: 'I have been commanded to prostrate on seven bones (parts of the body).',
            source: 'Ibn ‘Abbas · Sahih al-Bukhari 812 · Sahih Muslim 490',
          },
          {
            arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلَى',
            english: 'Glory be to my Lord, the Most High. (said in sujud)',
            source: 'Hudhayfah · Sahih Muslim 772',
          },
          {
            arabic: 'أَقْرَبُ مَا يَكُونُ الْعَبْدُ مِنْ رَبِّهِ وَهُوَ سَاجِدٌ، فَأَكْثِرُوا الدُّعَاءَ',
            english: 'The closest a servant is to his Lord is when he is in sujud, so make plenty of du‘a.',
            source: 'Abu Hurayrah · Sahih Muslim 482',
          },
          {
            arabic: 'رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي',
            english: 'My Lord, forgive me. My Lord, forgive me. (between the two sujud)',
            source: 'Hudhayfah · Sunan Abi Dawud 874 · Sunan Ibn Majah 897',
          },
        ],
        remember: 'Seven parts on the ground. “Subhana rabbiyal-a‘la”. Between the two sujud: “Rabbighfir li”.',
        quiz: [
          {
            question: 'How many parts of the body touch the ground in sujud?',
            options: ['Five', 'Seven', 'Nine'],
            answer: 1,
          },
          {
            question: 'What do we say in sujud?',
            options: ['Subhana rabbiyal-a‘la', 'Subhana rabbiyal-‘adhim', 'Allahu akbar only'],
            answer: 0,
          },
          {
            question: 'When is a servant closest to Allah?',
            options: ['While standing', 'In sujud', 'After the prayer'],
            answer: 1,
          },
        ],
      },
      {
        id: 'salah-5',
        title: 'Tashahhud and ending the prayer',
        arabicTitle: 'التَّشَهُّدُ وَالتَّسْلِيم',
        summary: 'The sitting, the tashahhud, sending salah on the Prophet ﷺ, and the salam.',
        points: [
          'In a prayer of three or four rak‘ahs, sit after the second rak‘ah for the first tashahhud, then stand for the rest.',
          'In the last rak‘ah, sit for the final tashahhud, then send salah on the Prophet ﷺ, make du‘a, and end with the salam.',
          'More than one wording of the tashahhud is authentic. The one below is from Ibn Mas‘ud. Another, from Ibn ‘Abbas, is in Sahih Muslim 403. Follow your teacher.',
        ],
        steps: [
          { title: 'Sit', text: 'Sit calmly after the second sujud.' },
          { title: 'Tashahhud', text: 'Recite the tashahhud (at-tahiyyatu lillah…).' },
          { title: 'Salah on the Prophet ﷺ', text: 'In the last sitting, recite the salah on the Prophet ﷺ (as-salah al-Ibrahimiyyah).' },
          { title: 'Du‘a', text: 'Make du‘a before the salam.' },
          { title: 'Salam', text: 'Turn your head to the right, then the left, saying “As-salamu ‘alaykum wa rahmatullah” each time.' },
        ],
        quotes: [
          {
            arabic:
              'التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
            english:
              'All greetings, prayers and good things are for Allah. Peace be upon you, O Prophet, and the mercy of Allah and His blessings. Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no god but Allah, and I bear witness that Muhammad is His servant and Messenger.',
            source: 'Tashahhud of Ibn Mas‘ud · Sahih al-Bukhari 831 · Sahih Muslim 402',
          },
          {
            arabic:
              'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
            english:
              'O Allah, send prayers on Muhammad and the family of Muhammad, as You sent prayers on Ibrahim and the family of Ibrahim; You are Praiseworthy, Glorious. O Allah, bless Muhammad and the family of Muhammad, as You blessed Ibrahim and the family of Ibrahim; You are Praiseworthy, Glorious.',
            source: 'Ka‘b ibn ‘Ujrah · Sahih al-Bukhari 3370',
          },
          {
            arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ',
            english: 'Peace be upon you and the mercy of Allah. (to the right, then to the left)',
            source: 'Ibn Mas‘ud · Sunan Abi Dawud 996 · Jami‘ at-Tirmidhi 295',
          },
        ],
        remember: 'Sit, tashahhud, salah on the Prophet ﷺ, du‘a, then salam to the right and the left.',
        quiz: [
          {
            question: 'In a four-rak‘ah prayer, when is the first tashahhud?',
            options: ['After the first rak‘ah', 'After the second rak‘ah', 'There is only one tashahhud'],
            answer: 1,
          },
          {
            question: 'How do we end the prayer?',
            options: ['With Allahu akbar', 'With the salam to the right and the left', 'By standing up'],
            answer: 1,
          },
          {
            question: 'The salah on the Prophet ﷺ mentions which other prophet?',
            options: ['Musa', 'Ibrahim', 'Nuh'],
            answer: 1,
          },
        ],
      },
      {
        id: 'salah-6',
        title: 'Calm and focus in the prayer',
        arabicTitle: 'الطُّمَأْنِينَةُ وَالخُشُوع',
        summary: 'The story of the man who prayed too fast, and how to pray with a calm, present heart.',
        points: [
          'A man prayed and then greeted the Prophet ﷺ, who told him, “Go back and pray, for you have not prayed.” This happened three times.',
          'Then the Prophet ﷺ taught him: bow until you are at rest in ruku‘, stand until you are straight, prostrate until you are at rest in sujud, and sit until you are at rest.',
          'Being calm and still in each position (tuma’ninah) is part of the prayer. Rushing can spoil it.',
          'Khushu‘ is a humble, present heart: knowing who you are standing in front of, and thinking about what you say.',
          'Common mistakes: rushing, looking around, moving before a position is finished, and moving ahead of the imam. The Prophet ﷺ warned strongly against moving before the imam (Sahih al-Bukhari 691 · Sahih Muslim 427).',
        ],
        quotes: [
          {
            arabic: 'ارْجِعْ فَصَلِّ فَإِنَّكَ لَمْ تُصَلِّ',
            english: 'Go back and pray, for you have not prayed.',
            source: 'Abu Hurayrah · Sahih al-Bukhari 757 · Sahih Muslim 397',
          },
          {
            arabic: 'ثُمَّ ارْكَعْ حَتَّى تَطْمَئِنَّ رَاكِعًا',
            english: 'Then bow until you are at rest in bowing.',
            source: 'From the same hadith · Sahih al-Bukhari 757',
          },
          {
            arabic: 'قَدْ أَفْلَحَ الْمُؤْمِنُونَ ۝ الَّذِينَ هُمْ فِي صَلَاتِهِمْ خَاشِعُونَ',
            english: 'Successful indeed are the believers, those who are humble in their prayer.',
            source: 'Qur’an, al-Mu’minun 23:1–2',
          },
        ],
        remember: 'Be still in every position. Pray as if it is your last prayer, with a present heart.',
        quiz: [
          {
            question: 'Why did the Prophet ﷺ tell the man to pray again?',
            options: ['He prayed too fast, without calm', 'He prayed in the wrong place', 'He prayed too long'],
            answer: 0,
          },
          {
            question: 'What is tuma’ninah?',
            options: ['Being still and calm in each position', 'Praying very loudly', 'Praying only at home'],
            answer: 0,
          },
          {
            question: 'Who does Allah call successful in Surah al-Mu’minun?',
            options: ['Those who pray quickly', 'Those who are humble in their prayer', 'Those who pray only on Friday'],
            answer: 1,
          },
        ],
      },
    ],
  },
];


COURSE.push(...ACADEMY_MODULES);

export const ALL_LESSON_IDS = COURSE.flatMap((m) => m.lessons.map((l) => l.id));

// ---------------------------------------------------------------------------
// Extra quiz questions (two more per lesson). The right answer is written
// first here; the course shuffles the options before showing them.
// ---------------------------------------------------------------------------

const EXTRA_QUIZ: Record<string, QuizQuestion[]> = {
  'maratib-1': [
    { question: 'What did the man say after the Prophet ﷺ answered each question?', options: ['“You have spoken the truth”', '“I did not know that”', '“Please say it again”'], answer: 0 },
    { question: 'How did the man sit in front of the Prophet ﷺ?', options: ['Close to him, knee to knee', 'Far away at the door', 'Standing behind him'], answer: 0 },
  ],
  'maratib-2': [
    { question: 'Which is the first pillar of Islam?', options: ['The Shahadah', 'Hajj', 'Zakah'], answer: 0 },
    { question: 'In which month do Muslims fast?', options: ['Ramadan', 'Shawwal', 'Muharram'], answer: 0 },
  ],
  'maratib-3': [
    { question: 'Which book was given to Prophet Musa (peace be upon him)?', options: ['The Tawrah', 'The Injil', 'The Zabur'], answer: 0 },
    { question: 'What were the angels created from?', options: ['Light', 'Clay', 'Fire'], answer: 0 },
  ],
  'maratib-4': [
    { question: 'Ihsan means doing things…', options: ['With excellence, in the best way', 'As fast as possible', 'Only when people are watching'], answer: 0 },
    { question: 'Which is an example of Ihsan in salah?', options: ['Praying calmly and with focus', 'Rushing to finish', 'Looking around the room'], answer: 0 },
  ],
  'salah-1': [
    { question: 'What do we make before salah to be clean?', options: ['Wudu', 'A snack', 'A phone call'], answer: 0 },
    { question: 'Which way do we face when we pray?', options: ['Towards the Ka‘bah (the qiblah)', 'Any way we like', 'Towards the window'], answer: 0 },
  ],
  'salah-2': [
    { question: 'What do we say after finishing al-Fatihah?', options: ['Amin', 'Allahu akbar', 'As-salamu ‘alaykum'], answer: 0 },
    { question: 'Where do we look while standing in salah?', options: ['At the place of sujud', 'At the ceiling', 'At the person next to us'], answer: 0 },
  ],
  'salah-3': [
    { question: 'Where do our hands go in ruku‘?', options: ['On our knees', 'On our head', 'Behind our back'], answer: 0 },
    { question: 'What does “Subhana rabbiyal-‘adhim” mean?', options: ['Glory be to my Lord, the Most Great', 'Allah is the Greatest', 'Peace be upon you'], answer: 0 },
  ],
  'salah-4': [
    { question: 'What do we say when sitting between the two sujud?', options: ['Rabbighfir li (My Lord, forgive me)', 'Amin', 'Sami‘allahu liman hamidah'], answer: 0 },
    { question: 'How many sujud are in each rak‘ah?', options: ['Two', 'One', 'Four'], answer: 0 },
  ],
  'salah-5': [
    { question: 'Which way do we turn first for the salam?', options: ['To the right', 'To the left', 'Down to the floor'], answer: 0 },
    { question: 'How many rak‘ahs does Maghrib have?', options: ['Three', 'Two', 'Four'], answer: 0 },
  ],
  'salah-6': [
    { question: 'What is khushu‘?', options: ['A humble heart that is present in the prayer', 'Praying very quickly', 'Praying with our eyes on the clock'], answer: 0 },
    { question: 'When we pray behind an imam, we should…', options: ['Follow him and never move before him', 'Move before him to finish first', 'Do the moves in any order'], answer: 0 },
  ],
};

for (const mod of COURSE) {
  for (const lesson of mod.lessons) {
    lesson.quiz.push(...(EXTRA_QUIZ[lesson.id] ?? ACADEMY_EXTRA_QUIZ[lesson.id] ?? []));
  }
}

// ---------------------------------------------------------------------------
// Mini games
// ---------------------------------------------------------------------------

export type Game =
  | { id: string; kind: 'order'; title: string; intro: string; module: string; items: string[] }
  | { id: string; kind: 'match'; title: string; intro: string; module: string; pairs: { left: string; right: string }[] }
  | { id: string; kind: 'sort'; title: string; intro: string; module: string; buckets: [string, string]; items: { text: string; bucket: 0 | 1 }[] }
  | { id: string; kind: 'speed'; title: string; intro: string; module: string; seconds: number; statements: { text: string; isTrue: boolean }[] };

export const GAMES: Game[] = [
  {
    id: 'order-pillars',
    kind: 'order',
    module: 'maratib',
    title: 'Pillar Builder',
    intro: 'Put the five pillars of Islam in the order the Prophet ﷺ said them in the Hadith of Jibril.',
    items: ['The Shahadah', 'Salah', 'Zakah', 'Fasting in Ramadan', 'Hajj'],
  },
  {
    id: 'match-maratib',
    kind: 'match',
    module: 'maratib',
    title: 'Word Match: Maratib',
    intro: 'Tap a word, then tap what it means.',
    pairs: [
      { left: 'Islam', right: 'The five pillars, what we do' },
      { left: 'Iman', right: 'The six pillars, what we believe' },
      { left: 'Ihsan', right: 'Worshipping Allah as if you see Him' },
      { left: 'Shahadah', right: 'Bearing witness there is no god but Allah' },
      { left: 'al-Qadar', right: 'The decree of Allah, good and bad' },
    ],
  },
  {
    id: 'sort-islam-iman',
    kind: 'sort',
    module: 'maratib',
    title: 'Islam or Iman?',
    intro: 'Is it a pillar of Islam or a pillar of Iman? Put each one in the right basket.',
    buckets: ['Pillar of Islam', 'Pillar of Iman'],
    items: [
      { text: 'Praying salah', bucket: 0 },
      { text: 'Belief in the angels', bucket: 1 },
      { text: 'Giving zakah', bucket: 0 },
      { text: 'Belief in the books', bucket: 1 },
      { text: 'Fasting in Ramadan', bucket: 0 },
      { text: 'Belief in the messengers', bucket: 1 },
      { text: 'Hajj', bucket: 0 },
      { text: 'Belief in the Last Day', bucket: 1 },
      { text: 'Belief in al-Qadar', bucket: 1 },
    ],
  },
  {
    id: 'order-rakah',
    kind: 'order',
    module: 'sifat-salah',
    title: 'Build a Rak‘ah',
    intro: 'Put the steps of one rak‘ah in the right order.',
    items: ['Allahu akbar', 'Recite al-Fatihah', 'Ruku‘', 'Stand up straight', 'First sujud', 'Sit between the two sujud', 'Second sujud'],
  },
  {
    id: 'order-ending',
    kind: 'order',
    module: 'sifat-salah',
    title: 'Finish the Prayer',
    intro: 'Put the end of the prayer in the right order.',
    items: ['Sit for the last tashahhud', 'Say the tashahhud', 'Send salah on the Prophet ﷺ', 'Make du‘a', 'Salam to the right, then to the left'],
  },
  {
    id: 'match-salah',
    kind: 'match',
    module: 'sifat-salah',
    title: 'Word Match: Salah',
    intro: 'Match each position with what we say in it.',
    pairs: [
      { left: 'Ruku‘', right: 'Subhana rabbiyal-‘adhim' },
      { left: 'Sujud', right: 'Subhana rabbiyal-a‘la' },
      { left: 'Rising from ruku‘', right: 'Sami‘allahu liman hamidah' },
      { left: 'Between the two sujud', right: 'Rabbighfir li' },
      { left: 'The end', right: 'As-salamu ‘alaykum wa rahmatullah' },
    ],
  },
  {
    id: 'speed-round',
    kind: 'speed',
    module: 'all',
    title: 'Speed Round',
    intro: 'True or false? Answer as many as you can in 60 seconds.',
    seconds: 60,
    statements: [
      { text: 'There are six pillars of Iman.', isTrue: true },
      { text: 'Hajj is for whoever is able to go.', isTrue: true },
      { text: 'We recite al-Fatihah only in the first rak‘ah.', isTrue: false },
      { text: 'Seven parts of the body touch the ground in sujud.', isTrue: true },
      { text: 'Ihsan is to worship Allah as if you see Him.', isTrue: true },
      { text: 'The man in the Hadith of Jibril was a traveller everyone knew.', isTrue: false },
      { text: 'We end the prayer by saying Allahu akbar.', isTrue: false },
      { text: 'We need wudu before salah.', isTrue: true },
      { text: 'In ruku‘ we say Subhana rabbiyal-a‘la.', isTrue: false },
      { text: 'Belief in al-Qadar is a pillar of Iman.', isTrue: true },
      { text: 'It is fine to move before the imam.', isTrue: false },
      { text: 'Maghrib has three rak‘ahs.', isTrue: true },
      { text: 'Iman is a level above Islam.', isTrue: true },
      { text: 'Zakah is a pillar of Iman.', isTrue: false },
      { text: 'We face the Ka‘bah when we pray.', isTrue: true },
      { text: 'Between the two sujud we say Rabbighfir li.', isTrue: true },
    ],
  },
];

GAMES.push(...ACADEMY_GAMES);
