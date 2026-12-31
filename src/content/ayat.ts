// The Qur’an in the courses. An ayah is always shown and recited whole; its golden part is what the lesson is about, and
// what is learned by heart.
//
// Arabic: quran.com, with the signs for stopping. Meaning: Saheeh International, word for word.
// Recitation: Shaykh Abdul Rashid Ali Sufi, Hafs from ‘Asim (mp3quran.net), one file in public/sounds for each ayah.
// The workshop’s teachers should check the texts, the times and how they sound.

import type { PassageItem } from './course-passages';
import type { MatnLine } from './course-topics';

/** The second of the recording where this part begins, its words, how they sound and what they mean. */
type Part = [at: number, ar: string, tr: string, en: string];

const AYAT: Record<string, { golden?: [number, number]; parts: Part[] }> = {
  '1:1': {
    parts: [
      [0, 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', 'Bismillāhir-raḥmānir-raḥīm', 'In the name of Allāh, the Entirely Merciful, the Especially Merciful.'],
    ],
  },
  '1:2': {
    parts: [
      [0, 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', 'Al-ḥamdu lillāhi Rabbil-‘ālamīn', '[All] praise is [due] to Allāh, Lord of the worlds –'],
    ],
  },
  '1:3': {
    parts: [
      [0, 'الرَّحْمَٰنِ الرَّحِيمِ', 'Ar-raḥmānir-raḥīm', 'The Entirely Merciful, the Especially Merciful,'],
    ],
  },
  '1:4': {
    parts: [
      [0, 'مَالِكِ يَوْمِ الدِّينِ', 'Māliki yawmid-dīn', 'Sovereign of the Day of Recompense.'],
    ],
  },
  '1:5': {
    parts: [
      [0, 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', 'Iyyāka na‘budu wa iyyāka nasta‘īn', 'It is You we worship and You we ask for help.'],
    ],
  },
  '1:6': {
    parts: [
      [0, 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', 'Ihdinaṣ-ṣirāṭal-mustaqīm', 'Guide us to the straight path –'],
    ],
  },
  '1:7': {
    parts: [
      [0, 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', 'Ṣirāṭalladhīna an‘amta ‘alayhim, ghayril-maghḍūbi ‘alayhim wa laḍ-ḍāllīn', 'The path of those upon whom You have bestowed favor, not of those who have earned [Your] anger or of those who are astray.'],
    ],
  },
  '2:144': {
    golden: [2, 2],
    parts: [
      [0, 'قَدْ نَرَىٰ تَقَلُّبَ وَجْهِكَ فِي السَّمَاءِ ۖ', 'Qad narā taqalluba wajhika fis-samā’,', 'We have certainly seen the turning of your face, [O Muḥammad], toward the heaven,'],
      [5.71, 'فَلَنُوَلِّيَنَّكَ قِبْلَةً تَرْضَاهَا ۚ', 'falanuwalliyannaka qiblatan tarḍāhā,', 'and We will surely turn you to a qiblah with which you will be pleased.'],
      [11.37, 'فَوَلِّ وَجْهَكَ شَطْرَ الْمَسْجِدِ الْحَرَامِ ۚ', 'fawalli wajhaka shaṭral-masjidil-ḥarām,', 'So turn your face [i.e., yourself] toward al-Masjid al-Ḥarām.'],
      [15.98, 'وَحَيْثُ مَا كُنتُمْ فَوَلُّوا وُجُوهَكُمْ شَطْرَهُ ۗ', 'wa ḥaythu mā kuntum fawallū wujūhakum shaṭrah,', 'And wherever you [believers] are, turn your faces [i.e., yourselves] toward it [in prayer].'],
      [21.91, 'وَإِنَّ الَّذِينَ أُوتُوا الْكِتَابَ لَيَعْلَمُونَ أَنَّهُ الْحَقُّ مِن رَّبِّهِمْ ۗ', 'wa innal-ladhīna ūtul-kitāba laya‘lamūna annahul-ḥaqqu mir-rabbihim,', 'Indeed, those who have been given the Scripture [i.e., the Jews and the Christians] well know that it is the truth from their Lord.'],
      [31.3, 'وَمَا اللَّهُ بِغَافِلٍ عَمَّا يَعْمَلُونَ', 'wa mallāhu bighāfilin ‘ammā ya‘malūn', 'And Allāh is not unaware of what they do.'],
    ],
  },
  '2:186': {
    golden: [0, 1],
    parts: [
      [0, 'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ', 'Wa idhā sa’alaka ‘ibādī ‘annī fa-innī qarīb,', 'And when My servants ask you, [O Muḥammad], concerning Me – indeed I am near.'],
      [7.46, 'أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ ۖ', 'ujību da‘watad-dā‘i idhā da‘ān,', 'I respond to the invocation of the supplicant when he calls upon Me.'],
      [12.5, 'فَلْيَسْتَجِيبُوا لِي وَلْيُؤْمِنُوا بِي لَعَلَّهُمْ يَرْشُدُونَ', 'falyastajībū lī walyu’minū bī la‘allahum yarshudūn', 'So let them respond to Me [by obedience] and believe in Me that they may be [rightly] guided.'],
    ],
  },
  '2:255': {
    parts: [
      [0, 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ', 'Allāhu lā ilāha illā huw', 'Allāh – there is no deity except Him,'],
      [4.46, 'الْحَيُّ الْقَيُّومُ ۚ', 'Al-Ḥayyul-Qayyūm', 'the Ever-Living, the Self-Sustaining.'],
      [7.51, 'لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ', 'Lā ta’khudhuhū sinatuw-wa lā nawm', 'Neither drowsiness overtakes Him nor sleep.'],
      [12.69, 'لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ', 'Lahū mā fis-samāwāti wa mā fil-arḍ', 'To Him belongs whatever is in the heavens and whatever is on the earth.'],
      [17.38, 'مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ', 'Man dhal-ladhī yashfa‘u ‘indahū illā bi-idhnih', 'Who is it that can intercede with Him except by His permission?'],
      [25.73, 'يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ', 'Ya‘lamu mā bayna aydīhim wa mā khalfahum', 'He knows what is [presently] before them and what will be after them,'],
      [31.08, 'وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ', 'Wa lā yuḥīṭūna bishay’im-min ‘ilmihī illā bimā shā’', 'and they encompass not a thing of His knowledge except for what He wills.'],
      [40.75, 'وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ', 'Wasi‘a kursiyyuhus-samāwāti wal-arḍ', 'His Kursī extends over the heavens and the earth,'],
      [45.06, 'وَلَا يَئُودُهُ حِفْظُهُمَا ۚ', 'Wa lā ya’ūduhū ḥifẓuhumā', 'and their preservation tires Him not.'],
      [48.8, 'وَهُوَ الْعَلِيُّ الْعَظِيمُ', 'Wa huwal-‘Aliyyul-‘Aẓīm', 'And He is the Most High, the Most Great.'],
    ],
  },
  '3:8': {
    parts: [
      [0, 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا', 'Rabbanā lā tuzigh qulūbanā', '[Who say], “Our Lord, let not our hearts deviate'],
      [2.91, 'بَعْدَ إِذْ هَدَيْتَنَا', 'ba‘da idh hadaytanā', 'after You have guided us'],
      [4.8, 'وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ', 'wa hab lanā mil-ladunka raḥmah,', 'and grant us from Yourself mercy.'],
      [9.1, 'إِنَّكَ أَنتَ الْوَهَّابُ', 'innaka antal-Wahhāb', 'Indeed, You are the Bestower.”'],
    ],
  },
  '3:19': {
    golden: [0, 0],
    parts: [
      [0, 'إِنَّ الدِّينَ عِندَ اللَّهِ الْإِسْلَامُ ۗ', 'Innad-dīna ‘indallāhil-Islām,', 'Indeed, the religion in the sight of Allāh is Islām.'],
      [6.53, 'وَمَا اخْتَلَفَ الَّذِينَ أُوتُوا الْكِتَابَ', 'wa makhtalafal-ladhīna ūtul-kitāba', 'And those who were given the Scripture did not differ'],
      [9.84, 'إِلَّا مِن بَعْدِ مَا جَاءَهُمُ الْعِلْمُ بَغْيًا بَيْنَهُمْ ۗ', 'illā mim-ba‘di mā jā’ahumul-‘ilmu baghyam-baynahum,', 'except after knowledge had come to them – out of jealous animosity between themselves.'],
      [18.48, 'وَمَن يَكْفُرْ بِآيَاتِ اللَّهِ', 'wa may-yakfur bi-āyātillāhi', 'And whoever disbelieves in the verses of Allāh,'],
      [22.45, 'فَإِنَّ اللَّهَ سَرِيعُ الْحِسَابِ', 'fa-innallāha sarī‘ul-ḥisāb', 'then indeed, Allāh is swift in [taking] account.'],
    ],
  },
  '5:3': {
    golden: [7, 7],
    parts: [
      [0, 'حُرِّمَتْ عَلَيْكُمُ الْمَيْتَةُ وَالدَّمُ وَلَحْمُ الْخِنزِيرِ', 'Ḥurrimat ‘alaykumul-maytatu wad-damu wa laḥmul-khinzīri', 'Prohibited to you are dead animals, blood, the flesh of swine,'],
      [6.02, 'وَمَا أُهِلَّ لِغَيْرِ اللَّهِ بِهِ', 'wa mā uhilla lighayrillāhi bihī', 'and that which has been dedicated to other than Allāh,'],
      [10.46, 'وَالْمُنْخَنِقَةُ وَالْمَوْقُوذَةُ وَالْمُتَرَدِّيَةُ وَالنَّطِيحَةُ', 'wal-munkhaniqatu wal-mawqūdhatu wal-mutaraddiyatu wan-naṭīḥatu', 'and [those animals] killed by strangling or by a violent blow or by a head-long fall or by the goring of horns,'],
      [24.97, 'وَمَا أَكَلَ السَّبُعُ إِلَّا مَا ذَكَّيْتُمْ', 'wa mā akalas-sabu‘u illā mā dhakkaytum', 'and those from which a wild animal has eaten, except what you [are able to] slaughter [before its death],'],
      [30.28, 'وَمَا ذُبِحَ عَلَى النُّصُبِ وَأَن تَسْتَقْسِمُوا بِالْأَزْلَامِ ۚ', 'wa mā dhubiḥa ‘alan-nuṣubi wa an tastaqsimū bil-azlām,', 'and those which are sacrificed on stone altars, and [prohibited is] that you seek decision through divining arrows.'],
      [38.39, 'ذَٰلِكُمْ فِسْقٌ ۗ', 'dhālikum fisq,', 'That is grave disobedience.'],
      [41.09, 'الْيَوْمَ يَئِسَ الَّذِينَ كَفَرُوا مِن دِينِكُمْ فَلَا تَخْشَوْهُمْ وَاخْشَوْنِ ۚ', 'alyawma ya’isal-ladhīna kafarū min dīnikum falā takhshawhum wakhshawn,', 'This day those who disbelieve have despaired of [defeating] your religion; so fear them not, but fear Me.'],
      [50.25, 'الْيَوْمَ أَكْمَلْتُ لَكُمْ دِينَكُمْ وَأَتْمَمْتُ عَلَيْكُمْ نِعْمَتِي وَرَضِيتُ لَكُمُ الْإِسْلَامَ دِينًا ۚ', 'alyawma akmaltu lakum dīnakum wa atmamtu ‘alaykum ni‘matī wa raḍītu lakumul-islāma dīnā,', 'This day I have perfected for you your religion and completed My favor upon you and have approved for you Islām as religion.'],
      [61.13, 'فَمَنِ اضْطُرَّ فِي مَخْمَصَةٍ غَيْرَ مُتَجَانِفٍ لِّإِثْمٍ ۙ', 'famaniḍ-ṭurra fī makhmaṣatin ghayra mutajānifil-li-ithmin', 'But whoever is forced by severe hunger with no inclination to sin –'],
      [67.96, 'فَإِنَّ اللَّهَ غَفُورٌ رَّحِيمٌ', 'fa-innallāha Ghafūrur-Raḥīm', 'then indeed, Allāh is Forgiving and Merciful.'],
    ],
  },
  '5:6': {
    golden: [0, 4],
    parts: [
      [0, 'يَا أَيُّهَا الَّذِينَ آمَنُوا إِذَا قُمْتُمْ إِلَى الصَّلَاةِ', 'Yā ayyuhal-ladhīna āmanū idhā qumtum ilaṣ-ṣalāti', 'O you who have believed, when you rise to [perform] prayer,'],
      [8.07, 'فَاغْسِلُوا وُجُوهَكُمْ', 'faghsilū wujūhakum', 'wash your faces'],
      [10.05, 'وَأَيْدِيَكُمْ إِلَى الْمَرَافِقِ', 'wa aydiyakum ilal-marāfiqi', 'and your forearms to the elbows'],
      [12.88, 'وَامْسَحُوا بِرُءُوسِكُمْ', 'wamsaḥū bi-ru’ūsikum', 'and wipe over your heads'],
      [15.13, 'وَأَرْجُلَكُمْ إِلَى الْكَعْبَيْنِ ۚ', 'wa arjulakum ilal-ka‘bayn,', 'and wash your feet to the ankles.'],
      [19.12, 'وَإِن كُنتُمْ جُنُبًا فَاطَّهَّرُوا ۚ', 'wa in kuntum junuban faṭ-ṭahharū,', 'And if you are in a state of janābah, then purify yourselves.'],
      [25.7, 'وَإِن كُنتُم مَّرْضَىٰ أَوْ عَلَىٰ سَفَرٍ أَوْ جَاءَ أَحَدٌ مِّنكُم مِّنَ الْغَائِطِ أَوْ لَامَسْتُمُ النِّسَاءَ فَلَمْ تَجِدُوا مَاءً', 'wa in kuntum marḍā aw ‘alā safarin aw jā’a aḥadum-minkum-minal-ghā’iṭi aw lāmastumun-nisā’a falam tajidū mā’an', 'But if you are ill or on a journey or one of you comes from the place of relieving himself or you have contacted women and do not find water,'],
      [53.55, 'فَتَيَمَّمُوا صَعِيدًا طَيِّبًا فَامْسَحُوا بِوُجُوهِكُمْ وَأَيْدِيكُم مِّنْهُ ۚ', 'fatayammamū ṣa‘īdan ṭayyiban famsaḥū biwujūhikum wa aydīkum-minh,', 'then seek clean earth and wipe over your faces and hands with it.'],
      [63.93, 'مَا يُرِيدُ اللَّهُ لِيَجْعَلَ عَلَيْكُم مِّنْ حَرَجٍ', 'mā yurīdullāhu liyaj‘ala ‘alaykum-min ḥarajiw', 'Allāh does not intend to make difficulty for you,'],
      [69.83, 'وَلَٰكِن يُرِيدُ لِيُطَهِّرَكُمْ وَلِيُتِمَّ نِعْمَتَهُ عَلَيْكُمْ لَعَلَّكُمْ تَشْكُرُونَ', 'walākiy-yurīdu liyuṭahhirakum wa liyutimma ni‘matahū ‘alaykum la‘allakum tashkurūn', 'but He intends to purify you and complete His favor upon you that you may be grateful.'],
    ],
  },
  '9:65': {
    parts: [
      [0, 'وَلَئِن سَأَلْتَهُمْ لَيَقُولُنَّ', 'Wa la’in sa’altahum layaqūlunna', 'And if you ask them, they will surely say,'],
      [3.87, 'إِنَّمَا كُنَّا نَخُوضُ وَنَلْعَبُ ۚ', 'innamā kunnā nakhūḍu wa nal‘ab,', '“We were only conversing and playing.”'],
      [8.61, 'قُلْ أَبِاللَّهِ وَآيَاتِهِ وَرَسُولِهِ كُنتُمْ تَسْتَهْزِئُونَ', 'qul abillāhi wa āyātihī wa rasūlihī kuntum tastahzi’ūn', 'Say, “Is it Allāh and His verses and His Messenger that you were mocking?”'],
    ],
  },
  '9:108': {
    golden: [2, 3],
    parts: [
      [0, 'لَا تَقُمْ فِيهِ أَبَدًا ۚ', 'Lā taqum fīhi abadā,', 'Do not stand [for prayer] within it – ever.'],
      [2.99, 'لَّمَسْجِدٌ أُسِّسَ عَلَى التَّقْوَىٰ مِنْ أَوَّلِ يَوْمٍ أَحَقُّ أَن تَقُومَ فِيهِ ۚ', 'lamasjidun ussisa ‘alat-taqwā min awwali yawmin aḥaqqu an taqūma fīh,', 'A mosque founded on righteousness from the first day is more worthy for you to stand in.'],
      [11.73, 'فِيهِ رِجَالٌ يُحِبُّونَ أَن يَتَطَهَّرُوا ۚ', 'fīhi rijāluy-yuḥibbūna ay-yataṭahharū,', 'Within it are men who love to purify themselves;'],
      [17.57, 'وَاللَّهُ يُحِبُّ الْمُطَّهِّرِينَ', 'wallāhu yuḥibbul-muṭṭahhirīn', 'and Allāh loves those who purify themselves.'],
    ],
  },
  '14:24': {
    parts: [
      [0, 'أَلَمْ تَرَ كَيْفَ ضَرَبَ اللَّهُ مَثَلًا', 'Alam tara kayfa ḍaraballāhu mathalan', 'Have you not considered how Allāh presents an example,'],
      [4.02, 'كَلِمَةً طَيِّبَةً كَشَجَرَةٍ طَيِّبَةٍ', 'kalimatan ṭayyibatan ka-shajaratin ṭayyibatin', '[making] a good word like a good tree,'],
      [10.34, 'أَصْلُهَا ثَابِتٌ', 'aṣluhā thābitun', 'whose root is firmly fixed'],
      [12.59, 'وَفَرْعُهَا فِي السَّمَاءِ', 'wa far‘uhā fis-samā’', 'and its branches [high] in the sky?'],
    ],
  },
  '20:14': {
    parts: [
      [0, 'إِنَّنِي أَنَا اللَّهُ', 'Innanī Anallāhu', 'Indeed, I am Allāh.'],
      [3.82, 'لَا إِلَٰهَ إِلَّا أَنَا', 'lā ilāha illā Anā', 'There is no deity except Me,'],
      [8.99, 'فَاعْبُدْنِي', 'fa‘budnī', 'so worship Me'],
      [10.21, 'وَأَقِمِ الصَّلَاةَ لِذِكْرِي', 'wa aqimiṣ-ṣalāta lidhikrī', 'and establish prayer for My remembrance.'],
    ],
  },
  '20:69': {
    golden: [2, 2],
    parts: [
      [0, 'وَأَلْقِ مَا فِي يَمِينِكَ تَلْقَفْ مَا صَنَعُوا ۖ', 'Wa alqi mā fī yamīnika talqaf mā ṣana‘ū,', 'And throw what is in your right hand; it will swallow up what they have crafted.'],
      [5.11, 'إِنَّمَا صَنَعُوا كَيْدُ سَاحِرٍ ۖ', 'innamā ṣana‘ū kaydu sāḥir,', 'What they have crafted is but the trick of a magician,'],
      [9.11, 'وَلَا يُفْلِحُ السَّاحِرُ حَيْثُ أَتَىٰ', 'wa lā yufliḥus-sāḥiru ḥaythu atā', 'and the magician will not succeed wherever he is.'],
    ],
  },
  '20:114': {
    golden: [2, 2],
    parts: [
      [0, 'فَتَعَالَى اللَّهُ الْمَلِكُ الْحَقُّ ۗ', 'Fata‘ālallāhul-Malikul-Ḥaqq,', 'So high [above all] is Allāh, the Sovereign, the Truth.'],
      [3.7, 'وَلَا تَعْجَلْ بِالْقُرْآنِ مِن قَبْلِ أَن يُقْضَىٰ إِلَيْكَ وَحْيُهُ ۖ', 'wa lā ta‘jal bil-qur’āni min qabli ay-yuqḍā ilayka waḥyuh,', 'And, [O Muḥammad], do not hasten with [recitation of] the Qur’ān before its revelation is completed to you,'],
      [12.68, 'وَقُل رَّبِّ زِدْنِي عِلْمًا', 'wa qur-rabbi zidnī ‘ilmā', 'and say, “My Lord, increase me in knowledge.”'],
    ],
  },
  '29:45': {
    golden: [1, 1],
    parts: [
      [0, 'اتْلُ مَا أُوحِيَ إِلَيْكَ مِنَ الْكِتَابِ وَأَقِمِ الصَّلَاةَ ۖ', 'Utlu mā ūḥiya ilayka minal-kitābi wa aqimiṣ-ṣalāh,', 'Recite, [O Muḥammad], what has been revealed to you of the Book and establish prayer.'],
      [7.21, 'إِنَّ الصَّلَاةَ تَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنكَرِ ۗ', 'innaṣ-ṣalāta tanhā ‘anil-faḥshā’i wal-munkar,', 'Indeed, prayer prohibits immorality and wrongdoing,'],
      [14.33, 'وَلَذِكْرُ اللَّهِ أَكْبَرُ ۗ', 'wa ladhikrullāhi akbar,', 'and the remembrance of Allāh is greater.'],
      [17.41, 'وَاللَّهُ يَعْلَمُ مَا تَصْنَعُونَ', 'wallāhu ya‘lamu mā taṣna‘ūn', 'And Allāh knows that which you do.'],
    ],
  },
  '31:13': {
    parts: [
      [0, 'وَإِذْ قَالَ لُقْمَانُ لِابْنِهِ وَهُوَ يَعِظُهُ', 'Wa idh qāla Luqmānu libnihī wa huwa ya‘iẓuhū', 'And [mention, O Muḥammad], when Luqmān said to his son while he was instructing him,'],
      [4.1, 'يَا بُنَيَّ لَا تُشْرِكْ بِاللَّهِ ۖ', 'yā bunayya lā tushrik billāh,', '“O my son, do not associate [anything] with Allāh.'],
      [8.46, 'إِنَّ الشِّرْكَ لَظُلْمٌ عَظِيمٌ', 'innash-shirka laẓulmun ‘aẓīm', 'Indeed, association [with Him] is great injustice.”'],
    ],
  },
  '33:21': {
    parts: [
      [0, 'لَّقَدْ كَانَ لَكُمْ فِي رَسُولِ اللَّهِ أُسْوَةٌ حَسَنَةٌ', 'Laqad kāna lakum fī rasūlillāhi uswatun ḥasanatul', 'There has certainly been for you in the Messenger of Allāh an excellent pattern'],
      [5.03, 'لِّمَن كَانَ يَرْجُو اللَّهَ وَالْيَوْمَ الْآخِرَ', 'liman kāna yarjullāha wal-yawmal-ākhira', 'for anyone whose hope is in Allāh and the Last Day'],
      [9.81, 'وَذَكَرَ اللَّهَ كَثِيرًا', 'wa dhakarallāha kathīrā', 'and [who] remembers Allāh often.'],
    ],
  },
  '34:28': {
    parts: [
      [0, 'وَمَا أَرْسَلْنَاكَ إِلَّا كَافَّةً لِّلنَّاسِ', 'Wa mā arsalnāka illā kāffatal-linnāsi', 'And We have not sent you except comprehensively to mankind'],
      [7.75, 'بَشِيرًا وَنَذِيرًا', 'bashīraw-wa nadhīrā,', 'as a bringer of good tidings and a warner.'],
      [10.32, 'وَلَٰكِنَّ أَكْثَرَ النَّاسِ لَا يَعْلَمُونَ', 'walākinna aktharan-nāsi lā ya‘lamūn', 'But most of the people do not know.'],
    ],
  },
  '39:53': {
    parts: [
      [0, 'قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ', 'Qul yā ‘ibādiyal-ladhīna asrafū ‘alā anfusihim', 'Say, “O My servants who have transgressed against themselves [by sinning],'],
      [6.37, 'لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ', 'lā taqnaṭū mir-raḥmatillāh,', 'do not despair of the mercy of Allāh.'],
      [10.2, 'إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا ۚ', 'innallāha yaghfirudh-dhunūba jamī‘ā,', 'Indeed, Allāh forgives all sins.'],
      [15.39, 'إِنَّهُ هُوَ الْغَفُورُ الرَّحِيمُ', 'innahū huwal-Ghafūrur-Raḥīm', 'Indeed, it is He who is the Forgiving, the Merciful.”'],
    ],
  },
  '47:9': {
    parts: [
      [0, 'ذَٰلِكَ بِأَنَّهُمْ كَرِهُوا مَا أَنزَلَ اللَّهُ', 'Dhālika bi-annahum karihū mā anzalallāhu', 'That is because they disliked what Allāh revealed,'],
      [6.22, 'فَأَحْبَطَ أَعْمَالَهُمْ', 'fa-aḥbaṭa a‘mālahum', 'so He rendered worthless their deeds.'],
    ],
  },
  '49:10': {
    parts: [
      [0, 'إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ', 'Innamal-mu’minūna ikhwatun', 'The believers are but brothers,'],
      [3.87, 'فَأَصْلِحُوا بَيْنَ أَخَوَيْكُمْ ۚ', 'fa-aṣliḥū bayna akhawaykum,', 'so make settlement between your brothers.'],
      [6.58, 'وَاتَّقُوا اللَّهَ لَعَلَّكُمْ تُرْحَمُونَ', 'wattaqullāha la‘allakum turḥamūn', 'And fear Allāh that you may receive mercy.'],
    ],
  },
  '49:12': {
    golden: [0, 1],
    parts: [
      [0, 'يَا أَيُّهَا الَّذِينَ آمَنُوا اجْتَنِبُوا كَثِيرًا مِّنَ الظَّنِّ', 'Yā ayyuhal-ladhīna āmanuj-tanibū kathīram-minaẓ-ẓann,', 'O you who have believed, avoid much [negative] assumption.'],
      [7.76, 'إِنَّ بَعْضَ الظَّنِّ إِثْمٌ ۖ', 'inna ba‘ḍaẓ-ẓanni ithm,', 'Indeed, some assumption is sin.'],
      [11.01, 'وَلَا تَجَسَّسُوا وَلَا يَغْتَب بَّعْضُكُم بَعْضًا ۚ', 'wa lā tajassasū wa lā yaghtab ba‘ḍukum ba‘ḍā,', 'And do not spy or backbite each other.'],
      [17.21, 'أَيُحِبُّ أَحَدُكُمْ أَن يَأْكُلَ لَحْمَ أَخِيهِ مَيْتًا فَكَرِهْتُمُوهُ ۚ', 'ayuḥibbu aḥadukum ay-ya’kula laḥma akhīhi maytan fakarihtumūh,', 'Would one of you like to eat the flesh of his brother when dead? You would detest it.'],
      [25.56, 'وَاتَّقُوا اللَّهَ ۚ', 'wattaqullāh,', 'And fear Allāh;'],
      [27.5, 'إِنَّ اللَّهَ تَوَّابٌ رَّحِيمٌ', 'innallāha Tawwābur-Raḥīm', 'indeed, Allāh is Accepting of Repentance and Merciful.'],
    ],
  },
  '60:8': {
    golden: [3, 3],
    parts: [
      [0, 'لَّا يَنْهَاكُمُ اللَّهُ عَنِ الَّذِينَ لَمْ يُقَاتِلُوكُمْ فِي الدِّينِ', 'Lā yanhākumullāhu ‘anil-ladhīna lam yuqātilūkum fid-dīni', 'Allāh does not forbid you from those who do not fight you because of religion'],
      [6.42, 'وَلَمْ يُخْرِجُوكُم مِّن دِيَارِكُمْ', 'wa lam yukhrijūkum-min diyārikum', 'and do not expel you from your homes –'],
      [11.48, 'أَن تَبَرُّوهُمْ وَتُقْسِطُوا إِلَيْهِمْ ۚ', 'an tabarrūhum wa tuqsiṭū ilayhim,', 'from being righteous toward them and acting justly toward them.'],
      [17.58, 'إِنَّ اللَّهَ يُحِبُّ الْمُقْسِطِينَ', 'innallāha yuḥibbul-muqsiṭīn', 'Indeed, Allāh loves those who act justly.'],
    ],
  },
  '112:1': {
    parts: [
      [0, 'قُلْ هُوَ اللَّهُ أَحَدٌ', 'Qul huwallāhu aḥad', 'Say, “He is Allāh, [who is] One,'],
    ],
  },
  '112:2': {
    parts: [
      [0, 'اللَّهُ الصَّمَدُ', 'Allāhuṣ-ṣamad', 'Allāh, the Eternal Refuge.'],
    ],
  },
  '112:3': {
    parts: [
      [0, 'لَمْ يَلِدْ وَلَمْ يُولَدْ', 'Lam yalid wa lam yūlad', 'He neither begets nor is born,'],
    ],
  },
  '112:4': {
    parts: [
      [0, 'وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ', 'Wa lam yakul-lahū kufuwan aḥad', 'Nor is there to Him any equivalent.”'],
    ],
  },
  '113': {
    parts: [
      [0, 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', 'Qul a‘ūdhu bi-Rabbil-falaq', 'Say, “I seek refuge in the Lord of daybreak'],
      [3.07, 'مِن شَرِّ مَا خَلَقَ', 'Min sharri mā khalaq', 'From the evil of that which He created'],
      [5.89, 'وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ', 'Wa min sharri ghāsiqin idhā waqab', 'And from the evil of darkness when it settles'],
      [10.06, 'وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ', 'Wa min sharrin-naffāthāti fil-‘uqad', 'And from the evil of the blowers in knots'],
      [15.4, 'وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', 'Wa min sharri ḥāsidin idhā ḥasad', 'And from the evil of an envier when he envies.”'],
    ],
  },
  '114': {
    parts: [
      [0, 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ', 'Qul a‘ūdhu bi-Rabbin-nās', 'Say, “I seek refuge in the Lord of mankind,'],
      [3.89, 'مَلِكِ النَّاسِ', 'Malikin-nās', 'The Sovereign of mankind,'],
      [6.9, 'إِلَٰهِ النَّاسِ', 'Ilāhin-nās', 'The God of mankind,'],
      [9.95, 'مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ', 'Min sharril-waswāsil-khannās', 'From the evil of the retreating whisperer –'],
      [15.16, 'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ', 'Alladhī yuwaswisu fī ṣudūrin-nās', 'Who whispers [evil] into the breasts of mankind –'],
      [20.55, 'مِنَ الْجِنَّةِ وَالنَّاسِ', 'Minal-jinnati wan-nās', 'From among the jinn and mankind.”'],
    ],
  },
};

const SIGNS = /\u00a0[\u06D6-\u06DB]/g; // the small signs that say where to stop

/** One ayah, whole. */
export function ayah(id: string): MatnLine {
  const { golden, parts } = AYAT[id];
  const all = (n: 1 | 2 | 3) => parts.map((p) => p[n]).join(' ');
  return {
    ar: all(1),
    tr: all(2),
    en: all(3),
    source: `Qur’an ${id}, Saheeh International`,
    audio: `ayah-${id.replace(':', '-')}`,
    ...(parts.length > 1 && { golden, ayah: Number(id.split(':')[1]), parts: parts.map(([at, ar, tr, en], i) => ({ at, to: parts[i + 1]?.[0], ar, tr, en })) }),
  };
}

/** The parts of an ayah or a surah that is said as a du‘a, without the signs for stopping. */
export const recited = (id: string): Part[] => AYAT[id].parts.map(([at, ar, tr, en]) => [at, ar.replace(SIGNS, ''), tr, en]);

/** The recording of some parts of an ayah, from one to another. */
export function soundOf({ audio = '', parts = [] }: Pick<MatnLine, 'audio' | 'parts'>, from: number, to = from) {
  const [at, end] = [parts[from].at, parts[to].to];
  return at || end ? `${audio.split('#')[0]}#${at}-${end ?? ''}` : audio;
}

/** What is learned by heart: the golden part of an ayah, or the whole line. */
export function heartOf(line: MatnLine): MatnLine {
  if (!line.parts) return line;
  const [from, to] = line.golden ?? [0, line.parts.length - 1];
  const parts = line.parts.slice(from, to + 1).map((p) => ({ ...p, ar: p.ar.replace(SIGNS, '') }));
  const all = (key: 'ar' | 'tr' | 'en') => parts.map((p) => p[key]).join(' ').replace(/[,;]$/, '');
  return { ...line, parts, golden: undefined, ayah: undefined, ar: all('ar'), tr: all('tr').replace(/^./, (c) => c.toUpperCase()), en: all('en'), audio: soundOf(line, from, to) };
}

/** A line to learn by heart. ‘id’ is its key in a student’s memory. */
export const itemOf = (id: string, name: string, line: MatnLine): PassageItem => ({ id, name, line: heartOf(line), whole: line });

/** A piece of what is learned, with … on each side where the ayah goes on. ‘cut’: it stops before the end of the golden part. */
export function pieceOf({ whole: { parts, golden } }: PassageItem, text: string, cut = false) {
  if (!parts) return text;
  const [from, to] = golden ?? [0, parts.length - 1];
  return `${from ? '… ' : ''}${text}${cut || to < parts.length - 1 ? ' …' : ''}`;
}
