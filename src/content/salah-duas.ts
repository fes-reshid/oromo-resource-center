// The du‘as of the salah: everything the Prophet ﷺ taught us to say in it, more than what must be said, in the order of
// the salah. They belong to the class about the sunan. Nobody has to know them all.
//
// The Arabic and the recordings are from Hisnul Muslim. The three texts of the Qur’an at “After the salam” are read by
// Sheikh Mahmoud Khalil al-Husary. The workshop’s teachers should check the Arabic, the meanings and the references.

import type { Passage } from './course-passages';
import type { MatnLine } from './course-topics';

export type PlaceId =
  | 'opening' | 'reciting' | 'ruku' | 'rising' | 'sujud' | 'between' | 'tahiyyat' | 'salawat' | 'last' | 'salam' | 'after'
  | 'ayah' | 'witr' | 'whisper';

/** A moment of the salah. */
export interface Place {
  id: PlaceId;
  title: string;
  posture: 'stand' | 'bow' | 'rise' | 'sujud' | 'sit' | 'salam';
  how: string; // what we do with the du‘as of this place
  known?: [passage: string, from?: number, to?: number][]; // what the course teaches here already: lines of its texts
}

export interface Dua {
  id: string; // the key of a student’s progress, so it never changes
  place: PlaceId;
  also?: PlaceId[]; // other places where it is said
  title: string;
  tag?: string;
  story: string;
  note?: string;
  lines: MatnLine[]; // one for each breath of the reader
}

/** What we say in every salah comes first, then what is only said sometimes. */
export const PLACES: Place[] = [
  { id: 'opening', title: 'After the opening takbir', posture: 'stand', how: 'The Prophet ﷺ opened his salah with different du‘as. Say one of them each time, and change it when you like.', known: [['opening-dua']] },
  { id: 'reciting', title: 'Reciting the Qur’an', posture: 'stand', how: 'Here we seek refuge with Allah and recite His words.', known: [['seek-refuge', 0, 1], ['fatihah'], ['ikhlas']] },
  { id: 'ruku', title: 'In ruku‘', posture: 'bow', how: 'First say “Subhana Rabbiyal-‘Adhim”. Then you can add any of these.', known: [['ruku', 0, 1]] },
  { id: 'rising', title: 'Standing up from ruku‘', posture: 'rise', how: 'After “Rabbana wa lakal-hamd” you can go on with this.', known: [['ruku', 1, 3]] },
  { id: 'sujud', title: 'In sujud', posture: 'sujud', how: 'First say “Subhana Rabbiyal-A‘la”. Then add any of these, and ask Allah for what you need.', known: [['sujud', 0, 1]] },
  { id: 'between', title: 'Between the two sujuds', posture: 'sit', how: '“Rabbighfir li” is enough here. This one asks for even more.', known: [['sujud', 1, 2]] },
  { id: 'tahiyyat', title: 'At-Tahiyyat', posture: 'sit', how: 'We greet Allah, His Prophet ﷺ and all His good servants.', known: [['tahiyyat']] },
  { id: 'salawat', title: 'Salawat on the Prophet ﷺ', posture: 'sit', how: 'There is more than one way to send salawat. Say the one you know, or this one.', known: [['salawat']] },
  { id: 'last', title: 'Before the salam', posture: 'sit', how: 'After the four protections, ask Allah for anything good. These du‘as were said here, or taught for the salah.', known: [['four-protections']] },
  { id: 'salam', title: 'The salam', posture: 'salam', how: 'Turn to the right and then to the left.', known: [['the-salam']] },
  { id: 'after', title: 'After the salam', posture: 'sit', how: 'Stay sitting for a moment and remember Allah.' },
  { id: 'ayah', title: 'Sujud for an ayah', posture: 'sujud', how: 'At some ayahs of the Qur’an we make one sujud as soon as we recite them. You can say these in it.', known: [['sujud', 0, 1]] },
  { id: 'witr', title: 'In witr', posture: 'stand', how: 'Witr is the last prayer of the night. We ask Allah in its last rak‘ah, and this du‘a is called the qunut. Your teacher will show you when to say it.' },
  { id: 'whisper', title: 'When a thought disturbs me', posture: 'stand', how: 'Everyone’s mind wanders sometimes. The Prophet ﷺ taught us what to do.' },
];

/** The second of the recording where this part starts, its words, how they sound, what they mean, and how many times they are said. */
type Part = [at: number, ar: string, tr: string, en: string, times?: number];

const dua = ({ parts, source, sound, ...d }: Omit<Dua, 'lines'> & { source: string; sound?: string; parts: Part[] }): Dua => ({
  ...d,
  lines: parts.map(([at, ar, tr, en, times], i) => ({ ar, tr, en, times, source, audio: `${sound ?? d.id}#${at}-${parts[i + 1]?.[0] ?? ''}` })),
});

// Words that come in more than one du‘a.
const ALONE = ['لاَ إِلَٰهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ', 'Lā ilāha illallāhu waḥdahu lā sharīka lah', 'There is no god but Allah alone, with no partner.'] as const;
const KINGDOM = ['لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ', 'Lahul-mulku wa lahul-ḥamd', 'The whole kingdom is His, and all praise is His,'] as const;
const ABLE = ['وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', 'Wa huwa ‘alā kulli shay’in qadīr', 'and He is able to do all things.'] as const;
const NO_ONE_HOLDS = ['اللَّهُمَّ لاَ مَانِعَ لِمَا أَعْطَيْتَ', 'Allāhumma lā māni‘a limā a‘ṭayt', 'O Allah, nobody can hold back what You give,'] as const;
const NO_ONE_GIVES = ['وَلاَ مُعْطِيَ لِمَا مَنَعْتَ', 'Wa lā mu‘ṭiya limā mana‘t', 'and nobody can give what You hold back.'] as const;
const NO_RICHES = ['وَلاَ يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ', 'Wa lā yanfa‘u dhal-jaddi minkal-jadd', 'Riches and power cannot save anyone from You.'] as const;
const NOT_BORN = ['الَّذِي لَمْ يَلِدْ وَلَمْ يُولَدْ', 'Alladhī lam yalid wa lam yūlad', 'who has no children and was not born,'] as const;
const NO_EQUAL = ['وَلَمْ يَكُنْ لَهُ كُفُواً أَحَدٌ', 'Wa lam yakul-lahu kufuwan aḥad'] as const;

