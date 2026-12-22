// Islamic Learning Academy modules (oromorc.org/course), written to the same
// depth as the January workshop modules: points, steps, Qur'an and hadith
// quotes with their sources, a "remember" line and five quiz questions per
// lesson. Lesson ids are unchanged so students keep their progress.
//
// Please have this checked by the centre's teachers. Where the schools of
// fiqh or the readings (qira'at) differ on a detail, the lesson says so and
// points students to their teacher. Tajweed counts follow the reading of
// Hafs from 'Asim by way of ash-Shatibiyyah, the one most commonly taught.

import type { CourseModule, Game, QuizQuestion } from './course-january-2027';

export const ACADEMY_MODULES: CourseModule[] = [
  // -------------------------------------------------------------------------
  {
    id: 'aqeedah',
    title: 'Aqeedah: Belief and Faith',
    arabicTitle: 'العَقِيدَة',
    subtitle: 'Knowing Allah, His messengers and the Last Day',
    intro:
      'Aqeedah is what a Muslim believes in the heart. It is the root, and our actions are the branches. In this module we learn who Allah is, why He sent the messengers, and what happens on the Last Day.',
    keyQuote: {
      arabic: 'فَاعْلَمْ أَنَّهُ لَا إِلَٰهَ إِلَّا اللَّهُ',
      english: 'So know that there is no god worthy of worship except Allah.',
      source: 'Qur’an 47:19',
    },
    lessons: [
      {
        id: 'aqeedah-1',
        title: 'Tawhid: Allah is One',
        arabicTitle: 'التَّوْحِيد',
        summary: 'Tawhid means believing that Allah is One, and worshipping Him alone.',
        points: [
          'Tawhid comes from the Arabic word for “one”. It is the first thing every messenger taught, and the meaning of “La ilaha illa Allah”.',
          'Allah alone created everything, gives provision, gives life and causes death. Nothing happens in the universe without Him.',
          'Because He alone creates and provides, He alone deserves our worship: our prayer, du‘a, fasting, sacrifice and trust.',
          'Allah has the most beautiful names and perfect attributes, and nothing in creation is like Him.',
          'The opposite of tawhid is shirk: giving any part of worship to someone or something other than Allah. It is the greatest sin.',
        ],
        steps: [
          { title: 'Allah is the only Creator', text: 'The heavens, the earth and everything in them were created by Allah alone.' },
          { title: 'Allah alone deserves worship', text: 'We pray to Him, make du‘a to Him and rely on Him alone.' },
          { title: 'His beautiful names', text: 'Such as ar-Rahman (the Most Merciful), al-‘Alim (the All-Knowing) and al-Qadir (the All-Powerful). We call on Him by them.' },
          { title: 'Nothing is like Him', text: 'We do not compare Allah to His creation in any way.' },
        ],
        quotes: [
          {
            arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
            english: 'Say: He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born, and there is none equal to Him.',
            source: 'Qur’an 112:1–4 (Surah al-Ikhlas)',
          },
          {
            arabic: 'لَيْسَ كَمِثْلِهِ شَيْءٌ ۖ وَهُوَ السَّمِيعُ الْبَصِيرُ',
            english: 'There is nothing like Him, and He is the All-Hearing, the All-Seeing.',
            source: 'Qur’an 42:11',
          },
          {
            arabic: 'وَمَا خَلَقْتُ الْجِنَّ وَالْإِنسَ إِلَّا لِيَعْبُدُونِ',
            english: 'I did not create the jinn and mankind except to worship Me.',
            source: 'Qur’an 51:56',
          },
        ],
        remember: 'Allah is One. He alone creates, and He alone is worshipped. Nothing is like Him.',
        quiz: [
          { question: 'What does tawhid mean?', options: ['Believing Allah is One and worshipping Him alone', 'Praying in the masjid', 'Reading the Qur’an every day'], answer: 0 },
          { question: 'What is the opposite of tawhid?', options: ['Shirk', 'Sabr', 'Shukr'], answer: 0 },
          { question: 'Which surah is all about the Oneness of Allah?', options: ['Surah al-Ikhlas', 'Surah al-Fil', 'Surah al-Kawthar'], answer: 0 },
        ],
      },
      {
        id: 'aqeedah-2',
        title: 'The messengers and the Final Prophet ﷺ',
        arabicTitle: 'الإِيمَانُ بِالرُّسُل',
        summary: 'Allah sent a messenger to every nation. The last of them is Muhammad ﷺ.',
        points: [
          'Allah sent prophets and messengers to guide people. Every one of them called to the same thing: worship Allah alone.',
          'Twenty-five prophets are named in the Qur’an, from Adam to Muhammad ﷺ. There were many more that Allah did not name for us.',
          'Five are called Ulul-‘Azm, the messengers of firm resolve: Nuh, Ibrahim, Musa, ‘Isa and Muhammad ﷺ.',
          'The prophets were the best of people: truthful, trustworthy and patient. They were human beings, not angels and not gods.',
          'Muhammad ﷺ is the Seal of the Prophets. No prophet comes after him, and his message is for all people until the Last Day.',
        ],
        steps: [
          { title: 'Adam', text: 'The first human and the first prophet.' },
          { title: 'Nuh', text: 'Called his people for 950 years and built the ark.' },
          { title: 'Ibrahim', text: 'The friend of Allah (Khalil Allah). He and Isma‘il built the Ka‘bah.' },
          { title: 'Musa', text: 'Was given the Tawrah and spoke with Allah.' },
          { title: '‘Isa', text: 'Was given the Injil. He was born to Maryam without a father, by the command of Allah.' },
          { title: 'Muhammad ﷺ', text: 'Was given the Qur’an. The last messenger, sent as a mercy to the worlds.' },
        ],
        quotes: [
          {
            arabic: 'وَلَقَدْ بَعَثْنَا فِي كُلِّ أُمَّةٍ رَّسُولًا أَنِ اعْبُدُوا اللَّهَ وَاجْتَنِبُوا الطَّاغُوتَ',
            english: 'We sent to every nation a messenger, saying: Worship Allah and avoid false gods.',
            source: 'Qur’an 16:36',
          },
          {
            arabic: 'مَّا كَانَ مُحَمَّدٌ أَبَا أَحَدٍ مِّن رِّجَالِكُمْ وَلَٰكِن رَّسُولَ اللَّهِ وَخَاتَمَ النَّبِيِّينَ',
            english: 'Muhammad is not the father of any of your men, but he is the Messenger of Allah and the Seal of the Prophets.',
            source: 'Qur’an 33:40',
          },
        ],
        remember: 'Every messenger taught tawhid. Muhammad ﷺ is the last of them, sent to all people.',
        quiz: [
          { question: 'What did every messenger call his people to?', options: ['To worship Allah alone', 'To build a big city', 'To follow their king'], answer: 0 },
          { question: 'Who is the Seal (the last) of the Prophets?', options: ['Muhammad ﷺ', '‘Isa', 'Musa'], answer: 0 },
          { question: 'How many prophets are named in the Qur’an?', options: ['25', '5', '100'], answer: 0 },
        ],
      },
      {
        id: 'aqeedah-3',
        title: 'The Last Day and al-Qadar',
        arabicTitle: 'اليَوْمُ الآخِرُ وَالقَدَر',
        summary: 'Everyone will be raised and judged, and everything happens by the decree of Allah.',
        points: [
          'Belief in the Last Day means believing in everything Allah and His Messenger ﷺ told us about what happens after death.',
          'Every good and bad deed is written, even the size of an atom. Nothing is lost or forgotten.',
          'Belief in al-Qadar means that Allah knows everything, has written it, wills it and creates it.',
          'Al-Qadar does not mean we stop trying. We still work, study and make du‘a, because Allah has given us a choice and we are responsible for it.',
          'When something good happens we thank Allah. When something hard happens we are patient, because we know it is from Him.',
        ],
        steps: [
          { title: 'Death and the grave', text: 'The life of the barzakh begins. The person is asked about their Lord, their religion and their prophet.' },
          { title: 'The Resurrection', text: 'The trumpet is blown and all people are raised from their graves.' },
          { title: 'The Gathering', text: 'Everyone is gathered before Allah and given their book of deeds.' },
          { title: 'The Scales (al-Mizan)', text: 'Good and bad deeds are weighed with perfect justice.' },
          { title: 'The Bridge (as-Sirat)', text: 'A bridge over Jahannam that every person must cross.' },
          { title: 'Jannah and Jahannam', text: 'The final home: Paradise for the people of faith, by the mercy of Allah, or the Fire.' },
        ],
        quotes: [
          {
            arabic: 'فَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ خَيْرًا يَرَهُ ۝ وَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ شَرًّا يَرَهُ',
            english: 'Whoever does an atom’s weight of good will see it, and whoever does an atom’s weight of evil will see it.',
            source: 'Qur’an 99:7–8',
          },
          {
            arabic: 'إِنَّا كُلَّ شَيْءٍ خَلَقْنَاهُ بِقَدَرٍ',
            english: 'Indeed, We have created everything according to a decree.',
            source: 'Qur’an 54:49',
          },
          {
            english: 'Know that if the whole nation gathered to benefit you with something, they could only benefit you with what Allah had already written for you.',
            source: 'Jami‘ at-Tirmidhi 2516 · an-Nawawi’s Forty Hadith 19',
          },
        ],
        remember: 'Every deed is counted on the Last Day, and everything happens by the decree of Allah. We work hard and trust Him.',
        quiz: [
          { question: 'What is weighed on the Scales (al-Mizan)?', options: ['Our good and bad deeds', 'Our money', 'Our height'], answer: 0 },
          { question: 'What does belief in al-Qadar mean?', options: ['Everything happens by the knowledge and decree of Allah', 'We do not need to try', 'Things happen by luck'], answer: 0 },
          { question: 'What should we do when something hard happens?', options: ['Be patient, because it is from Allah', 'Get angry at everyone', 'Stop praying'], answer: 0 },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: 'worship',
    title: 'Fiqh of Worship',
    arabicTitle: 'فِقْهُ العِبَادَات',
    subtitle: 'Wudu, the five prayers and fasting',
    intro:
      'Fiqh is understanding how to worship Allah correctly. These lessons teach the basics that every Muslim needs. Some details differ between the four schools of fiqh (Hanafi, Maliki, Shafi‘i and Hanbali), so follow your teacher on those.',
    keyQuote: {
      arabic: 'إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا',
      english: 'Indeed, prayer has been decreed upon the believers at fixed times.',
      source: 'Qur’an 4:103',
    },
    lessons: [
      {
        id: 'worship-1',
        title: 'Wudu: purity before prayer',
        arabicTitle: 'الوُضُوء',
        summary: 'Wudu is the washing that Allah commanded before salah. Without it the prayer is not accepted.',
        points: [
          'Islam loves cleanliness. The Prophet ﷺ said purity is half of faith.',
          'Wudu is needed for salah and for touching the mushaf (the written Qur’an), according to most scholars.',
          'The washing of the face, the arms, the wiping of the head and the washing of the feet are commanded in the Qur’an itself.',
          'Wudu is broken by going to the toilet, passing wind and deep sleep. Some other things are discussed by the scholars, so ask your teacher.',
          'If water cannot be found or cannot be used, Allah allows tayammum with clean earth.',
        ],
        steps: [
          { title: 'Intention and Bismillah', text: 'Intend wudu in your heart and say “Bismillah”.' },
          { title: 'Hands', text: 'Wash both hands up to the wrists, three times.' },
          { title: 'Mouth and nose', text: 'Rinse the mouth, then breathe water into the nose and blow it out, three times.' },
          { title: 'Face', text: 'Wash the whole face, from the hairline to the chin and from ear to ear, three times.' },
          { title: 'Arms', text: 'Wash the right arm up to and including the elbow, then the left, three times each.' },
          { title: 'Head and ears', text: 'Wipe over the head with wet hands, then wipe the ears.' },
          { title: 'Feet', text: 'Wash the right foot up to and including the ankle, then the left, three times each.' },
        ],
        quotes: [
          {
            arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا إِذَا قُمْتُمْ إِلَى الصَّلَاةِ فَاغْسِلُوا وُجُوهَكُمْ وَأَيْدِيَكُمْ إِلَى الْمَرَافِقِ',
            english: 'O you who believe, when you rise for prayer, wash your faces and your arms up to the elbows…',
            source: 'Qur’an 5:6',
          },
          {
            arabic: 'الطُّهُورُ شَطْرُ الإِيمَانِ',
            english: 'Purity is half of faith.',
            source: 'Sahih Muslim 223',
          },
        ],
        remember: 'No wudu, no salah. Face, arms, head and feet, in order, with care.',
        quiz: [
          { question: 'What do we say at the start of wudu?', options: ['Bismillah', 'Amin', 'As-salamu ‘alaykum'], answer: 0 },
          { question: 'Up to where do we wash the arms?', options: ['Up to and including the elbows', 'Only the fingers', 'Up to the shoulders'], answer: 0 },
          { question: 'What can we do if there is no water?', options: ['Tayammum with clean earth', 'Skip the prayer', 'Pray without any purity'], answer: 0 },
        ],
      },
      {
        id: 'worship-2',
        title: 'The five daily prayers',
        arabicTitle: 'الصَّلَوَاتُ الخَمْس',
        summary: 'Five prayers at five times, every day. Salah is the second pillar of Islam.',
        points: [
          'Salah was made obligatory on the night of al-Isra’ wal-Mi‘raj, when the Prophet ﷺ was taken up to the heavens.',
          'Every Muslim who has reached puberty and is of sound mind must pray. Children are taught from seven so that it becomes a habit.',
          'Each prayer has its own time. It must be prayed within its time and not delayed without a valid reason.',
          'The first deed a person will be asked about on the Day of Judgement is their salah.',
          'The Prophet ﷺ compared the five prayers to bathing in a river five times a day: no dirt would be left.',
        ],
        steps: [
          { title: 'Fajr: 2 rak‘ahs', text: 'From true dawn until sunrise.' },
          { title: 'Dhuhr: 4 rak‘ahs', text: 'From just after midday, when the sun passes its highest point.' },
          { title: '‘Asr: 4 rak‘ahs', text: 'The afternoon prayer, until the sun sets. Do not delay it until the sun turns yellow.' },
          { title: 'Maghrib: 3 rak‘ahs', text: 'From sunset until the red twilight has gone.' },
          { title: '‘Isha’: 4 rak‘ahs', text: 'The night prayer, after the twilight has gone.' },
        ],
        quotes: [
          {
            arabic: 'إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا',
            english: 'Indeed, prayer has been decreed upon the believers at fixed times.',
            source: 'Qur’an 4:103',
          },
          {
            english: 'If there were a river at the door of one of you and he bathed in it five times a day, would any dirt remain on him? That is like the five prayers: Allah wipes away sins with them.',
            source: 'Sahih al-Bukhari 528 · Sahih Muslim 667',
          },
          {
            english: 'The first deed a servant will be held to account for on the Day of Resurrection is his prayer.',
            source: 'Jami‘ at-Tirmidhi 413 · Sunan an-Nasa’i 465',
          },
        ],
        remember: 'Fajr 2, Dhuhr 4, ‘Asr 4, Maghrib 3, ‘Isha’ 4. That is 17 rak‘ahs every day, each at its time.',
        quiz: [
          { question: 'How many rak‘ahs does Fajr have?', options: ['Two', 'Three', 'Four'], answer: 0 },
          { question: 'How many obligatory rak‘ahs are there in one day?', options: ['17', '12', '20'], answer: 0 },
          { question: 'What did the Prophet ﷺ compare the five prayers to?', options: ['Bathing in a river five times a day', 'Eating five meals', 'Walking five kilometres'], answer: 0 },
        ],
      },
      {
        id: 'worship-3',
        title: 'Fasting in Ramadan',
        arabicTitle: 'صِيَامُ رَمَضَان',
        summary: 'Fasting Ramadan is the fourth pillar of Islam. Its goal is taqwa: being mindful of Allah.',
        points: [
          'Fasting means not eating, drinking or doing anything else that breaks the fast, from true dawn (Fajr) until sunset (Maghrib), with the intention of worship.',
          'Ramadan is the month in which the Qur’an was first sent down. In it is Laylat al-Qadr, a night better than a thousand months.',
          'Fasting is obligatory on every Muslim who has reached puberty, is sane, healthy and not travelling. Children practise a little at a time.',
          'People who are ill or travelling may break the fast and make it up later. Women in their monthly period do not fast and make it up later.',
          'Fasting is not only about food. We also guard the tongue from lying, backbiting and bad words.',
        ],
        steps: [
          { title: 'Suhur', text: 'Eat before Fajr. The Prophet ﷺ said there is blessing in suhur.' },
          { title: 'Intention', text: 'Intend to fast for the sake of Allah.' },
          { title: 'The fast', text: 'From true dawn until sunset: no food, no drink, and guard your manners.' },
          { title: 'Iftar', text: 'Break the fast quickly at sunset, with dates or water as the Prophet ﷺ did.' },
          { title: 'Nights of Ramadan', text: 'Pray Tarawih, read Qur’an and seek Laylat al-Qadr in the last ten nights.' },
          { title: 'Zakat al-Fitr', text: 'Given before the ‘Eid prayer so that the poor can also celebrate.' },
        ],
        quotes: [
          {
            arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ كَمَا كُتِبَ عَلَى الَّذِينَ مِن قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ',
            english: 'O you who believe, fasting is prescribed for you as it was prescribed for those before you, so that you may become mindful of Allah.',
            source: 'Qur’an 2:183',
          },
          {
            english: 'Whoever fasts Ramadan out of faith and hoping for reward, his past sins will be forgiven.',
            source: 'Sahih al-Bukhari 38 · Sahih Muslim 760',
          },
        ],
        remember: 'From Fajr to Maghrib, for Allah, with good manners. The goal is taqwa.',
        quiz: [
          { question: 'When does the fast start and end each day?', options: ['From true dawn until sunset', 'From sunrise until midday', 'From midnight until noon'], answer: 0 },
          { question: 'What is the goal of fasting, according to Qur’an 2:183?', options: ['Taqwa: being mindful of Allah', 'Losing weight', 'Saving money'], answer: 0 },
          { question: 'What happens if someone is ill in Ramadan?', options: ['They may break the fast and make it up later', 'They must fast anyway', 'They can never make it up'], answer: 0 },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: 'tajweed-foundations',
    title: 'Tajweed Foundations',
    arabicTitle: 'مُقَدِّمَةٌ فِي التَّجْوِيد',
    subtitle: 'What tajweed is, where letters come from, and how they sound',
    intro:
      'Tajweed is reciting the Qur’an the way it was revealed and the way the Prophet ﷺ recited it. These lessons give you the map: where each letter comes from and the qualities that make it sound right. Tajweed is learned by listening to a teacher, so practise every lesson out loud with yours.',
    keyQuote: {
      arabic: 'وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا',
      english: 'And recite the Qur’an with measured recitation.',
      source: 'Qur’an 73:4',
    },
    lessons: [
      {
        id: 'tajweed-1',
        title: 'What is tajweed?',
        arabicTitle: 'مَا هُوَ التَّجْوِيد؟',
        summary: 'Tajweed means “to make better”. It is giving every letter its right when we recite.',
        points: [
          'In Arabic, tajweed means to improve or make something excellent. In recitation, it means pronouncing each letter from its correct place, with its correct qualities and rules.',
          'The Qur’an was passed down from teacher to student, all the way back to the Prophet ﷺ, who learned it from Jibril.',
          'A clear mistake (lahn jali) changes a letter or a vowel and can change the meaning. Every reciter must avoid it.',
          'A hidden mistake (lahn khafi) is missing a rule like ghunnah or madd. The meaning stays, but the recitation is not complete.',
          'Do not be discouraged if it is hard. The one who struggles to recite gets a double reward.',
        ],
        quotes: [
          {
            arabic: 'وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا',
            english: 'And recite the Qur’an with measured recitation.',
            source: 'Qur’an 73:4',
          },
          {
            english: 'The one who is skilled in the Qur’an is with the noble, righteous scribes (angels). And the one who recites it with difficulty, stumbling over it, has two rewards.',
            source: 'Sahih al-Bukhari 4937 · Sahih Muslim 798',
          },
        ],
        remember: 'Tajweed gives every letter its right. Learn it from a teacher, and keep going even when it is hard.',
        quiz: [
          { question: 'What does the word tajweed mean?', options: ['To make better or excellent', 'To read fast', 'To write neatly'], answer: 0 },
          { question: 'Which kind of mistake can change the meaning?', options: ['Lahn jali (a clear mistake)', 'Lahn khafi (a hidden mistake)', 'Neither'], answer: 0 },
          { question: 'What does the one who recites with difficulty get?', options: ['Two rewards', 'No reward', 'Half a reward'], answer: 0 },
        ],
      },
      {
        id: 'tajweed-2',
        title: 'Makharij: where the letters come from',
        arabicTitle: 'مَخَارِجُ الحُرُوف',
        summary: 'A makhraj is the place in the mouth or throat where a letter is made. There are five main areas.',
        points: [
          'If a letter comes from the wrong place, it becomes a different letter. For example, ح from the middle of the throat and ه from the deepest part sound different, and so do ع and ء.',
          'To find a letter’s makhraj, put a sukun on it with a hamzah before it, like أَبْ or أَعْ, and notice where the sound stops.',
          'The throat has three parts. Deepest: ء ه. Middle: ع ح. Nearest to the mouth: غ خ.',
          'The tongue makes the most letters, eighteen of them, from its back, middle, sides and tip.',
          'The lips make ف (bottom lip with the top teeth), and ب م و (both lips).',
        ],
        steps: [
          { title: 'Al-Jawf (the empty space)', text: 'The space of the mouth and throat. The three madd letters come from here: ا و ي.' },
          { title: 'Al-Halq (the throat)', text: 'Six letters: ء ه ع ح غ خ.' },
          { title: 'Al-Lisan (the tongue)', text: 'Eighteen letters, such as ق ك ج ش ي ض ل ن ر ط د ت ص س ز ظ ذ ث.' },
          { title: 'Ash-Shafatan (the lips)', text: 'Four letters: ف و ب م.' },
          { title: 'Al-Khayshum (the nose)', text: 'The nasal sound called ghunnah, heard in ن and م.' },
        ],
        quotes: [
          {
            english: 'There are seventeen points of articulation for the letters, according to the view chosen by those who have studied them.',
            source: 'Ibn al-Jazari, al-Muqaddimah al-Jazariyyah (meaning)',
          },
        ],
        remember: 'Five areas: the empty space, the throat, the tongue, the lips and the nose. Right place, right letter.',
        quiz: [
          { question: 'Which two letters come from the deepest part of the throat?', options: ['ء and ه', 'غ and خ', 'ب and م'], answer: 0 },
          { question: 'Which part makes the most letters?', options: ['The tongue', 'The lips', 'The nose'], answer: 0 },
          { question: 'Where does ghunnah (the nasal sound) come from?', options: ['Al-Khayshum, the nose', 'The lips', 'The deepest throat'], answer: 0 },
        ],
      },
      {
        id: 'tajweed-3',
        title: 'Sifat: the qualities of letters',
        arabicTitle: 'صِفَاتُ الحُرُوف',
        summary: 'Two letters can come from the same place and still sound different. Their qualities (sifat) tell them apart.',
        points: [
          'Each letter has qualities, like whether breath flows with it, whether the sound is strong, and whether the mouth is full or light.',
          'Many qualities come in pairs of opposites. Every letter has one from each pair.',
          'The full-mouth (heavy) letters are خ ص ض غ ط ق ظ, gathered in the phrase خُصَّ ضَغْطٍ قِظْ.',
          'Qalqalah is a small echo or bounce when one of ق ط ب ج د has a sukun, gathered in the phrase قُطْبُ جَدٍّ. For example: يَخْلُقْ, أَحَدْ.',
          'For example, س and ص come from almost the same place, but ص is heavy and س is light.',
        ],
        steps: [
          { title: 'Hams and Jahr', text: 'Hams: breath flows with the letter (فَحَثَّهُ شَخْصٌ سَكَتْ). Jahr: the breath is held back (all other letters).' },
          { title: 'Shiddah and Rakhawah', text: 'Shiddah: the sound stops strongly (أَجِدْ قَطٍ بَكَتْ). Rakhawah: the sound flows.' },
          { title: 'Isti‘la’ and Istifal', text: 'Isti‘la’: the back of the tongue rises and the letter is heavy (خُصَّ ضَغْطٍ قِظْ). Istifal: the tongue stays low and the letter is light.' },
          { title: 'Itbaq and Infitah', text: 'Itbaq: the tongue closes up against the roof of the mouth (ص ض ط ظ). Infitah: it stays open.' },
          { title: 'Qalqalah', text: 'A small bounce on ق ط ب ج د when they have a sukun.' },
        ],
        quotes: [
          {
            english: 'Tajweed is giving the letters their rights: each one its own quality, and returning each one to its origin.',
            source: 'Ibn al-Jazari, al-Muqaddimah al-Jazariyyah (meaning)',
          },
        ],
        remember: 'Same place, different quality, different letter. Heavy letters: خُصَّ ضَغْطٍ قِظْ. Bounce letters: قُطْبُ جَدٍّ.',
        quiz: [
          { question: 'Which letters have qalqalah?', options: ['ق ط ب ج د', 'ا و ي', 'ل ر ن'], answer: 0 },
          { question: 'Which of these is a heavy (full-mouth) letter?', options: ['ص', 'س', 'ت'], answer: 0 },
          { question: 'What tells ص and س apart?', options: ['Their qualities (sifat)', 'Their colour', 'Nothing, they are the same'], answer: 0 },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: 'tajweed-noon',
    title: 'Noon Sakinah & Tanween',
    arabicTitle: 'أَحْكَامُ النُّونِ السَّاكِنَةِ وَالتَّنْوِين',
    subtitle: 'Izhar, Idgham, Iqlab and Ikhfa’',
    intro:
      'Whenever a noon has a sukun or a word ends with tanween, look at the next letter. That letter decides which of four rules you use. Learn the letters of each rule and you can recite these correctly anywhere in the Qur’an.',
    keyQuote: {
      english: 'Noon sakinah and tanween have four rules: izhar, idgham, iqlab and ikhfa’.',
      source: 'Tuhfat al-Atfal by al-Jamzuri (meaning)',
    },
    lessons: [
      {
        id: 'noon-1',
        title: 'Know noon sakinah and tanween',
        arabicTitle: 'النُّونُ السَّاكِنَةُ وَالتَّنْوِين',
        summary: 'Before the rules, learn to spot the two things the rules apply to.',
        points: [
          'Noon sakinah is a noon with a sukun: نْ. It can be in the middle or at the end of a word, like أَنْعَمْتَ or مِنْ.',
          'Tanween is a double vowel at the end of a noun: ـً ـٍ ـٌ. It is pronounced as a noon sakinah, but not written as one.',
          'So the same four rules apply to both.',
          'To choose the rule, look only at the letter that comes right after the noon sakinah or tanween.',
        ],
        steps: [
          { title: 'Izhar (clear)', text: 'Before the six throat letters: ء ه ع ح غ خ.' },
          { title: 'Idgham (merging)', text: 'Before the six letters of يَرْمَلُونَ: ي ر م ل و ن.' },
          { title: 'Iqlab (changing)', text: 'Before one letter only: ب.' },
          { title: 'Ikhfa’ (hiding)', text: 'Before the remaining fifteen letters.' },
        ],
        quotes: [
          {
            english: 'Noon sakinah and tanween have four rules: izhar, idgham, iqlab and ikhfa’.',
            source: 'Tuhfat al-Atfal by al-Jamzuri (meaning)',
          },
        ],
        remember: 'Spot نْ or tanween, then look at the next letter. 6 throat letters, يَرْمَلُونَ, ب, and the other 15.',
        quiz: [
          { question: 'What decides which rule to use?', options: ['The letter right after the noon sakinah or tanween', 'The letter before it', 'The length of the ayah'], answer: 0 },
          { question: 'Which of these has tanween?', options: ['عَلِيمٌ', 'مِنْ', 'قَالَ'], answer: 0 },
          { question: 'How many rules are there for noon sakinah and tanween?', options: ['Four', 'Two', 'Six'], answer: 0 },
        ],
      },
      {
        id: 'noon-2',
        title: 'Izhar and Idgham',
        arabicTitle: 'الإِظْهَارُ وَالإِدْغَام',
        summary: 'Izhar keeps the noon clear. Idgham merges it into the next letter.',
        points: [
          'Izhar halqi: before ء ه ع ح غ خ, say the noon clearly with no extra ghunnah. Examples: مَنْ آمَنَ, مِنْ عِلْمٍ, عَذَابٌ أَلِيمٌ.',
          'Idgham with ghunnah: before ي ن م و (يَنْمُو), merge the noon into the next letter with a ghunnah of two counts. Examples: مَن يَقُولُ, مِن نِّعْمَةٍ, خَيْرٌ وَأَبْقَىٰ.',
          'Idgham without ghunnah: before ل and ر, merge fully with no ghunnah. Examples: مِن رَّبِّهِمْ, هُدًى لِّلْمُتَّقِينَ.',
          'Idgham only happens between two words. Inside one word, like الدُّنْيَا or صِنْوَانٌ, the noon stays clear.',
        ],
        quotes: [
          {
            english: 'Izhar is before the six letters of the throat: hamzah, ha’, ‘ayn, ha’, ghayn and kha’.',
            source: 'Tuhfat al-Atfal by al-Jamzuri (meaning)',
          },
        ],
        remember: 'Throat letters: clear. يَنْمُو: merge with ghunnah. ل ر: merge without ghunnah. Only across two words.',
        quiz: [
          { question: 'What happens to the noon before a throat letter?', options: ['It is said clearly (izhar)', 'It is merged', 'It changes to meem'], answer: 0 },
          { question: 'Which letters merge with NO ghunnah?', options: ['ل and ر', 'ي and و', 'ب and م'], answer: 0 },
          { question: 'In مِن رَّبِّهِمْ, which rule applies?', options: ['Idgham without ghunnah', 'Izhar', 'Iqlab'], answer: 0 },
        ],
      },
      {
        id: 'noon-3',
        title: 'Iqlab and Ikhfa’',
        arabicTitle: 'الإِقْلَابُ وَالإِخْفَاء',
        summary: 'Before ب the noon changes to a meem. Before fifteen letters it is hidden with a ghunnah.',
        points: [
          'Iqlab: when ب comes after noon sakinah or tanween, change the noon sound into a hidden meem with a ghunnah of two counts. In many mushafs a small meem (ـۢ) is written above it.',
          'Examples of iqlab: مِنۢ بَعْدِ, سَمِيعٌۢ بَصِيرٌ, أَنۢبِئْهُم.',
          'Ikhfa’: before the other fifteen letters, the noon is neither fully clear nor fully merged. The tongue does not press on the noon’s place, and a ghunnah of two counts is held.',
          'The fifteen letters of ikhfa’ are the first letters of the words in this line: صِفْ ذَا ثَنَا كَمْ جَادَ شَخْصٌ قَدْ سَمَا دُمْ طَيِّبًا زِدْ فِي تُقًى ضَعْ ظَالِمَا.',
          'Examples of ikhfa’: أَنتُمْ, مِن قَبْلِ, يُنفِقُونَ, رِيحًا صَرْصَرًا.',
        ],
        quotes: [
          {
            english: 'The third rule is iqlab, before the ba’: the noon becomes a meem with a ghunnah, hidden.',
            source: 'Tuhfat al-Atfal by al-Jamzuri (meaning)',
          },
        ],
        remember: 'ب → meem with ghunnah. The 15 other letters → hide the noon with ghunnah. Both are two counts.',
        quiz: [
          { question: 'What does the noon change into before ب?', options: ['A meem', 'A lam', 'A ya’'], answer: 0 },
          { question: 'How many letters are there for ikhfa’?', options: ['Fifteen', 'Six', 'One'], answer: 0 },
          { question: 'In أَنتُمْ, which rule applies?', options: ['Ikhfa’', 'Izhar', 'Idgham'], answer: 0 },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: 'tajweed-meem',
    title: 'Meem Sakinah & Ghunnah',
    arabicTitle: 'أَحْكَامُ المِيمِ السَّاكِنَةِ وَالغُنَّة',
    subtitle: 'The three lip rules and the nasal sound',
    intro:
      'Meem sakinah has three rules, and they are easier than the noon rules. Again, look at the next letter. We finish with ghunnah on the doubled noon and meem, which you will hear in almost every page of the Qur’an.',
    keyQuote: {
      english: 'Meem sakinah has three rules: ikhfa’, idgham and izhar, and all three are called shafawi (of the lips).',
      source: 'Tuhfat al-Atfal by al-Jamzuri (meaning)',
    },
    lessons: [
      {
        id: 'meem-1',
        title: 'Ikhfa’ shafawi',
        arabicTitle: 'الإِخْفَاءُ الشَّفَوِي',
        summary: 'When ب comes after a meem sakinah, the meem is hidden with a ghunnah.',
        points: [
          'Meem sakinah is a meem with a sukun: مْ.',
          'If the next letter is ب, the rule is ikhfa’ shafawi: the meem is said softly at the lips with a ghunnah of two counts, then you move to the ب.',
          'It is called shafawi (of the lips) because both م and ب come from the lips.',
          'Examples: تَرْمِيهِم بِحِجَارَةٍ, وَهُم بِالْآخِرَةِ, يَعْتَصِم بِاللَّهِ.',
          'Teachers differ on whether the lips close fully or very lightly here. Follow how your teacher recites it.',
        ],
        quotes: [
          {
            arabic: 'تَرْمِيهِم بِحِجَارَةٍ مِّن سِجِّيلٍ',
            english: 'Striking them with stones of baked clay.',
            source: 'Qur’an 105:4 · an example of ikhfa’ shafawi',
          },
        ],
        remember: 'مْ then ب = hide the meem with ghunnah, two counts.',
        quiz: [
          { question: 'Which letter after meem sakinah causes ikhfa’ shafawi?', options: ['ب', 'م', 'ف'], answer: 0 },
          { question: 'Why is it called shafawi?', options: ['Because م and ب come from the lips', 'Because it is quiet', 'Because it is in the nose'], answer: 0 },
          { question: 'How long is the ghunnah?', options: ['Two counts', 'Six counts', 'No ghunnah'], answer: 0 },
        ],
      },
      {
        id: 'meem-2',
        title: 'Idgham shafawi',
        arabicTitle: 'الإِدْغَامُ الشَّفَوِي',
        summary: 'When another meem comes after a meem sakinah, the two meems join into one doubled meem.',
        points: [
          'If meem sakinah is followed by a meem with a vowel, the first meem merges into the second.',
          'You hear one strong meem with a ghunnah of two counts.',
          'It is also called idgham mithlayn saghir, the merging of two identical letters.',
          'Examples: لَهُم مَّا يَشَاءُونَ, كَم مِّن فِئَةٍ, أَم مَّنْ.',
        ],
        quotes: [
          {
            arabic: 'كَم مِّن فِئَةٍ قَلِيلَةٍ غَلَبَتْ فِئَةً كَثِيرَةً بِإِذْنِ اللَّهِ',
            english: 'How many a small group has overcome a large group by the permission of Allah.',
            source: 'Qur’an 2:249 · an example of idgham shafawi',
          },
        ],
        remember: 'مْ then م = one doubled meem with ghunnah, two counts.',
        quiz: [
          { question: 'What comes after the meem sakinah in idgham shafawi?', options: ['Another meem', 'A ba’', 'A noon'], answer: 0 },
          { question: 'In كَم مِّن, which rule applies?', options: ['Idgham shafawi', 'Izhar shafawi', 'Ikhfa’ shafawi'], answer: 0 },
          { question: 'Is there a ghunnah in idgham shafawi?', options: ['Yes, two counts', 'No', 'Yes, six counts'], answer: 0 },
        ],
      },
      {
        id: 'meem-3',
        title: 'Izhar shafawi and ghunnah',
        arabicTitle: 'الإِظْهَارُ الشَّفَوِيُّ وَالغُنَّة',
        summary: 'Before every other letter the meem is clear. And every doubled noon or meem has a ghunnah.',
        points: [
          'Izhar shafawi: before any letter except ب and م, the meem sakinah is said clearly, with the lips closed and no extra ghunnah.',
          'Be extra careful before و and ف, because they come from near the lips too. Do not hide the meem there. Examples: عَلَيْهِمْ وَلَا الضَّالِّينَ, هُمْ فِيهَا.',
          'Ghunnah is the nasal sound from the nose. It is always held for two counts on a doubled noon (نّ) or doubled meem (مّ).',
          'Examples of ghunnah: إِنَّ, ثُمَّ, النَّاسِ, عَمَّ.',
        ],
        steps: [
          { title: 'مْ + ب', text: 'Ikhfa’ shafawi, with ghunnah.' },
          { title: 'مْ + م', text: 'Idgham shafawi, with ghunnah.' },
          { title: 'مْ + any other letter', text: 'Izhar shafawi, clear, no extra ghunnah.' },
          { title: 'نّ or مّ', text: 'Ghunnah of two counts, every time.' },
        ],
        quotes: [
          {
            arabic: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
            english: 'The path of those You have blessed, not of those who earned anger, nor of those who went astray.',
            source: 'Qur’an 1:7 · عَلَيْهِمْ وَلَا is izhar shafawi',
          },
        ],
        remember: 'Meem is clear before everything except ب and م. Doubled noon and doubled meem always have ghunnah.',
        quiz: [
          { question: 'Before which letters must we be extra careful to keep the meem clear?', options: ['و and ف', 'ب and م', 'ء and ه'], answer: 0 },
          { question: 'Which word has a ghunnah of two counts?', options: ['إِنَّ', 'قَالَ', 'كِتَابٌ'], answer: 0 },
          { question: 'In هُمْ فِيهَا, what is the rule?', options: ['Izhar shafawi', 'Ikhfa’ shafawi', 'Idgham shafawi'], answer: 0 },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: 'tajweed-madd',
    title: 'Madd, Stops & Recitation Practice',
    arabicTitle: 'أَحْكَامُ المَدِّ وَالوَقْف',
    subtitle: 'Lengthening, stopping and starting correctly',
    intro:
      'Madd is stretching a vowel sound. Some madds are two counts, some four or five, and some six. Then we learn how to stop and start without changing the meaning. The counts here follow Hafs from ‘Asim by way of ash-Shatibiyyah. Your teacher may teach another way that is also correct.',
    keyQuote: {
      arabic: 'الَّذِينَ آتَيْنَاهُمُ الْكِتَابَ يَتْلُونَهُ حَقَّ تِلَاوَتِهِ',
      english: 'Those to whom We gave the Book recite it as it should be recited.',
      source: 'Qur’an 2:121',
    },
    lessons: [
      {
        id: 'madd-1',
        title: 'The letters of madd and natural madd',
        arabicTitle: 'حُرُوفُ المَدِّ وَالمَدُّ الطَّبِيعِي',
        summary: 'Three letters can be stretched. The basic stretch is two counts.',
        points: [
          'The three madd letters are ا و ي, each with the right vowel before it.',
          'Alif after a fathah, like قَالَ. Waw sakinah after a dammah, like يَقُولُ. Ya’ sakinah after a kasrah, like قِيلَ.',
          'All three come together in the word نُوحِيهَا.',
          'Natural madd (al-madd at-tabi‘i) is two counts, and it happens when no hamzah or sukun comes after the madd letter.',
          'A count (harakah) is about the time it takes to close or open one finger at a calm, steady speed.',
        ],
        quotes: [
          {
            arabic: 'تِلْكَ مِنْ أَنبَاءِ الْغَيْبِ نُوحِيهَا إِلَيْكَ',
            english: 'That is from the news of the unseen which We reveal to you.',
            source: 'Qur’an 11:49 · نُوحِيهَا has all three madd letters',
          },
        ],
        remember: 'ا after fathah, و after dammah, ي after kasrah. Nothing after it? Two counts.',
        quiz: [
          { question: 'What are the three madd letters?', options: ['ا و ي', 'ق ط ب', 'ل ر ن'], answer: 0 },
          { question: 'How long is natural madd?', options: ['Two counts', 'Six counts', 'Four counts'], answer: 0 },
          { question: 'Which word has all three madd letters?', options: ['نُوحِيهَا', 'قَالَ', 'مِنْ'], answer: 0 },
        ],
      },
      {
        id: 'madd-2',
        title: 'Longer madd: hamzah and sukun',
        arabicTitle: 'المَدُّ الفَرْعِي',
        summary: 'When a hamzah or a sukun comes after a madd letter, the madd becomes longer.',
        points: [
          'Madd muttasil (joined): the madd letter and the hamzah are in the same word. It must be stretched four or five counts. Examples: جَاءَ, السَّمَاءِ, سُوءَ.',
          'Madd munfasil (separated): the madd letter ends one word and the hamzah starts the next. Four or five counts. Examples: يَا أَيُّهَا, إِنَّا أَعْطَيْنَاكَ.',
          'Madd lazim (necessary): a permanent sukun or shaddah after the madd letter. Always six counts. Examples: الضَّالِّينَ, الْحَاقَّةُ, and the letters at the start of some surahs like الٓمٓ.',
          'Madd ‘arid lis-sukun (temporary): when you stop on a word and the last letter gets a sukun just because you stopped. Two, four or six counts. Example: stopping on الْعَالَمِينَ or نَسْتَعِينُ.',
          'Whatever length you choose for the same kind of madd, keep it the same through your recitation.',
        ],
        steps: [
          { title: 'Natural', text: '2 counts. Nothing after the madd letter.' },
          { title: 'Muttasil', text: '4–5 counts. Hamzah in the same word.' },
          { title: 'Munfasil', text: '4–5 counts. Hamzah at the start of the next word.' },
          { title: '‘Arid lis-sukun', text: '2, 4 or 6 counts. Sukun only because you stopped.' },
          { title: 'Lazim', text: '6 counts. A permanent sukun or shaddah.' },
        ],
        quotes: [
          {
            arabic: 'إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ',
            english: 'When the help of Allah and the victory come.',
            source: 'Qur’an 110:1 · جَاءَ is madd muttasil',
          },
        ],
        remember: 'Hamzah or sukun after a madd letter makes it longer. Lazim is always six.',
        quiz: [
          { question: 'In جَاءَ, which madd is it?', options: ['Madd muttasil', 'Madd munfasil', 'Natural madd'], answer: 0 },
          { question: 'How long is madd lazim?', options: ['Six counts', 'Two counts', 'Four counts'], answer: 0 },
          { question: 'When does madd ‘arid lis-sukun happen?', options: ['When we stop on a word', 'At the start of a surah', 'Only in the middle of a word'], answer: 0 },
        ],
      },
      {
        id: 'madd-3',
        title: 'Waqf and ibtida’: stopping and starting',
        arabicTitle: 'الوَقْفُ وَالابْتِدَاء',
        summary: 'Where we stop and where we start again can protect or change the meaning.',
        points: [
          'Waqf is stopping to take a breath with the intention of carrying on. Ibtida’ is starting again.',
          'When you stop, the last letter usually takes a sukun: الرَّحِيمِ becomes الرَّحِيمْ.',
          'A fathah tanween changes to a long alif: عَلِيمًا becomes عَلِيمَا. A ta’ marbutah (ة) becomes a ha’ sakinah: رَحْمَةٌ becomes رَحْمَهْ.',
          'Do not stop in a place that breaks the meaning. If you run out of breath, go back a little and start from a sensible place.',
          'The mushaf has small signs to guide you.',
        ],
        steps: [
          { title: 'مـ', text: 'Lazim: you must stop here, or the meaning can change.' },
          { title: 'لا', text: 'Do not stop here; carry on.' },
          { title: 'ج', text: 'Stopping and carrying on are both fine.' },
          { title: 'صلى', text: 'Carrying on is better.' },
          { title: 'قلى', text: 'Stopping is better.' },
          { title: '∴ ∴', text: 'Stop at one of the two places, not both.' },
        ],
        quotes: [
          {
            english: '‘Ali (may Allah be pleased with him) was asked about tartil and said: it is tajweed of the letters and knowing the places to stop.',
            source: 'Reported by Ibn al-Jazari in an-Nashr fil-Qira’at al-‘Ashr',
          },
        ],
        remember: 'Stop with a sukun, fathah tanween becomes alif, ة becomes ه. Follow the stop signs and keep the meaning.',
        quiz: [
          { question: 'What does the sign لا in the mushaf mean?', options: ['Do not stop here', 'You must stop here', 'Stopping is better'], answer: 0 },
          { question: 'How do we stop on عَلِيمًا?', options: ['عَلِيمَا (with a long alif)', 'عَلِيمٌ', 'عَلِيمْ with tanween'], answer: 0 },
          { question: 'What does ibtida’ mean?', options: ['Starting again after a stop', 'Stopping', 'Stretching a vowel'], answer: 0 },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: 'seerah',
    title: 'Seerah: Life of the Prophet ﷺ',
    arabicTitle: 'السِّيرَةُ النَّبَوِيَّة',
    subtitle: 'From Makkah to Madinah, and the first hijrah to Abyssinia',
    intro:
      'The Seerah is the life story of the Prophet Muhammad ﷺ. Knowing it helps us love him and follow him. Our own land has a special place in it: the first Muslims to make hijrah went to Abyssinia (al-Habashah), where a just king protected them. Dates follow the best-known reports.',
    keyQuote: {
      arabic: 'وَإِنَّكَ لَعَلَىٰ خُلُقٍ عَظِيمٍ',
      english: 'And indeed, you are of a great moral character.',
      source: 'Qur’an 68:4',
    },
    lessons: [
      {
        id: 'seerah-1',
        title: 'Makkah before revelation',
        arabicTitle: 'قَبْلَ البِعْثَة',
        summary: 'The Prophet ﷺ was born an orphan in Makkah and grew up known as al-Amin, the trustworthy one.',
        points: [
          'He ﷺ was born in Makkah in the Year of the Elephant, around 570 CE, from the tribe of Quraysh. That year Allah protected the Ka‘bah from Abrahah’s army, as told in Surah al-Fil.',
          'His father ‘Abdullah died before he was born. As a baby he lived in the desert with his nurse Halimah as-Sa‘diyyah.',
          'His mother Aminah died when he was six. His grandfather ‘Abd al-Muttalib cared for him, and after him his uncle Abu Talib.',
          'He worked as a shepherd and then as a trader. He was so honest that the people of Makkah called him al-Amin.',
          'He married Khadijah (may Allah be pleased with her), a noble and wise businesswoman, when he was twenty-five.',
          'When the tribes argued over who would put the Black Stone back in the Ka‘bah, he placed it on a cloth so every tribe could carry it together.',
        ],
        quotes: [
          {
            arabic: 'أَلَمْ يَجِدْكَ يَتِيمًا فَآوَىٰ',
            english: 'Did He not find you an orphan and give you shelter?',
            source: 'Qur’an 93:6',
          },
          {
            arabic: 'أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِأَصْحَابِ الْفِيلِ',
            english: 'Have you not seen how your Lord dealt with the people of the elephant?',
            source: 'Qur’an 105:1',
          },
        ],
        remember: 'Born an orphan in the Year of the Elephant, raised by Allah’s care, and known to all as al-Amin.',
        quiz: [
          { question: 'What did the people of Makkah call the Prophet ﷺ before Islam?', options: ['Al-Amin, the trustworthy', 'The king', 'The poet'], answer: 0 },
          { question: 'Which year was he ﷺ born in?', options: ['The Year of the Elephant', 'The year of the Hijrah', 'The year of Badr'], answer: 0 },
          { question: 'Who cared for him after his grandfather died?', options: ['His uncle Abu Talib', 'Abu Jahl', 'Halimah'], answer: 0 },
        ],
      },
      {
        id: 'seerah-2',
        title: 'The first revelation and the hijrah to Abyssinia',
        arabicTitle: 'بَدْءُ الوَحْيِ وَالهِجْرَةُ إِلَى الحَبَشَة',
        summary: 'At forty, the Prophet ﷺ received the first revelation. When the Muslims were persecuted, some found safety in our region with the Najashi.',
        points: [
          'He ﷺ used to go to the cave of Hira on Jabal an-Nur to worship. At forty, in Ramadan, Jibril came and said, “Iqra’!” (Read!).',
          'He returned shaking to Khadijah, who covered him and comforted him. She said Allah would never disgrace him, because he kept family ties, helped the weak and was generous to guests.',
          'The first to believe were Khadijah, Abu Bakr, ‘Ali and Zayd ibn Harithah. For about three years the call was quiet, then it became public.',
          'Quraysh persecuted the Muslims. Bilal was tortured but kept saying “Ahad, Ahad” (One, One). Sumayyah was the first Muslim to be killed for her faith.',
          'The Prophet ﷺ sent a group of Muslims to Abyssinia (al-Habashah), because its king, the Najashi, was just and no one was wronged in his land.',
          'Quraysh sent men to bring them back. Ja‘far ibn Abi Talib explained Islam and recited Surah Maryam. The Najashi wept and protected the Muslims.',
        ],
        quotes: [
          {
            arabic: 'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ ۝ خَلَقَ الْإِنسَانَ مِنْ عَلَقٍ',
            english: 'Read in the name of your Lord who created. He created man from a clinging clot.',
            source: 'Qur’an 96:1–2 · the first verses revealed',
          },
          {
            english: 'By Allah, Allah will never disgrace you. You keep the ties of kinship, you carry the burdens of the weak, you help the poor, you honour your guests and you help people in hardship.',
            source: 'Khadijah’s words · Sahih al-Bukhari 3',
          },
        ],
        remember: 'Revelation began with “Iqra’”. The first hijrah was to Abyssinia, where a just king gave the Muslims safety.',
        quiz: [
          { question: 'What was the first word Jibril said to the Prophet ﷺ?', options: ['Iqra’ (Read!)', 'Salli (Pray!)', 'Hajir (Migrate!)'], answer: 0 },
          { question: 'Where did the first Muslims make hijrah to?', options: ['Abyssinia (al-Habashah)', 'Madinah', 'Yemen'], answer: 0 },
          { question: 'Which surah did Ja‘far recite to the Najashi?', options: ['Surah Maryam', 'Surah al-Fatihah', 'Surah Yasin'], answer: 0 },
        ],
      },
      {
        id: 'seerah-3',
        title: 'The Hijrah and the community in Madinah',
        arabicTitle: 'الهِجْرَةُ إِلَى المَدِينَة',
        summary: 'The Prophet ﷺ migrated to Madinah and built a community of faith, brotherhood and justice.',
        points: [
          'In 622 CE the Prophet ﷺ left Makkah with Abu Bakr. They hid for three nights in the cave of Thawr while Quraysh searched for them.',
          'When Abu Bakr was afraid, the Prophet ﷺ told him, “Do not be sad. Allah is with us.”',
          'In Quba’ he built the first masjid. In Madinah he built al-Masjid an-Nabawi, the centre of the community.',
          'He joined the Muhajirun (who came from Makkah) and the Ansar (the people of Madinah) as brothers. The Ansar shared their homes and wealth.',
          'In the time of ‘Umar, the Hijrah was chosen as the start of the Islamic (Hijri) calendar.',
          'Makkah was opened in 8 AH, and the Prophet ﷺ forgave his old enemies. He passed away in Madinah in 11 AH, aged sixty-three.',
        ],
        quotes: [
          {
            arabic: 'إِذْ يَقُولُ لِصَاحِبِهِ لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا',
            english: 'When he said to his companion: Do not be sad, indeed Allah is with us.',
            source: 'Qur’an 9:40',
          },
          {
            arabic: 'وَمَا أَرْسَلْنَاكَ إِلَّا رَحْمَةً لِّلْعَالَمِينَ',
            english: 'And We did not send you except as a mercy to the worlds.',
            source: 'Qur’an 21:107',
          },
        ],
        remember: 'The Hijrah in 622 CE started the Hijri calendar and built a community of brotherhood in Madinah.',
        quiz: [
          { question: 'Who travelled with the Prophet ﷺ on the Hijrah?', options: ['Abu Bakr', '‘Umar', 'Bilal'], answer: 0 },
          { question: 'Where was the first masjid built?', options: ['Quba’', 'Makkah', 'Ta’if'], answer: 0 },
          { question: 'Who were the Ansar?', options: ['The Muslims of Madinah who helped the Muhajirun', 'The people who fought the Muslims', 'The Muslims who went to Abyssinia'], answer: 0 },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: 'akhlaq',
    title: 'Adab, Akhlaq & Daily Du‘a',
    arabicTitle: 'الآدَابُ وَالأَخْلَاق',
    subtitle: 'Good character at home, at school and in the community',
    intro:
      'The Prophet ﷺ said he was sent to perfect good character. Knowledge should show in how we speak, how we treat our parents and teachers, and how we live with our neighbours. We finish with the short du‘as that fill a Muslim’s day.',
    keyQuote: {
      arabic: 'إِنَّ اللَّهَ يَأْمُرُ بِالْعَدْلِ وَالْإِحْسَانِ وَإِيتَاءِ ذِي الْقُرْبَىٰ',
      english: 'Indeed, Allah commands justice, excellence, and giving to relatives.',
      source: 'Qur’an 16:90',
    },
    lessons: [
      {
        id: 'akhlaq-1',
        title: 'Respecting parents and teachers',
        arabicTitle: 'بِرُّ الوَالِدَيْن',
        summary: 'After worshipping Allah, the Qur’an puts kindness to parents next.',
        points: [
          'In the Qur’an, Allah joins the command to worship Him alone with the command to be good to parents.',
          'We must not even say “uff” to them in annoyance. We speak to them gently and make du‘a for them.',
          'A man asked who most deserves his good company. The Prophet ﷺ said, “Your mother” three times, then “your father”.',
          'Teachers and elders deserve respect too. The Prophet ﷺ said that whoever does not show mercy to our young and respect to our elders is not one of us.',
        ],
        steps: [
          { title: 'Listen first', text: 'When a parent or teacher speaks, stop what you are doing and listen.' },
          { title: 'Speak gently', text: 'No shouting, no rolling the eyes, no “uff”.' },
          { title: 'Help without being asked', text: 'At home and in class, look for ways to help.' },
          { title: 'Make du‘a for them', text: '“Rabbi irhamhuma kama rabbayani saghira” (My Lord, have mercy on them as they raised me when I was small).' },
        ],
        quotes: [
          {
            arabic: 'وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ وَبِالْوَالِدَيْنِ إِحْسَانًا',
            english: 'Your Lord has decreed that you worship none but Him, and that you be good to your parents.',
            source: 'Qur’an 17:23',
          },
          {
            arabic: 'رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
            english: 'My Lord, have mercy on them as they raised me when I was small.',
            source: 'Qur’an 17:24',
          },
          {
            english: 'He is not one of us who does not show mercy to our young and respect to our elders.',
            source: 'Jami‘ at-Tirmidhi 1919',
          },
        ],
        remember: 'Worship Allah, then be good to your parents. Respect your teachers and elders, and be kind to those younger than you.',
        quiz: [
          { question: 'What comes right after worshipping Allah in Qur’an 17:23?', options: ['Being good to parents', 'Travelling', 'Building a house'], answer: 0 },
          { question: 'Who did the Prophet ﷺ name three times as most deserving of good company?', options: ['Your mother', 'Your friend', 'Your teacher'], answer: 0 },
          { question: 'Which du‘a do we make for our parents?', options: ['Rabbi irhamhuma kama rabbayani saghira', 'Subhana rabbiyal-a‘la', 'Bismillah'], answer: 0 },
        ],
      },
      {
        id: 'akhlaq-2',
        title: 'Truthfulness and keeping promises',
        arabicTitle: 'الصِّدْقُ وَالأَمَانَة',
        summary: 'Truth leads to goodness and goodness leads to Jannah. Lying, breaking promises and betraying trust are signs of a hypocrite.',
        points: [
          'The Prophet ﷺ was known as as-Sadiq al-Amin, the truthful and trustworthy, even by his enemies.',
          'Truthfulness is not only in words. It means being the same in public and in private.',
          'Keeping promises is part of faith. If you cannot keep a promise, explain honestly and apologise.',
          'An amanah is a trust: something left with you, a secret, a job, even your own time and body. We look after it.',
          'Joking is fine, but not by lying. The Prophet ﷺ joked but only said what was true.',
        ],
        quotes: [
          {
            arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ وَكُونُوا مَعَ الصَّادِقِينَ',
            english: 'O you who believe, be mindful of Allah and be with the truthful.',
            source: 'Qur’an 9:119',
          },
          {
            english: 'Truthfulness leads to righteousness, and righteousness leads to Paradise.',
            source: 'Sahih al-Bukhari 6094 · Sahih Muslim 2607',
          },
          {
            english: 'The signs of a hypocrite are three: when he speaks he lies, when he promises he breaks it, and when he is trusted he betrays.',
            source: 'Sahih al-Bukhari 33 · Sahih Muslim 59',
          },
        ],
        remember: 'Tell the truth, keep your promises, look after every trust.',
        quiz: [
          { question: 'Where does truthfulness lead, according to the hadith?', options: ['To righteousness and Paradise', 'To trouble', 'To money'], answer: 0 },
          { question: 'Which is a sign of a hypocrite?', options: ['Breaking promises', 'Smiling', 'Giving charity'], answer: 0 },
          { question: 'What is an amanah?', options: ['A trust we must look after', 'A kind of food', 'A prayer time'], answer: 0 },
        ],
      },
      {
        id: 'akhlaq-3',
        title: 'Mercy, neighbours and daily du‘a',
        arabicTitle: 'الرَّحْمَةُ وَالجَارُ وَأَذْكَارُ اليَوْم',
        summary: 'Show mercy to everyone, honour your neighbour, and remember Allah through the day.',
        points: [
          'Allah is ar-Rahman, the Most Merciful, and He loves those who show mercy to others, to animals and to the earth.',
          'Jibril kept advising the Prophet ﷺ about the neighbour so much that he thought the neighbour would be made an heir.',
          'None of us truly believes until we love for our brother what we love for ourselves.',
          'Small du‘as connect every part of our day to Allah. Learning them is an easy way to earn reward all day.',
        ],
        steps: [
          { title: 'Before eating', text: '“Bismillah.” If you forget: “Bismillahi awwalahu wa akhirahu.”' },
          { title: 'After eating', text: '“Alhamdulillah.”' },
          { title: 'Leaving home', text: '“Bismillah, tawakkaltu ‘ala Allah, wa la hawla wa la quwwata illa billah.”' },
          { title: 'Entering the toilet', text: '“Allahumma inni a‘udhu bika minal-khubuthi wal-khaba’ith.”' },
          { title: 'Before sleeping', text: '“Bismika Allahumma amutu wa ahya.” (In Your name, O Allah, I die and I live.)' },
          { title: 'Waking up', text: '“Alhamdu lillahil-ladhi ahyana ba‘da ma amatana wa ilayhin-nushur.”' },
        ],
        quotes: [
          {
            english: 'Jibril kept advising me to be good to the neighbour until I thought he would make him an heir.',
            source: 'Sahih al-Bukhari 6014 · Sahih Muslim 2624',
          },
          {
            english: 'None of you truly believes until he loves for his brother what he loves for himself.',
            source: 'Sahih al-Bukhari 13 · Sahih Muslim 45',
          },
          {
            english: 'The merciful are shown mercy by the Most Merciful. Be merciful to those on the earth, and the One above the heavens will be merciful to you.',
            source: 'Jami‘ at-Tirmidhi 1924 · Sunan Abi Dawud 4941',
          },
        ],
        remember: 'Be merciful, honour your neighbour, love for others what you love for yourself, and keep Allah in every part of your day.',
        quiz: [
          { question: 'What do we say before eating?', options: ['Bismillah', 'Amin', 'Allahu akbar'], answer: 0 },
          { question: 'Who kept advising the Prophet ﷺ about the neighbour?', options: ['Jibril', 'Abu Bakr', 'Khadijah'], answer: 0 },
          { question: 'What do we say before sleeping?', options: ['Bismika Allahumma amutu wa ahya', 'Rabbighfir li', 'As-salamu ‘alaykum'], answer: 0 },
        ],
      },
    ],
  },
];

// Two more questions per lesson. The right answer is first; the course
// shuffles the options before showing them.
export const ACADEMY_EXTRA_QUIZ: Record<string, QuizQuestion[]> = {
  'aqeedah-1': [
    { question: 'Why did Allah create jinn and mankind, according to Qur’an 51:56?', options: ['To worship Him', 'To build cities', 'To become rich'], answer: 0 },
    { question: 'What does “ar-Rahman” mean?', options: ['The Most Merciful', 'The All-Knowing', 'The King'], answer: 0 },
  ],
  'aqeedah-2': [
    { question: 'Which prophet was given the Injil?', options: ['‘Isa', 'Musa', 'Dawud'], answer: 0 },
    { question: 'Which prophet built the Ka‘bah with his son Isma‘il?', options: ['Ibrahim', 'Nuh', 'Yusuf'], answer: 0 },
  ],
  'aqeedah-3': [
    { question: 'What is as-Sirat?', options: ['The bridge over Jahannam', 'A book of du‘a', 'A masjid in Makkah'], answer: 0 },
    { question: 'Does belief in al-Qadar mean we stop working hard?', options: ['No, we still work and make du‘a', 'Yes, we do nothing', 'Only on weekends'], answer: 0 },
  ],
  'worship-1': [
    { question: 'What did the Prophet ﷺ say purity is?', options: ['Half of faith', 'Not important', 'Only for Ramadan'], answer: 0 },
    { question: 'Which do we wash right before the feet?', options: ['We wipe the head and ears', 'We wash the face', 'We rinse the mouth'], answer: 0 },
  ],
  'worship-2': [
    { question: 'How many rak‘ahs does Maghrib have?', options: ['Three', 'Four', 'Two'], answer: 0 },
    { question: 'What is the first deed we will be asked about on the Day of Judgement?', options: ['Salah', 'Our clothes', 'Our school marks'], answer: 0 },
  ],
  'worship-3': [
    { question: 'What did the Prophet ﷺ say about suhur?', options: ['There is blessing in it', 'It is forbidden', 'It breaks the fast'], answer: 0 },
    { question: 'When is Zakat al-Fitr given?', options: ['Before the ‘Eid prayer', 'At the start of Ramadan', 'After Hajj'], answer: 0 },
  ],
  'tajweed-1': [
    { question: 'Who did the Prophet ﷺ learn the Qur’an from?', options: ['Jibril', 'His uncle', 'A book'], answer: 0 },
    { question: 'Missing a ghunnah is which kind of mistake?', options: ['Lahn khafi (hidden)', 'Lahn jali (clear)', 'Not a mistake'], answer: 0 },
  ],
  'tajweed-2': [
    { question: 'Which letters come from the middle of the throat?', options: ['ع and ح', 'ء and ه', 'غ and خ'], answer: 0 },
    { question: 'How can you find a letter’s makhraj?', options: ['Put a sukun on it with a hamzah before it', 'Say it very fast', 'Write it down'], answer: 0 },
  ],
  'tajweed-3': [
    { question: 'Which letters have itbaq (the tongue closes up)?', options: ['ص ض ط ظ', 'ب ت ث', 'ا و ي'], answer: 0 },
    { question: 'In يَخْلُقْ, which quality do we hear at the end?', options: ['Qalqalah', 'Ghunnah', 'Madd'], answer: 0 },
  ],
  'noon-1': [
    { question: 'Which letter causes iqlab?', options: ['ب', 'ن', 'ه'], answer: 0 },
    { question: 'What word holds the six letters of idgham?', options: ['يَرْمَلُونَ', 'قُطْبُ جَدٍّ', 'خُصَّ ضَغْطٍ قِظْ'], answer: 0 },
  ],
  'noon-2': [
    { question: 'In الدُّنْيَا, why is the noon clear?', options: ['Idgham only happens between two words', 'Because ي is a throat letter', 'Because it is the end of an ayah'], answer: 0 },
    { question: 'In مِنْ عِلْمٍ, which rule applies?', options: ['Izhar', 'Ikhfa’', 'Iqlab'], answer: 0 },
  ],
  'noon-3': [
    { question: 'In مِنۢ بَعْدِ, which rule applies?', options: ['Iqlab', 'Ikhfa’', 'Izhar'], answer: 0 },
    { question: 'How long is the ghunnah in ikhfa’?', options: ['Two counts', 'Six counts', 'None'], answer: 0 },
  ],
  'meem-1': [
    { question: 'In تَرْمِيهِم بِحِجَارَةٍ, which rule applies?', options: ['Ikhfa’ shafawi', 'Izhar shafawi', 'Iqlab'], answer: 0 },
    { question: 'What should you do where teachers differ on closing the lips?', options: ['Follow your teacher', 'Make it up', 'Skip the word'], answer: 0 },
  ],
  'meem-2': [
    { question: 'Another name for idgham shafawi is…', options: ['Idgham mithlayn saghir', 'Madd lazim', 'Qalqalah'], answer: 0 },
    { question: 'In لَهُم مَّا, how many meems do we hear?', options: ['One strong, doubled meem', 'Two separate meems', 'No meem'], answer: 0 },
  ],
  'meem-3': [
    { question: 'In عَلَيْهِمْ وَلَا, the meem is…', options: ['Clear (izhar shafawi)', 'Hidden', 'Merged'], answer: 0 },
    { question: 'Where does ghunnah come from?', options: ['The nose', 'The throat', 'The lips only'], answer: 0 },
  ],
  'madd-1': [
    { question: 'In يَقُولُ, which madd letter is there?', options: ['و after a dammah', 'ي after a kasrah', 'ا after a fathah'], answer: 0 },
    { question: 'Roughly how long is one count?', options: ['Closing or opening one finger calmly', 'One minute', 'One whole breath'], answer: 0 },
  ],
  'madd-2': [
    { question: 'In يَا أَيُّهَا, which madd is it?', options: ['Madd munfasil', 'Madd muttasil', 'Madd lazim'], answer: 0 },
    { question: 'Why is الضَّالِّينَ stretched six counts?', options: ['A shaddah comes after the madd letter (madd lazim)', 'Because it is a long word', 'Because it is the last ayah'], answer: 0 },
  ],
  'madd-3': [
    { question: 'How do we stop on رَحْمَةٌ?', options: ['رَحْمَهْ', 'رَحْمَةٌ', 'رَحْمَتَا'], answer: 0 },
    { question: 'What does the sign قلى mean?', options: ['Stopping is better', 'Do not stop', 'You must stop'], answer: 0 },
  ],
  'seerah-1': [
    { question: 'Who was the Prophet’s nurse in the desert?', options: ['Halimah as-Sa‘diyyah', 'Aminah', 'Fatimah'], answer: 0 },
    { question: 'How did he solve the argument about the Black Stone?', options: ['He put it on a cloth for every tribe to carry', 'He carried it alone', 'He chose one tribe'], answer: 0 },
  ],
  'seerah-2': [
    { question: 'What was the name of the just king of Abyssinia?', options: ['The Najashi', 'Abrahah', 'Heraclius'], answer: 0 },
    { question: 'What did Bilal keep saying while he was tortured?', options: ['Ahad, Ahad (One, One)', 'Help me', 'I give up'], answer: 0 },
  ],
  'seerah-3': [
    { question: 'Where did the Prophet ﷺ and Abu Bakr hide during the Hijrah?', options: ['The cave of Thawr', 'The cave of Hira', 'Ta’if'], answer: 0 },
    { question: 'The Hijri calendar starts from which event?', options: ['The Hijrah to Madinah', 'The birth of the Prophet ﷺ', 'The Battle of Badr'], answer: 0 },
  ],
  'akhlaq-1': [
    { question: 'What word must we not even say to our parents in annoyance?', options: ['“Uff”', '“Thank you”', '“Salam”'], answer: 0 },
    { question: 'How should we treat those younger than us?', options: ['With mercy', 'With no attention', 'With shouting'], answer: 0 },
  ],
  'akhlaq-2': [
    { question: 'Is it fine to lie when joking?', options: ['No, the Prophet ﷺ joked but only said the truth', 'Yes, always', 'Only with friends'], answer: 0 },
    { question: 'What should you do if you cannot keep a promise?', options: ['Explain honestly and apologise', 'Say nothing', 'Pretend you never promised'], answer: 0 },
  ],
  'akhlaq-3': [
    { question: 'If you forget Bismillah before eating, what do you say?', options: ['Bismillahi awwalahu wa akhirahu', 'Alhamdulillah', 'Amin'], answer: 0 },
    { question: 'What does it mean to truly believe, in the hadith?', options: ['To love for your brother what you love for yourself', 'To have lots of friends', 'To win every argument'], answer: 0 },
  ],
};

export const ACADEMY_GAMES: Game[] = [
  {
    id: 'order-akhirah',
    kind: 'order',
    module: 'aqeedah',
    title: 'The Journey of the Akhirah',
    intro: 'Put the stages after death in the right order.',
    items: ['Death and the grave', 'The Resurrection', 'The Gathering', 'The Scales', 'The Bridge (as-Sirat)', 'Jannah or Jahannam'],
  },
  {
    id: 'order-wudu',
    kind: 'order',
    module: 'worship',
    title: 'Wudu Steps',
    intro: 'Put the steps of wudu in the right order.',
    items: ['Intention and Bismillah', 'Wash the hands', 'Rinse mouth and nose', 'Wash the face', 'Wash the arms to the elbows', 'Wipe the head and ears', 'Wash the feet to the ankles'],
  },
  {
    id: 'match-makharij',
    kind: 'match',
    module: 'tajweed-foundations',
    title: 'Where Does It Come From?',
    intro: 'Match each set of letters with where it comes from.',
    pairs: [
      { left: 'ء ه', right: 'Deepest part of the throat' },
      { left: 'ع ح', right: 'Middle of the throat' },
      { left: 'غ خ', right: 'Nearest part of the throat' },
      { left: 'ف و ب م', right: 'The lips' },
      { left: 'Ghunnah', right: 'The nose' },
    ],
  },
  {
    id: 'match-noon',
    kind: 'match',
    module: 'tajweed-noon',
    title: 'Noon Rules Match',
    intro: 'Match each rule with the letters that cause it.',
    pairs: [
      { left: 'Izhar', right: 'ء ه ع ح غ خ' },
      { left: 'Idgham', right: 'ي ر م ل و ن' },
      { left: 'Iqlab', right: 'ب' },
      { left: 'Ikhfa’', right: 'The other 15 letters' },
    ],
  },
  {
    id: 'sort-meem',
    kind: 'sort',
    module: 'tajweed-meem',
    title: 'Hidden or Clear?',
    intro: 'Is the meem sakinah hidden/merged with ghunnah, or said clearly?',
    buckets: ['Ghunnah (ikhfa’ or idgham)', 'Clear (izhar)'],
    items: [
      { text: 'تَرْمِيهِم بِحِجَارَةٍ', bucket: 0 },
      { text: 'عَلَيْهِمْ وَلَا', bucket: 1 },
      { text: 'كَم مِّن فِئَةٍ', bucket: 0 },
      { text: 'هُمْ فِيهَا', bucket: 1 },
      { text: 'لَهُم مَّا', bucket: 0 },
      { text: 'أَلَمْ تَرَ', bucket: 1 },
      { text: 'وَهُم بِالْآخِرَةِ', bucket: 0 },
      { text: 'عَلَيْهِمْ غَيْرِ', bucket: 1 },
    ],
  },
  {
    id: 'match-madd',
    kind: 'match',
    module: 'tajweed-madd',
    title: 'How Long?',
    intro: 'Match each madd with its length.',
    pairs: [
      { left: 'Natural madd', right: '2 counts' },
      { left: 'Madd muttasil', right: '4–5 counts, hamzah in the same word' },
      { left: 'Madd munfasil', right: '4–5 counts, hamzah in the next word' },
      { left: 'Madd lazim', right: '6 counts' },
      { left: 'Madd ‘arid lis-sukun', right: '2, 4 or 6 when stopping' },
    ],
  },
  {
    id: 'order-seerah',
    kind: 'order',
    module: 'seerah',
    title: 'Seerah Timeline',
    intro: 'Put these events from the life of the Prophet ﷺ in order.',
    items: ['The Year of the Elephant', 'Marriage to Khadijah', 'The first revelation in Hira', 'Hijrah to Abyssinia', 'Hijrah to Madinah', 'The opening of Makkah'],
  },
  {
    id: 'sort-akhlaq',
    kind: 'sort',
    module: 'akhlaq',
    title: 'Good Character?',
    intro: 'Is it good character or something to avoid?',
    buckets: ['Good character', 'Avoid it'],
    items: [
      { text: 'Telling the truth when it is hard', bucket: 0 },
      { text: 'Saying “uff” to your mother', bucket: 1 },
      { text: 'Helping your neighbour carry shopping', bucket: 0 },
      { text: 'Breaking a promise without saying sorry', bucket: 1 },
      { text: 'Listening when your teacher speaks', bucket: 0 },
      { text: 'Lying to make people laugh', bucket: 1 },
      { text: 'Saying Bismillah before eating', bucket: 0 },
      { text: 'Telling a friend’s secret', bucket: 1 },
    ],
  },
];