export const DUAS: Dua[] = [
  // After the opening takbir
  dua({
    id: 'dua-16-1', place: 'opening', title: 'Wash my sins away',
    story: 'Abu Hurayrah noticed that the Prophet ﷺ was quiet for a moment after the opening takbir. He asked him what he said then, and this was the answer.',
    source: 'Hisnul Muslim; Sahih al-Bukhari 744; Sahih Muslim 598',
    parts: [
      [0, 'اللَّهُمَّ بَاعِدْ بَيْنِي وَبَيْنَ خَطَايَايَ', 'Allāhumma bā‘id baynī wa bayna khaṭāyāy', 'O Allah, put my sins far away from me,'],
      [3.41, 'كَمَا بَاعَدْتَ بَيْنَ الْمَشْرِقِ وَالْمَغْرِبِ', 'Kamā bā‘adta baynal-mashriqi wal-maghrib', 'as You have put the east far from the west.'],
      [6.93, 'اللَّهُمَّ نَقِّنِي مِنْ خَطَايَايَ', 'Allāhumma naqqinī min khaṭāyāy', 'O Allah, clean me from my sins,'],
      [9.59, 'كَمَا يُنَقَّى الثَّوْبُ الْأَبْيَضُ مِنَ الدَّنَسِ', 'Kamā yunaqqath-thawbul-abyaḍu minad-danas', 'as a white cloth is cleaned from dirt.'],
      [13.1, 'اللَّهُمَّ اغْسِلْنِي مِنْ خَطَايَايَ بِالثَّلْجِ وَالْمَاءِ وَالْبَرَدِ', 'Allāhummaghsilnī min khaṭāyāya bith-thalji wal-mā’i wal-barad', 'O Allah, wash my sins away with snow, water and hail.'],
    ],
  }),
  dua({
    id: 'dua-16-5', place: 'opening', title: 'The doors of heaven',
    story: 'A man said the first three lines in his salah. The Prophet ﷺ was amazed: the doors of heaven had been opened for them.',
    source: 'Hisnul Muslim; Sahih Muslim 601; Sunan Abi Dawud 764; Sunan Ibn Majah 807',
    note: 'Say each of the first three lines three times. The reader says the third one only once.',
    parts: [
      [0, 'اللَّهُ أَكْبَرُ كَبِيراً', 'Allāhu akbaru kabīrā', 'Allah is the Greatest, truly great.', 3],
      [7.31, 'وَالْحَمْدُ لِلَّهِ كَثِيراً', 'Wal-ḥamdu lillāhi kathīrā', 'All praise is for Allah, so much praise.', 3],
      [15.53, 'وَسُبْحَانَ اللَّهِ بُكْرَةً وَأَصِيلاً', 'Wa subḥānallāhi bukratan wa aṣīlā', 'Glory be to Allah, morning and evening.', 3],
      [19.22, 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ مِنْ نَفْخِهِ وَنَفْثِهِ وَهَمْزِهِ', 'A‘ūdhu billāhi minash-shayṭāni min nafkhihi wa nafthihi wa hamzih', 'I seek refuge with Allah from Shaytan: from his pride, his poetry and his madness.'],
    ],
  }),
  dua({
    id: 'dua-16-3', place: 'opening', title: 'I turn my face to Allah', tag: 'Long',
    story: '‘Ali said that the Prophet ﷺ used to say this when he stood up for salah.',
    source: 'Hisnul Muslim; Sahih Muslim 771',
    note: 'The reader leaves out a few small words in parts 6 and 7. Say them as they are written here.',
    parts: [
      [0, 'وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَوَاتِ وَالْأَرْضَ حَنِيفاً', 'Wajjahtu wajhiya lilladhī faṭaras-samāwāti wal-arḍa ḥanīfā', 'I turn my face to the One who made the heavens and the earth, and to Him alone,'],
      [6.16, 'وَمَا أَنَا مِنَ الْمُشْرِكِينَ', 'Wa mā ana minal-mushrikīn', 'and I am not one of those who worship others with Him.'],
      [9.56, 'إِنَّ صَلاَتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلَّهِ رَبِّ الْعَالَمِينَ', 'Inna ṣalātī wa nusukī wa maḥyāya wa mamātī lillāhi Rabbil-‘ālamīn', 'My salah, my worship, my life and my death are for Allah, the Lord of all the worlds.'],
      [17.01, 'لاَ شَرِيكَ لَهُ وَبِذَلِكَ أُمِرْتُ وَأَنَا مِنَ الْمُسْلِمِينَ', 'Lā sharīka lahu wa bidhālika umirtu wa ana minal-muslimīn', 'He has no partner. This is what I was told to do, and I am one of the Muslims.'],
      [24.3, 'اللَّهُمَّ أَنْتَ الْمَلِكُ لاَ إِلَٰهَ إِلاَّ أَنْتَ', 'Allāhumma antal-Maliku lā ilāha illā ant', 'O Allah, You are the King. There is no god but You.'],
      [28.88, 'أَنْتَ رَبِّي وَأَنَا عَبْدُكَ ظَلَمْتُ نَفْسِي وَاعْتَرَفْتُ بِذَنْبِي', 'Anta Rabbī wa ana ‘abduk, ẓalamtu nafsī wa‘taraftu bidhambī', 'You are my Lord and I am Your servant. I have wronged myself and I admit my sin,'],
      [34.98, 'فَاغْفِرْ لِي ذُنُوبِي جَمِيعاً إِنَّهُ لاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ', 'Faghfir lī dhunūbī jamī‘ā, innahu lā yaghfirudh-dhunūba illā ant', 'so forgive me all my sins. Nobody forgives sins but You.'],
      [40.86, 'وَاهْدِنِي لِأَحْسَنِ الْأَخْلاَقِ لاَ يَهْدِي لِأَحْسَنِهَا إِلاَّ أَنْتَ', 'Wahdinī li-aḥsanil-akhlāq, lā yahdī li-aḥsanihā illā ant', 'Guide me to the best manners. Nobody guides to them but You.'],
      [47.26, 'وَاصْرِفْ عَنِّي سَيِّئَهَا لاَ يَصْرِفُ عَنِّي سَيِّئَهَا إِلاَّ أَنْتَ', 'Waṣrif ‘annī sayyi’ahā, lā yaṣrifu ‘annī sayyi’ahā illā ant', 'Keep bad manners away from me. Nobody keeps them away but You.'],
      [53.58, 'لَبَّيْكَ وَسَعْدَيْكَ وَالْخَيْرُ كُلُّهُ بِيَدَيْكَ وَالشَّرُّ لَيْسَ إِلَيْكَ', 'Labbayka wa sa‘dayk, wal-khayru kulluhu biyadayk, wash-sharru laysa ilayk', 'Here I am, happy to obey You. All good is in Your hands, and evil does not belong to You.'],
      [62.02, 'أَنَا بِكَ وَإِلَيْكَ تَبَارَكْتَ وَتَعَالَيْتَ أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ', 'Ana bika wa ilayk, tabārakta wa ta‘ālayt, astaghfiruka wa atūbu ilayk', 'I am here because of You, and I return to You. You are blessed and high above all. I ask You to forgive me, and I turn back to You.'],
    ],
  }),
  dua({
    id: 'dua-16-4', place: 'opening', title: 'Guide me to the truth', tag: 'Night prayer',
    story: '‘A’ishah was asked how the Prophet ﷺ began his prayer at night. She said that he began it with this.',
    source: 'Hisnul Muslim; Sahih Muslim 770',
    parts: [
      [0, 'اللَّهُمَّ رَبَّ جِبْرَائِيلَ وَمِيكَائِيلَ وَإِسْرَافِيلَ', 'Allāhumma Rabba Jibrā’īla wa Mīkā’īla wa Isrāfīl', 'O Allah, Lord of Jibril, Mika’il and Israfil,'],
      [5.08, 'فَاطِرَ السَّمَوَاتِ وَالْأَرْضِ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ', 'Fāṭiras-samāwāti wal-arḍi ‘ālimal-ghaybi wash-shahādah', 'Maker of the heavens and the earth, who knows what is hidden and what is seen,'],
      [10.06, 'أَنْتَ تَحْكُمُ بَيْنَ عِبَادِكَ فِيمَا كَانُوا فِيهِ يَخْتَلِفُونَ', 'Anta taḥkumu bayna ‘ibādika fīmā kānū fīhi yakhtalifūn', 'You will judge between Your servants in what they did not agree about.'],
      [15.62, 'اهْدِنِي لِمَا اخْتُلِفَ فِيهِ مِنَ الْحَقِّ بِإِذْنِكَ', 'Ihdinī limakhtulifa fīhi minal-ḥaqqi bi-idhnik', 'When people disagree about the truth, guide me to it, by Your will.'],
      [19.58, 'إِنَّكَ تَهْدِي مَنْ تَشَاءُ إِلَى صِرَاطٍ مُسْتَقِيمٍ', 'Innaka tahdī man tashā’u ilā ṣirāṭim-mustaqīm', 'You guide whoever You will to a straight path.'],
    ],
  }),
  dua({
    id: 'dua-16-6', place: 'opening', title: 'The Light of the heavens', tag: 'Night prayer',
    story: 'Ibn ‘Abbas said that the Prophet ﷺ used to say this when he got up to pray at night.',
    source: 'Hisnul Muslim; Sahih al-Bukhari 6317; Sahih Muslim 769',
    parts: [
      [0, 'اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ نُورُ السَّمَوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ', 'Allāhumma lakal-ḥamd, anta nūrus-samāwāti wal-arḍi wa man fīhinn', 'O Allah, all praise is Yours. You are the Light of the heavens and the earth and everyone in them.'],
      [7.28, 'وَلَكَ الْحَمْدُ أَنْتَ قَيِّمُ السَّمَوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ', 'Wa lakal-ḥamd, anta qayyimus-samāwāti wal-arḍi wa man fīhinn', 'All praise is Yours. You look after the heavens and the earth and everyone in them.'],
      [13.46, 'وَلَكَ الْحَمْدُ أَنْتَ الْحَقُّ', 'Wa lakal-ḥamd, antal-Ḥaqq', 'All praise is Yours. You are the Truth.'],
      [16.59, 'وَوَعْدُكَ حَقٌّ وَقَوْلُكَ حَقٌّ وَلِقَاؤُكَ حَقٌّ', 'Wa wa‘duka ḥaqq, wa qawluka ḥaqq, wa liqā’uka ḥaqq', 'Your promise is true, Your word is true, and we will truly meet You.'],
      [23.22, 'وَالْجَنَّةُ حَقٌّ وَالنَّارُ حَقٌّ وَالسَّاعَةُ حَقٌّ', 'Wal-jannatu ḥaqq, wan-nāru ḥaqq, was-sā‘atu ḥaqq', 'Paradise is true, the Fire is true, and the Last Hour is true.'],
      [29.16, 'وَالنَّبِيُّونَ حَقٌّ وَمُحَمَّدٌ حَقٌّ', 'Wan-nabiyyūna ḥaqq, wa Muḥammadun ḥaqq', 'The prophets are true, and Muhammad ﷺ is true.'],
      [33.88, 'اللَّهُمَّ لَكَ أَسْلَمْتُ وَعَلَيْكَ تَوَكَّلْتُ وَبِكَ آمَنْتُ', 'Allāhumma laka aslamtu wa ‘alayka tawakkaltu wa bika āmant', 'O Allah, to You I give myself, in You I trust, and in You I believe.'],
      [40.72, 'وَإِلَيْكَ أَنَبْتُ وَبِكَ خَاصَمْتُ وَإِلَيْكَ حَاكَمْتُ', 'Wa ilayka anabtu wa bika khāṣamtu wa ilayka ḥākamt', 'To You I turn back, with Your help I stand up for the truth, and You are my judge.'],
      [46.31, 'فَاغْفِرْ لِي مَا قَدَّمْتُ وَمَا أَخَّرْتُ وَمَا أَسْرَرْتُ وَمَا أَعْلَنْتُ', 'Faghfir lī mā qaddamtu wa mā akhkhartu wa mā asrartu wa mā a‘lant', 'So forgive me what I did before and what I do later, what I hid and what I showed.'],
      [53.8, 'أَنْتَ الْمُقَدِّمُ وَأَنْتَ الْمُؤَخِّرُ لاَ إِلَٰهَ إِلاَّ أَنْتَ', 'Antal-Muqaddimu wa antal-Mu’akhkhiru lā ilāha illā ant', 'You bring forward and You put back. There is no god but You.'],
    ],
  }),

  // In ruku‘
  dua({
    id: 'dua-17-2', place: 'ruku', also: ['sujud'], title: 'Glory, praise and forgive me',
    story: '‘A’ishah said that the Prophet ﷺ said this again and again in his ruku‘ and his sujud.',
    source: 'Hisnul Muslim; Sahih al-Bukhari 794; Sahih Muslim 484',
    parts: [
      [0, 'سُبْحَانَكَ اللَّهُمَّ رَبَّنَا وَبِحَمْدِكَ', 'Subḥānakallāhumma Rabbanā wa biḥamdik', 'Glory be to You, O Allah, our Lord, and all praise is Yours.'],
      [3.67, 'اللَّهُمَّ اغْفِرْ لِي', 'Allāhummaghfir lī', 'O Allah, forgive me.'],
    ],
  }),
  dua({
    id: 'dua-17-3', place: 'ruku', also: ['sujud'], title: 'Lord of the angels',
    story: '‘A’ishah said that the Prophet ﷺ used to say this in his ruku‘ and his sujud. The Ruh is the angel Jibril.',
    source: 'Hisnul Muslim; Sahih Muslim 487',
    parts: [
      [0, 'سُبُّوحٌ قُدُّوسٌ', 'Subbūḥun quddūs', 'Most Perfect, Most Pure,'],
      [2.65, 'رَبُّ الْمَلاَئِكَةِ وَالرُّوحِ', 'Rabbul-malā’ikati war-rūḥ', 'Lord of the angels and the Ruh.'],
    ],
  }),
  dua({
    id: 'dua-17-5', place: 'ruku', also: ['sujud'], title: 'The Owner of all power',
    story: '‘Awf ibn Malik prayed with the Prophet ﷺ one night. He heard him say this in his ruku‘, and then again in his sujud.',
    source: 'Hisnul Muslim; Sunan Abi Dawud 873; Sunan an-Nasa’i 1049',
    parts: [
      [0, 'سُبْحَانَ ذِي الْجَبَرُوتِ وَالْمَلَكُوتِ', 'Subḥāna dhil-jabarūti wal-malakūt', 'Glory be to the Owner of all power and the whole kingdom,'],
      [3.08, 'وَالْكِبْرِيَاءِ وَالْعَظَمَةِ', 'Wal-kibriyā’i wal-‘aẓamah', 'of all majesty and all greatness.'],
    ],
  }),
  dua({
    id: 'dua-17-4', place: 'ruku', title: 'Every part of me bows',
    story: '‘Ali said that the Prophet ﷺ used to say this when he bowed.',
    source: 'Hisnul Muslim; Sahih Muslim 771; the last line: Sahih Ibn Hibban',
    parts: [
      [0, 'اللَّهُمَّ لَكَ رَكَعْتُ وَبِكَ آمَنْتُ وَلَكَ أَسْلَمْتُ', 'Allāhumma laka raka‘tu wa bika āmantu wa laka aslamt', 'O Allah, to You I bow, in You I believe, and to You I give myself.'],
      [5.85, 'خَشَعَ لَكَ سَمْعِي وَبَصَرِي وَمُخِّي وَعَظْمِي وَعَصَبِي', 'Khasha‘a laka sam‘ī wa baṣarī wa mukhkhī wa ‘aẓmī wa ‘aṣabī', 'My hearing, my sight, my brain, my bones and my nerves are humble before You,'],
      [11.1, 'وَمَا اسْتَقَلَّتْ بِهِ قَدَمِي', 'Wa mastaqallat bihi qadamī', 'and everything that my feet carry.'],
    ],
  }),

  // Standing up from ruku‘
  dua({
    id: 'dua-18-3', place: 'rising', title: 'Praise that fills the heavens',
    story: 'Abu Sa‘id al-Khudri said that the Prophet ﷺ used to say this when he raised his head from ruku‘.',
    source: 'Hisnul Muslim; Sahih Muslim 477; Sahih Muslim 478',
    note: 'In the first line the reader says “wa mil’a mā baynahumā”. Both ways are right.',
    parts: [
      [0, 'مِلْءَ السَّمَوَاتِ وَمِلْءَ الْأَرْضِ وَمَا بَيْنَهُمَا', 'Mil’as-samāwāti wa mil’al-arḍi wa mā baynahumā', 'Praise that fills the heavens, the earth and what is between them,'],
      [5.24, 'وَمِلْءَ مَا شِئْتَ مِنْ شَيْءٍ بَعْدُ', 'Wa mil’a mā shi’ta min shay’im ba‘d', 'and fills whatever else You want.'],
      [8.5, 'أَهْلَ الثَّنَاءِ وَالْمَجْدِ', 'Ahlath-thanā’i wal-majd', 'All praise and glory belong to You.'],
      [10.65, 'أَحَقُّ مَا قَالَ الْعَبْدُ وَكُلُّنَا لَكَ عَبْدٌ', 'Aḥaqqu mā qālal-‘abdu wa kullunā laka ‘abd', 'This is the truest thing a servant can say, and all of us are Your servants.'],
      [15.11, ...NO_ONE_HOLDS],
      [18.66, ...NO_ONE_GIVES],
      [21.43, ...NO_RICHES],
    ],
  }),

  // In sujud
  dua({
    id: 'dua-19-6', place: 'sujud', title: 'The small and the big',
    story: 'Abu Hurayrah said that the Prophet ﷺ used to say this in his sujud.',
    source: 'Hisnul Muslim; Sahih Muslim 483',
    parts: [
      [0, 'اللَّهُمَّ اغْفِرْ لِي ذَنْبِي كُلَّهُ', 'Allāhummaghfir lī dhambī kullah', 'O Allah, forgive me all my sins,'],
      [3.31, 'دِقَّهُ وَجِلَّهُ', 'Diqqahu wa jillah', 'the small and the big,'],
      [5.21, 'وَأَوَّلَهُ وَآخِرَهُ', 'Wa awwalahu wa ākhirah', 'the first and the last,'],
      [7.53, 'وَعَلاَنِيَتَهُ وَسِرَّهُ', 'Wa ‘alāniyatahu wa sirrah', 'the ones people see and the ones that are hidden.'],
    ],
  }),
  dua({
    id: 'dua-19-4', place: 'sujud', title: 'The One who shaped me',
    story: '‘Ali said that the Prophet ﷺ used to say this when he made sujud.',
    source: 'Hisnul Muslim; Sahih Muslim 771',
    parts: [
      [0, 'اللَّهُمَّ لَكَ سَجَدْتُ وَبِكَ آمَنْتُ وَلَكَ أَسْلَمْتُ', 'Allāhumma laka sajadtu wa bika āmantu wa laka aslamt', 'O Allah, to You I make sujud, in You I believe, and to You I give myself.'],
      [5.29, 'سَجَدَ وَجْهِيَ لِلَّذِي خَلَقَهُ وَصَوَّرَهُ', 'Sajada wajhiya lilladhī khalaqahu wa ṣawwarah', 'My face makes sujud to the One who made it and gave it its shape,'],
      [9.77, 'وَشَقَّ سَمْعَهُ وَبَصَرَهُ', 'Wa shaqqa sam‘ahu wa baṣarah', 'and gave it hearing and sight.'],
      [12.35, 'تَبَارَكَ اللَّهُ أَحْسَنُ الْخَالِقِينَ', 'Tabārakallāhu aḥsanul-khāliqīn', 'Blessed is Allah, the best of creators.'],
    ],
  }),
  dua({
    id: 'dua-19-7', place: 'sujud', also: ['witr'], title: 'I can never praise You enough',
    story: 'One night ‘A’ishah could not find the Prophet ﷺ next to her. She felt for him in the dark, and he was in sujud, saying this. He said it at the end of witr too.',
    source: 'Hisnul Muslim; Sahih Muslim 486; Sunan Abi Dawud 1427',
    parts: [
      [0, 'اللَّهُمَّ إِنِّي أَعُوذُ بِرِضَاكَ مِنْ سَخَطِكَ', 'Allāhumma innī a‘ūdhu biriḍāka min sakhaṭik', 'O Allah, I seek refuge in Your pleasure from Your anger,'],
      [3.98, 'وَبِمُعَافَاتِكَ مِنْ عُقُوبَتِكَ', 'Wa bimu‘āfātika min ‘uqūbatik', 'and in Your pardon from Your punishment.'],
      [7.09, 'وَأَعُوذُ بِكَ مِنْكَ', 'Wa a‘ūdhu bika mink', 'I seek refuge with You from You.'],
      [8.48, 'لاَ أُحْصِي ثَنَاءً عَلَيْكَ', 'Lā uḥṣī thanā’an ‘alayk', 'I can never praise You enough.'],
      [11.42, 'أَنْتَ كَمَا أَثْنَيْتَ عَلَى نَفْسِكَ', 'Anta kamā athnayta ‘alā nafsik', 'You are just as You have praised Yourself.'],
    ],
  }),

  // Between the two sujuds
  dua({
    id: 'dua-20-2', place: 'between', title: 'Seven things to ask for',
    story: 'Ibn ‘Abbas said that the Prophet ﷺ used to say this between the two sujuds. Count the seven things you ask for.',
    source: 'Hisnul Muslim; Sunan Abi Dawud 850; Jami‘ at-Tirmidhi 284; Sunan Ibn Majah 898',
    parts: [
      [0, 'اللَّهُمَّ اغْفِرْ لِي وَارْحَمْنِي', 'Allāhummaghfir lī warḥamnī', 'O Allah, forgive me, have mercy on me,'],
      [3.02, 'وَاهْدِنِي وَاجْبُرْنِي', 'Wahdinī wajburnī', 'guide me, mend what is broken in me,'],
      [5.25, 'وَعَافِنِي وَارْزُقْنِي وَارْفَعْنِي', 'Wa ‘āfinī warzuqnī warfa‘nī', 'keep me well, provide for me and raise me up.'],
    ],
  }),

  // Salawat on the Prophet ﷺ
  dua({
    id: 'dua-23-2', place: 'salawat', title: 'For his wives and children',
    story: 'The companions asked: “O Messenger of Allah, how do we send prayers on you?” This is what he taught them.',
    source: 'Hisnul Muslim; Sahih al-Bukhari 3369; Sahih Muslim 407',
    parts: [
      [0, 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى أَزْوَاجِهِ وَذُرِّيَّتِهِ', 'Allāhumma ṣalli ‘alā Muḥammad, wa ‘alā azwājihi wa dhurriyyatih', 'O Allah, send prayers on Muhammad, his wives and his children,'],
      [5.68, 'كَمَا صَلَّيْتَ عَلَى آلِ إِبْرَاهِيمَ', 'Kamā ṣallayta ‘alā āli Ibrāhīm', 'as You sent prayers on the family of Ibrahim.'],
      [9.37, 'وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى أَزْوَاجِهِ وَذُرِّيَّتِهِ', 'Wa bārik ‘alā Muḥammad, wa ‘alā azwājihi wa dhurriyyatih', 'And bless Muhammad, his wives and his children,'],
      [14.47, 'كَمَا بَارَكْتَ عَلَى آلِ إِبْرَاهِيمَ', 'Kamā bārakta ‘alā āli Ibrāhīm', 'as You blessed the family of Ibrahim.'],
      [18.07, 'إِنَّكَ حَمِيدٌ مَجِيدٌ', 'Innaka Ḥamīdum-Majīd', 'You are Praiseworthy, Glorious.'],
    ],
  }),

  // Before the salam
  dua({
    id: 'dua-24-5', place: 'last', title: 'Help me to remember You',
    story: 'The Prophet ﷺ took Mu‘adh by the hand and said: “By Allah, I love you.” Then he told him never to leave this du‘a at the end of any salah.',
    source: 'Hisnul Muslim; Sunan Abi Dawud 1522; Sunan an-Nasa’i 1303',
    parts: [
      [0, 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ', 'Allāhumma a‘innī ‘alā dhikrik', 'O Allah, help me to remember You,'],
      [3.85, 'وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ', 'Wa shukrika wa ḥusni ‘ibādatik', 'to thank You, and to worship You well.'],
    ],
  }),
  dua({
    id: 'dua-24-7', place: 'last', title: 'I ask You for Paradise',
    story: 'A man told the Prophet ﷺ that this was what he asked for in his salah. The Prophet ﷺ said that his own du‘as were about the same thing.',
    source: 'Hisnul Muslim; Sunan Abi Dawud 792; Sunan Ibn Majah 910',
    parts: [
      [0, 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْجَنَّةَ', 'Allāhumma innī as’alukal-jannah', 'O Allah, I ask You for Paradise,'],
      [3.56, 'وَأَعُوذُ بِكَ مِنَ النَّارِ', 'Wa a‘ūdhu bika minan-nār', 'and I seek refuge with You from the Fire.'],
    ],
  }),
  dua({
    id: 'dua-24-3', place: 'last', title: 'The du‘a of Abu Bakr',
    story: 'Abu Bakr said to the Prophet ﷺ: “Teach me a du‘a to say in my salah.” This is the one he taught him.',
    source: 'Hisnul Muslim; Sahih al-Bukhari 834; Sahih Muslim 2705',
    parts: [
      [0, 'اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْماً كَثِيراً', 'Allāhumma innī ẓalamtu nafsī ẓulman kathīrā', 'O Allah, I have wronged myself very much,'],
      [4.81, 'وَلاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ', 'Wa lā yaghfirudh-dhunūba illā ant', 'and nobody forgives sins but You.'],
      [8.13, 'فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ وَارْحَمْنِي', 'Faghfir lī maghfiratam-min ‘indika warḥamnī', 'So forgive me with a forgiveness from You, and have mercy on me.'],
      [12.39, 'إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ', 'Innaka antal-Ghafūrur-Raḥīm', 'You are the Most Forgiving, the Most Merciful.'],
    ],
  }),
  dua({
    id: 'dua-24-2', place: 'last', title: 'Safe from sin and debt',
    story: '‘A’ishah said that the Prophet ﷺ used to say this in his salah. Someone asked why he spoke about debt so often. He said that a person in debt tells lies and breaks promises.',
    source: 'Hisnul Muslim; Sahih al-Bukhari 832; Sahih Muslim 589',
    parts: [
      [0, 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ', 'Allāhumma innī a‘ūdhu bika min ‘adhābil-qabr', 'O Allah, I seek refuge with You from the punishment of the grave,'],
      [3.61, 'وَأَعُوذُ بِكَ مِنْ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ', 'Wa a‘ūdhu bika min fitnatil-masīḥid-dajjāl', 'from the trial of the false messiah,'],
      [7.28, 'وَأَعُوذُ بِكَ مِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ', 'Wa a‘ūdhu bika min fitnatil-maḥyā wal-mamāt', 'and from the trials of life and death.'],
      [10.97, 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْمَأْثَمِ وَالْمَغْرَمِ', 'Allāhumma innī a‘ūdhu bika minal-ma’thami wal-maghram', 'O Allah, I seek refuge with You from sin and from debt.'],
    ],
  }),
  dua({
    id: 'dua-24-6', place: 'last', title: 'Five protections',
    story: 'Sa‘d ibn Abi Waqqas taught this to his children the way a teacher teaches writing. He said that the Prophet ﷺ used to say it at the end of the salah.',
    source: 'Hisnul Muslim; Sahih al-Bukhari 2822',
    parts: [
      [0, 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْبُخْلِ', 'Allāhumma innī a‘ūdhu bika minal-bukhl', 'O Allah, I seek refuge with You from not wanting to share,'],
      [4.11, 'وَأَعُوذُ بِكَ مِنَ الْجُبْنِ', 'Wa a‘ūdhu bika minal-jubn', 'from being a coward,'],
      [6.63, 'وَأَعُوذُ بِكَ مِنْ أَنْ أُرَدَّ إِلَى أَرْذَلِ الْعُمُرِ', 'Wa a‘ūdhu bika min an uradda ilā ardhalil-‘umur', 'from an old age so weak that I know nothing any more,'],
      [11.13, 'وَأَعُوذُ بِكَ مِنْ فِتْنَةِ الدُّنْيَا', 'Wa a‘ūdhu bika min fitnatid-dunyā', 'from the trials of this world,'],
      [14.34, 'وَعَذَابِ الْقَبْرِ', 'Wa ‘adhābil-qabr', 'and from the punishment of the grave.'],
    ],
  }),
  dua({
    id: 'dua-24-4', place: 'last', title: 'What only You know',
    story: '‘Ali said that this was one of the last things the Prophet ﷺ said between at-Tahiyyat and the salam.',
    source: 'Hisnul Muslim; Sahih Muslim 771',
    parts: [
      [0, 'اللَّهُمَّ اغْفِرْ لِي مَا قَدَّمْتُ وَمَا أَخَّرْتُ', 'Allāhummaghfir lī mā qaddamtu wa mā akhkhart', 'O Allah, forgive me what I did before and what I do later,'],
      [3.93, 'وَمَا أَسْرَرْتُ وَمَا أَعْلَنْتُ', 'Wa mā asrartu wa mā a‘lant', 'what I hid and what I showed,'],
      [6.41, 'وَمَا أَسْرَفْتُ وَمَا أَنْتَ أَعْلَمُ بِهِ مِنِّي', 'Wa mā asraftu wa mā anta a‘lamu bihi minnī', 'where I went too far, and what You know better than I do.'],
      [10.46, 'أَنْتَ الْمُقَدِّمُ وَأَنْتَ الْمُؤَخِّرُ لاَ إِلَٰهَ إِلاَّ أَنْتَ', 'Antal-Muqaddimu wa antal-Mu’akhkhiru lā ilāha illā ant', 'You bring forward and You put back. There is no god but You.'],
    ],
  }),
  dua({
    id: 'dua-24-9', place: 'last', title: 'The One who forgives',
    story: 'The Prophet ﷺ heard a man say this at the end of his salah. He said three times: “He has been forgiven.”',
    source: 'Hisnul Muslim; Sunan Abi Dawud 985; Sunan an-Nasa’i 1301',
    parts: [
      [0, 'اللَّهُمَّ إِنِّي أَسْأَلُكَ يَا أَللَّهُ', 'Allāhumma innī as’aluka yā Allāh', 'O Allah, I ask You, O Allah,'],
      [3.62, 'بِأَنَّكَ الْوَاحِدُ الْأَحَدُ الصَّمَدُ', 'Bi-annakal-Wāḥidul-Aḥaduṣ-Ṣamad', 'because You are the One, the Only One, the One everyone needs,'],
      [6.8, ...NOT_BORN],
      [9.63, ...NO_EQUAL, 'and no one is equal to Him:'],
      [12.44, 'أَنْ تَغْفِرَ لِي ذُنُوبِي', 'An taghfira lī dhunūbī', 'forgive me my sins.'],
      [14.96, 'إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ', 'Innaka antal-Ghafūrur-Raḥīm', 'You are the Most Forgiving, the Most Merciful.'],
    ],
  }),
  dua({
    id: 'dua-24-10', place: 'last', title: 'By His greatest name',
    story: 'The Prophet ﷺ heard a man say this. He said that the man had asked Allah by His greatest name, and that when Allah is asked by it, He gives.',
    source: 'Hisnul Muslim; Sunan Abi Dawud 1495; Jami‘ at-Tirmidhi 3544; Sunan an-Nasa’i 1300; Sunan Ibn Majah 3858',
    parts: [
      [0, 'اللَّهُمَّ إِنِّي أَسْأَلُكَ بِأَنَّ لَكَ الْحَمْدَ', 'Allāhumma innī as’aluka bi-anna lakal-ḥamd', 'O Allah, I ask You, because all praise is Yours.'],
      [5.05, 'لاَ إِلَٰهَ إِلاَّ أَنْتَ وَحْدَكَ لاَ شَرِيكَ لَكَ', 'Lā ilāha illā anta waḥdaka lā sharīka lak', 'There is no god but You alone, with no partner.'],
      [10.07, 'الْمَنَّانُ يَا بَدِيعَ السَّمَوَاتِ وَالْأَرْضِ', 'Al-Mannān, yā Badī‘as-samāwāti wal-arḍ', 'You are the One who gives and gives. O Maker of the heavens and the earth,'],
      [14.13, 'يَا ذَا الْجَلاَلِ وَالْإِكْرَامِ', 'Yā Dhal-jalāli wal-ikrām', 'O Owner of majesty and honour,'],
      [16.8, 'يَا حَيُّ يَا قَيُّومُ', 'Yā Ḥayyu yā Qayyūm', 'O Ever-Living, O You who look after everything,'],
      [19.18, 'إِنِّي أَسْأَلُكَ الْجَنَّةَ وَأَعُوذُ بِكَ مِنَ النَّارِ', 'Innī as’alukal-jannata wa a‘ūdhu bika minan-nār', 'I ask You for Paradise, and I seek refuge with You from the Fire.'],
    ],
  }),
  dua({
    id: 'dua-24-11', place: 'last', title: 'I bear witness that You are Allah',
    story: 'The Prophet ﷺ heard a man say this too, and said that he had asked Allah by His greatest name. After it, ask Allah for what you need.',
    source: 'Hisnul Muslim; Sunan Abi Dawud 1493; Jami‘ at-Tirmidhi 3475; Sunan Ibn Majah 3857',
    parts: [
      [0, 'اللَّهُمَّ إِنِّي أَسْأَلُكَ بِأَنِّي أَشْهَدُ', 'Allāhumma innī as’aluka bi-annī ash-had', 'O Allah, I ask You, because I bear witness'],
      [3.5, 'أَنَّكَ أَنْتَ اللَّهُ لاَ إِلَٰهَ إِلاَّ أَنْتَ الْأَحَدُ الصَّمَدُ', 'Annaka antallāhu lā ilāha illā antal-Aḥaduṣ-Ṣamad', 'that You are Allah. There is no god but You, the One, the One everyone needs,'],
      [10.98, ...NOT_BORN],
      [13.92, ...NO_EQUAL, 'and no one is equal to Him.'],
    ],
  }),
  dua({
    id: 'dua-24-8', place: 'last', title: 'The du‘a of ‘Ammar', tag: 'Long',
    story: '‘Ammar led a short salah one day, and people asked him about it. He said that he had asked Allah in it with words he heard from the Prophet ﷺ.',
    source: 'Hisnul Muslim; Sunan an-Nasa’i 1305',
    parts: [
      [0, 'اللَّهُمَّ بِعِلْمِكَ الْغَيْبَ وَقُدْرَتِكَ عَلَى الْخَلْقِ', 'Allāhumma bi‘ilmikal-ghayba wa qudratika ‘alal-khalq', 'O Allah, You know what is hidden and You have power over all creation:'],
      [5.31, 'أَحْيِنِي مَا عَلِمْتَ الْحَيَاةَ خَيْراً لِي', 'Aḥyinī mā ‘alimtal-ḥayāta khayral-lī', 'keep me alive as long as You know that life is good for me,'],
      [9.11, 'وَتَوَفَّنِي إِذَا عَلِمْتَ الْوَفَاةَ خَيْراً لِي', 'Wa tawaffanī idhā ‘alimtal-wafāta khayral-lī', 'and let me die when You know that death is good for me.'],
      [13.08, 'اللَّهُمَّ إِنِّي أَسْأَلُكَ خَشْيَتَكَ فِي الْغَيْبِ وَالشَّهَادَةِ', 'Allāhumma innī as’aluka khashyataka fil-ghaybi wash-shahādah', 'O Allah, I ask You for a heart that fears You when I am alone and when people see me.'],
      [18.26, 'وَأَسْأَلُكَ كَلِمَةَ الْحَقِّ فِي الرِّضَا وَالْغَضَبِ', 'Wa as’aluka kalimatal-ḥaqqi fir-riḍā wal-ghaḍab', 'I ask You for true words when I am happy and when I am angry.'],
      [22.67, 'وَأَسْأَلُكَ الْقَصْدَ فِي الْغِنَى وَالْفَقْرِ', 'Wa as’alukal-qaṣda fil-ghinā wal-faqr', 'I ask You to keep me from spending too much or too little, when I am rich and when I am poor.'],
      [26.18, 'وَأَسْأَلُكَ نَعِيماً لاَ يَنْفَدُ', 'Wa as’aluka na‘īmal-lā yanfad', 'I ask You for happiness that never ends,'],
      [29.19, 'وَأَسْأَلُكَ قُرَّةَ عَيْنٍ لاَ تَنْقَطِعُ', 'Wa as’aluka qurrata ‘aynil-lā tanqaṭi‘', 'for joy that never stops,'],
      [32.76, 'وَأَسْأَلُكَ الرِّضَا بَعْدَ الْقَضَاءِ', 'Wa as’alukar-riḍā ba‘dal-qaḍā’', 'for a heart that is pleased with what You decide,'],
      [36.87, 'وَأَسْأَلُكَ بَرْدَ الْعَيْشِ بَعْدَ الْمَوْتِ', 'Wa as’aluka bardal-‘ayshi ba‘dal-mawt', 'and for a sweet life after death.'],
      [40.32, 'وَأَسْأَلُكَ لَذَّةَ النَّظَرِ إِلَى وَجْهِكَ وَالشَّوْقَ إِلَى لِقَائِكَ', 'Wa as’aluka ladhdhatan-naẓari ilā wajhika wash-shawqa ilā liqā’ik', 'I ask You for the joy of seeing Your Face, and to long for meeting You,'],
      [46.37, 'فِي غَيْرِ ضَرَّاءَ مُضِرَّةٍ وَلاَ فِتْنَةٍ مُضِلَّةٍ', 'Fī ghayri ḍarrā’a muḍirratiw-wa lā fitnatim-muḍillah', 'without any harm that hurts me or any trial that leads me astray.'],
      [52.07, 'اللَّهُمَّ زَيِّنَّا بِزِينَةِ الْإِيمَانِ وَاجْعَلْنَا هُدَاةً مُهْتَدِينَ', 'Allāhumma zayyinnā bizīnatil-īmāni waj‘alnā hudātam-muhtadīn', 'O Allah, make us beautiful with iman, and let us guide others and be guided ourselves.'],
    ],
  }),

  // After the salam
  dua({
    id: 'dua-25-1', place: 'after', title: 'You are Peace',
    story: 'Thawban said that the Prophet ﷺ said this as soon as he finished his salah.',
    source: 'Hisnul Muslim; Sahih Muslim 591',
    parts: [
      [0, 'أَسْتَغْفِرُ اللَّهَ', 'Astaghfirullāh', 'I ask Allah to forgive me.', 3],
      [6.64, 'اللَّهُمَّ أَنْتَ السَّلاَمُ وَمِنْكَ السَّلاَمُ', 'Allāhumma antas-Salāmu wa minkas-salām', 'O Allah, You are Peace, and peace comes from You.'],
      [10.71, 'تَبَارَكْتَ يَا ذَا الْجَلاَلِ وَالْإِكْرَامِ', 'Tabārakta yā Dhal-jalāli wal-ikrām', 'You are blessed, O Owner of majesty and honour.'],
    ],
  }),
  dua({
    id: 'dua-25-4', place: 'after', title: 'Thirty-three times',
    story: 'Whoever says this after every salah is forgiven, even if their sins are as many as the foam of the sea.',
    source: 'Hisnul Muslim; Sahih Muslim 597',
    note: 'Count on your fingers: 33, 33 and 33. The last three lines are said once, and that makes 100. In the recording everything is said once.',
    parts: [
      [0, 'سُبْحَانَ اللَّهِ', 'Subḥānallāh', 'Glory be to Allah.', 33],
      [1.56, 'وَالْحَمْدُ لِلَّهِ', 'Wal-ḥamdu lillāh', 'And all praise is for Allah.', 33],
      [3.75, 'وَاللَّهُ أَكْبَرُ', 'Wallāhu akbar', 'And Allah is the Greatest.', 33],
      [5.62, ...ALONE],
      [10.98, ...KINGDOM],
      [13.09, ...ABLE],
    ],
  }),
  dua({
    id: 'dua-25-2', place: 'after', title: 'Nobody can hold back Your gift',
    story: 'Mu‘awiyah asked al-Mughirah to write down something he had heard from the Prophet ﷺ. He wrote that the Prophet ﷺ said this after every salah.',
    source: 'Hisnul Muslim; Sahih al-Bukhari 844; Sahih Muslim 593',
    parts: [
      [0, ...ALONE],
      [5.07, ...KINGDOM],
      [7.08, ...ABLE],
      [11.71, ...NO_ONE_HOLDS],
      [15.14, ...NO_ONE_GIVES],
      [17.66, ...NO_RICHES],
    ],
  }),
  dua({
    id: 'dua-25-3', place: 'after', title: 'We worship only Him',
    story: '‘Abdullah ibn az-Zubayr said this after every salah, and he told people that the Prophet ﷺ did the same.',
    source: 'Hisnul Muslim; Sahih Muslim 594',
    parts: [
      [0, ...ALONE],
      [5.18, ...KINGDOM],
      [7.1, ...ABLE],
      [10.64, 'لاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ', 'Lā ḥawla wa lā quwwata illā billāh', 'There is no strength and no power except with Allah.'],
      [14.59, 'لاَ إِلَٰهَ إِلاَّ اللَّهُ وَلاَ نَعْبُدُ إِلاَّ إِيَّاهُ', 'Lā ilāha illallāhu wa lā na‘budu illā iyyāh', 'There is no god but Allah, and we worship only Him.'],
      [21.62, 'لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ', 'Lahun-ni‘matu wa lahul-faḍlu wa lahuth-thanā’ul-ḥasan', 'All blessings and all gifts are His, and the most beautiful praise is His.'],
      [26.75, 'لاَ إِلَٰهَ إِلاَّ اللَّهُ مُخْلِصِينَ لَهُ الدِّينَ', 'Lā ilāha illallāhu mukhliṣīna lahud-dīn', 'There is no god but Allah. Our worship is only for Him,'],
      [31.77, 'وَلَوْ كَرِهَ الْكَافِرُونَ', 'Wa law karihal-kāfirūn', 'even if the disbelievers do not like it.'],
    ],
  }),
  dua({
    id: 'dua-25-6', sound: 'kursi', place: 'after', title: 'Ayat al-Kursi',
    story: 'The Prophet ﷺ said: whoever recites this after every salah, only death stands between them and Paradise.',
    source: 'Hisnul Muslim; Qur’an 2:255; an-Nasa’i, as-Sunan al-Kubra 9848',
    parts: [
      [0, 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ', 'Allāhu lā ilāha illā huw', 'Allah, there is no god but Him,'],
      [6.86, 'الْحَيُّ الْقَيُّومُ', 'Al-Ḥayyul-Qayyūm', 'the Ever-Living, the One who looks after everything.'],
      [10.85, 'لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ', 'Lā ta’khudhuhū sinatuw-wa lā nawm', 'He is never sleepy, and He never sleeps.'],
      [19, 'لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ', 'Lahū mā fis-samāwāti wa mā fil-arḍ', 'Everything in the heavens and everything on the earth is His.'],
      [25.86, 'مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ', 'Man dhal-ladhī yashfa‘u ‘indahū illā bi-idhnih', 'Who can speak up for others before Him, unless He allows it?'],
      [35.66, 'يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ', 'Ya‘lamu mā bayna aydīhim wa mā khalfahum', 'He knows what is in front of them and what is behind them,'],
      [43.04, 'وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ', 'Wa lā yuḥīṭūna bishay’im-min ‘ilmihī illā bimā shā’', 'and they know nothing of what He knows, except what He wants them to know.'],
      [55.76, 'وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ', 'Wasi‘a kursiyyuhus-samāwāti wal-arḍ', 'His Kursi is wider than the heavens and the earth,'],
      [63.51, 'وَلَا يَئُودُهُ حِفْظُهُمَا', 'Wa lā ya’ūduhū ḥifẓuhumā', 'and He never gets tired of looking after them.'],
      [68.84, 'وَهُوَ الْعَلِيُّ الْعَظِيمُ', 'Wa huwal-‘Aliyyul-‘Aẓīm', 'He is the Most High, the Most Great.'],
    ],
  }),
  dua({
    id: 'dua-25-5-falaq', sound: 'falaq', place: 'after', title: 'Surah al-Falaq',
    story: 'The Prophet ﷺ told ‘Uqbah ibn ‘Amir to recite the surahs of protection after every salah. Recite al-Ikhlas, al-Falaq and an-Nas.',
    source: 'Hisnul Muslim; Qur’an 113; Sunan Abi Dawud 1523; Sunan an-Nasa’i 1336',
    note: 'Say “Bismillahir-rahmanir-rahim” before you start.',
    parts: [
      [0, 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', 'Qul a‘ūdhu bi-Rabbil-falaq', 'Say: I seek refuge with the Lord of the daybreak,'],
      [5.09, 'مِنْ شَرِّ مَا خَلَقَ', 'Min sharri mā khalaq', 'from the evil of what He has made,'],
      [9.76, 'وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ', 'Wa min sharri ghāsiqin idhā waqab', 'from the evil of the night when it grows dark,'],
      [16.36, 'وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ', 'Wa min sharrin-naffāthāti fil-‘uqad', 'from the evil of those who blow on knots to do magic,'],
      [23.76, 'وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ', 'Wa min sharri ḥāsidin idhā ḥasad', 'and from the evil of anyone who is jealous.'],
    ],
  }),
  dua({
    id: 'dua-25-5-nas', sound: 'nas', place: 'after', title: 'Surah an-Nas',
    story: 'This is the last surah of the Qur’an, and one of the surahs of protection we recite after every salah.',
    source: 'Hisnul Muslim; Qur’an 114; Sunan Abi Dawud 1523; Sunan an-Nasa’i 1336',
    note: 'Say “Bismillahir-rahmanir-rahim” before you start.',
    parts: [
      [0, 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ', 'Qul a‘ūdhu bi-Rabbin-nās', 'Say: I seek refuge with the Lord of people,'],
      [5.4, 'مَلِكِ النَّاسِ', 'Malikin-nās', 'the King of people,'],
      [9.01, 'إِلَٰهِ النَّاسِ', 'Ilāhin-nās', 'the God of people,'],
      [12.93, 'مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ', 'Min sharril-waswāsil-khannās', 'from the evil of the one who whispers and then hides,'],
      [20.12, 'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ', 'Alladhī yuwaswisu fī ṣudūrin-nās', 'who whispers in the hearts of people,'],
      [27.79, 'مِنَ الْجِنَّةِ وَالنَّاسِ', 'Minal-jinnati wan-nās', 'from among the jinn and the people.'],
    ],
  }),
  dua({
    id: 'dua-25-7', place: 'after', title: 'Ten times, morning and evening', tag: 'After Fajr and Maghrib',
    story: 'Say this ten times after Fajr and after Maghrib. Allah writes down ten good deeds, wipes away ten sins, and protects you from Shaytan.',
    source: 'Hisnul Muslim; Jami‘ at-Tirmidhi 3474; Musnad Ahmad',
    parts: [
      [0, ...ALONE],
      [4.87, ...KINGDOM],
      [6.69, 'يُحْيِي وَيُمِيتُ', 'Yuḥyī wa yumīt', 'He gives life and He gives death,'],
      [8.81, ...ABLE],
    ],
  }),
  dua({
    id: 'dua-25-8', place: 'after', title: 'A good start to the day', tag: 'After Fajr',
    story: 'Umm Salamah said that the Prophet ﷺ used to say this after the salam of Fajr.',
    source: 'Hisnul Muslim; Sunan Ibn Majah 925',
    parts: [
      [0, 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْماً نَافِعاً', 'Allāhumma innī as’aluka ‘ilman nāfi‘ā', 'O Allah, I ask You for knowledge that helps,'],
      [3.78, 'وَرِزْقاً طَيِّباً', 'Wa rizqan ṭayyibā', 'for food and money that are good and clean,'],
      [5.71, 'وَعَمَلاً مُتَقَبَّلاً', 'Wa ‘amalam-mutaqabbalā', 'and for good deeds that You accept.'],
    ],
  }),

  // Sujud for an ayah
  dua({
    id: 'dua-21-1', place: 'ayah', title: 'By His strength and power',
    story: '‘A’ishah said that the Prophet ﷺ used to say this at night, in the sujud for an ayah.',
    source: 'Hisnul Muslim; Jami‘ at-Tirmidhi 580; Sunan Abi Dawud 1414; al-Hakim',
    parts: [
      [0, 'سَجَدَ وَجْهِيَ لِلَّذِي خَلَقَهُ', 'Sajada wajhiya lilladhī khalaqah', 'My face makes sujud to the One who made it,'],
      [3.12, 'وَشَقَّ سَمْعَهُ وَبَصَرَهُ بِحَوْلِهِ وَقُوَّتِهِ', 'Wa shaqqa sam‘ahu wa baṣarahu biḥawlihi wa quwwatih', 'and gave it hearing and sight by His strength and His power.'],
      [8.4, 'فَتَبَارَكَ اللَّهُ أَحْسَنُ الْخَالِقِينَ', 'Fatabārakallāhu aḥsanul-khāliqīn', 'So blessed is Allah, the best of creators.'],
    ],
  }),
  dua({
    id: 'dua-21-2', place: 'ayah', title: 'The du‘a of the tree',
    story: 'A man dreamed that he prayed behind a tree. When he made sujud, the tree made sujud too, and he heard it say this. Later he heard the Prophet ﷺ say the same words in his sujud.',
    source: 'Hisnul Muslim; Jami‘ at-Tirmidhi 579; Sunan Ibn Majah 1053',
    parts: [
      [0, 'اللَّهُمَّ اكْتُبْ لِي بِهَا عِنْدَكَ أَجْراً', 'Allāhummaktub lī bihā ‘indaka ajrā', 'O Allah, write a reward for me with You for this sujud,'],
      [3.8, 'وَضَعْ عَنِّي بِهَا وِزْراً', 'Wa ḍa‘ ‘annī bihā wizrā', 'take a sin away from me with it,'],
      [6.72, 'وَاجْعَلْهَا لِي عِنْدَكَ ذُخْراً', 'Waj‘alhā lī ‘indaka dhukhrā', 'keep it with You as a treasure for me,'],
      [9.98, 'وَتَقَبَّلْهَا مِنِّي كَمَا تَقَبَّلْتَهَا مِنْ عَبْدِكَ دَاوُدَ', 'Wa taqabbalhā minnī kamā taqabbaltahā min ‘abdika Dāwūd', 'and accept it from me as You accepted it from Your servant Dawud.'],
    ],
  }),

  // In witr
  dua({
    id: 'dua-32-1', place: 'witr', title: 'Guide me',
    story: 'The Prophet ﷺ taught these words to his grandson al-Hasan, to say in witr.',
    source: 'Hisnul Muslim; Sunan Abi Dawud 1425; Jami‘ at-Tirmidhi 464; Sunan an-Nasa’i 1745; Sunan Ibn Majah 1178',
    parts: [
      [0, 'اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ', 'Allāhummahdinī fīman hadayt', 'O Allah, guide me with those You have guided,'],
      [2.89, 'وَعَافِنِي فِيمَنْ عَافَيْتَ', 'Wa ‘āfinī fīman ‘āfayt', 'keep me well with those You have kept well,'],
      [5.63, 'وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ', 'Wa tawallanī fīman tawallayt', 'look after me with those You look after,'],
      [8.57, 'وَبَارِكْ لِي فِيمَا أَعْطَيْتَ', 'Wa bārik lī fīmā a‘ṭayt', 'bless me in what You have given,'],
      [11.61, 'وَقِنِي شَرَّ مَا قَضَيْتَ', 'Wa qinī sharra mā qaḍayt', 'and protect me from the harm in what You have decided.'],
      [14.59, 'فَإِنَّكَ تَقْضِي وَلاَ يُقْضَى عَلَيْكَ', 'Fa-innaka taqḍī wa lā yuqḍā ‘alayk', 'You decide, and nobody decides over You.'],
      [18.4, 'إِنَّهُ لاَ يَذِلُّ مَنْ وَالَيْتَ', 'Innahu lā yadhillu maw-wālayt', 'Whoever has You as a friend is never brought low,'],
      [22.01, 'وَلاَ يَعِزُّ مَنْ عَادَيْتَ', 'Wa lā ya‘izzu man ‘ādayt', 'and whoever has You as an enemy is never honoured.'],
      [24.86, 'تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ', 'Tabārakta Rabbanā wa ta‘ālayt', 'You are blessed, our Lord, and high above all.'],
    ],
  }),
  dua({
    id: 'dua-32-3', place: 'witr', title: 'The qunut of ‘Umar',
    story: '‘Umar ibn al-Khattab, the friend of the Prophet ﷺ, said this in his qunut.',
    source: 'Hisnul Muslim; al-Bayhaqi, as-Sunan al-Kubra',
    parts: [
      [0, 'اللَّهُمَّ إِيَّاكَ نَعْبُدُ', 'Allāhumma iyyāka na‘bud', 'O Allah, You alone we worship.'],
      [2.91, 'وَلَكَ نُصَلِّي وَنَسْجُدُ', 'Wa laka nuṣallī wa nasjud', 'To You we pray and make sujud,'],
      [5.31, 'وَإِلَيْكَ نَسْعَى وَنَحْفِدُ', 'Wa ilayka nas‘ā wa naḥfid', 'and to You we hurry with our worship.'],
      [8, 'نَرْجُو رَحْمَتَكَ وَنَخْشَى عَذَابَكَ', 'Narjū raḥmataka wa nakhshā ‘adhābak', 'We hope for Your mercy and we fear Your punishment.'],
      [11.8, 'إِنَّ عَذَابَكَ بِالْكَافِرِينَ مُلْحَقٌ', 'Inna ‘adhābaka bil-kāfirīna mulḥaq', 'Your punishment will reach the disbelievers.'],
      [16.29, 'اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ', 'Allāhumma innā nasta‘īnuka wa nastaghfiruk', 'O Allah, we ask You to help us and to forgive us.'],
      [20.21, 'وَنُثْنِي عَلَيْكَ الْخَيْرَ وَلاَ نَكْفُرُكَ', 'Wa nuthnī ‘alaykal-khayra wa lā nakfuruk', 'We praise You for all that is good, and we never forget Your gifts.'],
      [24.3, 'وَنُؤْمِنُ بِكَ وَنَخْضَعُ لَكَ', 'Wa nu’minu bika wa nakhḍa‘u lak', 'We believe in You and we are humble before You,'],
      [27.01, 'وَنَخْلَعُ مَنْ يَكْفُرُكَ', 'Wa nakhla‘u may-yakfuruk', 'and we keep away from those who refuse to believe in You.'],
    ],
  }),
  dua({
    id: 'dua-33-1', place: 'witr', title: 'Glory to the King', tag: 'After the salam of witr',
    story: 'Ubayy ibn Ka‘b said that the Prophet ﷺ said the first line three times after the salam of witr. The third time he raised his voice.',
    source: 'Hisnul Muslim; Sunan Abi Dawud 1430; Sunan an-Nasa’i 1699; the second line: ad-Daraqutni',
    parts: [
      [0, 'سُبْحَانَ الْمَلِكِ الْقُدُّوسِ', 'Subḥānal-Malikil-Quddūs', 'Glory be to the King, the Most Pure.', 3],
      [11.08, 'رَبِّ الْمَلاَئِكَةِ وَالرُّوحِ', 'Rabbil-malā’ikati war-rūḥ', 'Lord of the angels and the Ruh.'],
    ],
  }),

  // When a thought disturbs me
  dua({
    id: 'dua-42-1', place: 'whisper', title: 'When my mind wanders',
    story: '‘Uthman ibn Abil-‘As told the Prophet ﷺ that Shaytan mixed up his salah and his reciting. The Prophet ﷺ told him to say this and to blow lightly to his left three times. He did, and Allah took it away from him.',
    source: 'Hisnul Muslim; Sahih Muslim 2203',
    parts: [
      [0, 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ', 'A‘ūdhu billāhi minash-shayṭānir-rajīm', 'I seek refuge with Allah from Shaytan, the outcast.'],
    ],
  }),
];

/** The du‘as of one place, with those that are said in other places too. */
export const duasOf = (place: PlaceId) => DUAS.filter((d) => d.place === place || d.also?.includes(place));

export const placeOf = (id: PlaceId) => PLACES.find((p) => p.id === id) as Place;

/** The same du‘as as texts to learn by heart. */
export const DUA_PASSAGES: Passage[] = DUAS.map(({ id, title, place, lines }) => ({
  id,
  topic: 'sunan',
  title,
  when: placeOf(place).title,
  items: lines.map((line, i) => ({ id: `${id}:${i}`, name: lines.length > 1 ? `${title}, part ${i + 1}` : title, line })),
  chunks: lines.map(({ ar, tr }) => ({ ar, tr })),
}));

/** A whole du‘a as one line of a lesson. */
export function wholeDua(id: string, label: string): MatnLine {
  const { lines } = DUAS.find((d) => d.id === id) as Dua;
  const said = lines.flatMap((l) => Array.from({ length: l.times ?? 1 }, () => l));
  return {
    label,
    ar: said.map((l) => l.ar).join('، '),
    tr: said.map((l, i) => (i ? l.tr.replace(/^W/, 'w') : l.tr)).join(', '),
    en: lines.map((l) => (l.times ? l.en.replace(/\.$/, ` (${l.times} times).`) : l.en)).join(' '),
    source: lines[0].source,
    audio: id,
  };
}
