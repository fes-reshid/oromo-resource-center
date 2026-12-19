import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BookOpen, BookOpenCheck, BookMarked, CheckCircle2, Clock3,
  GraduationCap, Languages, MoonStar, Sparkles, Star, Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import schoolHero from '@/assets/school-hero.jpg';

const programmes = [
  {
    id: 'quran', title: 'Qur’an Reading & Iqra', level: 'Beginner to confident reader',
    description: 'Build a strong foundation in reading the words of the Qur’an. Children progress step by step, with careful pronunciation, repetition and teacher guidance.',
    topics: ['Arabic letter recognition and sounds', 'Joining letters and reading words', 'Harakat, sukoon and shaddah', 'Reading practice and fluency'],
    icon: BookOpen, colour: 'from-emerald-500 to-teal-600', tag: 'QUR’AN STUDIES',
  },
  {
    id: 'tuhfatul-atfaal', title: 'Tuhfatul Atfaal – Tajweed', level: 'Developing Qur’an readers',
    description: 'Learn the famous Tajweed poem through child-friendly explanations, examples, listening and guided recitation. Students learn not only the names of the rules, but how to recognise and apply them.',
    topics: ['Noon Sakinah and Tanween: Izhaar, Idghaam, Iqlaab and Ikhfaa', 'Meem Sakinah: Izhaar Shafawi, Idghaam Shafawi and Ikhfaa Shafawi', 'Rules of Madd and the different lengths', 'Laam rules, articulation points and revision'],
    icon: BookMarked, colour: 'from-violet-500 to-indigo-600', tag: 'FEATURED TAJWEED COURSE',
  },
  {
    id: 'islamic-studies', title: 'Islamic Studies', level: 'Children and young learners',
    description: 'Explore the foundations of Islam in a warm, age-appropriate learning environment. Lessons connect Islamic knowledge with everyday choices, worship and good character.',
    topics: ['The five pillars of Islam', 'The six pillars of Iman', 'Wudu, salah, fasting and everyday worship', 'Du’a, manners, honesty, kindness and respect'],
    icon: MoonStar, colour: 'from-amber-500 to-orange-600', tag: 'FOUNDATIONS OF FAITH',
  },
  {
    id: 'seerah', title: 'Seerah of Prophet Muhammad ﷺ', level: 'Stories and character',
    description: 'Discover the life of Prophet Muhammad ﷺ through an engaging journey from Makkah to Madinah. Each story highlights lessons children can practise in daily life.',
    topics: ['Arabia before the Prophethood', 'The beginning of revelation and early Muslims', 'The Makkah years and Hijrah', 'Madinah, major events and the Prophet’s character'],
    icon: Star, colour: 'from-rose-500 to-pink-600', tag: 'SEERAH & CHARACTER',
  },
  {
    id: 'arabic', title: 'Arabic Language', level: 'First words to early sentences',
    description: 'Make Arabic approachable with letters, sounds, useful vocabulary and simple sentence building. Activities encourage children to listen, speak, read and remember.',
    topics: ['Arabic alphabet and letter forms', 'Vowels and pronunciation', 'Everyday words and themed vocabulary', 'Simple phrases, reading and writing'],
    icon: Languages, colour: 'from-sky-500 to-cyan-600', tag: 'LANGUAGE LEARNING',
  },
  {
    id: 'oromo', title: 'Afaan Oromoo', level: 'Heritage language learners',
    description: 'Help children connect with Afaan Oromoo through practical vocabulary, conversation, reading and cultural learning in a supportive classroom.',
    topics: ['Greetings and everyday conversation', 'Family, home, school and community words', 'Reading, spelling and sentence building', 'Culture, stories and communication'],
    icon: Users, colour: 'from-lime-500 to-green-600', tag: 'LANGUAGE & CULTURE',
  },
];

const Academy = () => {
  useEffect(() => {
    document.title = 'Islamic Learning Academy | Oromo Resource Centre Inc';
    const description = 'Explore Qur’an, Iqra, Tajweed, Tuhfatul Atfaal, Islamic Studies, Seerah, Arabic and Afaan Oromoo courses at Oromo Resource Centre.';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', description);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-amber-50">
      <Header />
      <section className="relative isolate overflow-hidden">
        <img src={schoolHero} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/95 via-teal-900/85 to-indigo-950/80" />
        <div className="absolute -right-16 -top-20 h-80 w-80 rounded-full border border-white/15" />
        <div className="absolute -right-2 -top-6 h-52 w-52 rounded-full border border-white/15" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 text-center text-white md:py-28">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">
            <Sparkles className="h-4 w-4 text-amber-300" /> Learn • Grow • Practise • Shine
          </span>
          <p className="mt-7 font-arabic text-3xl leading-relaxed text-amber-100 md:text-4xl" dir="rtl" lang="ar">وَقُل رَّبِّ زِدْنِي عِلْمًا</p>
          <h1 className="mx-auto mt-3 max-w-4xl text-4xl font-black tracking-tight md:text-6xl">Oromo Resource Centre<br className="hidden md:block" /> Islamic Learning Academy</h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/85 md:text-xl">
            A welcoming place for children and families to learn Qur’an, Tajweed, Islamic knowledge and languages — one step at a time.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="rounded-full bg-amber-400 px-8 font-bold text-emerald-950 hover:bg-amber-300">
              <Link to="/enrollment">Enquire about enrolment <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full border-white/60 bg-white/10 px-8 text-white hover:bg-white/20 hover:text-white">
              <a href="#programmes">Explore courses</a>
            </Button>
          </div>
          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-3 text-left sm:grid-cols-3">
            {[
              { icon: BookOpenCheck, title: 'Step-by-step learning', text: 'Clear lessons for growing learners' },
              { icon: Users, title: 'Supportive teaching', text: 'Learn with teachers and family support' },
              { icon: Star, title: 'Knowledge with character', text: 'Practise what you learn every day' },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <Icon className="mb-2 h-6 w-6 text-amber-300" />
                <p className="font-bold">{title}</p><p className="mt-1 text-sm text-white/75">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <main id="main-content" className="mx-auto max-w-7xl space-y-16 px-4 py-16 md:py-20">
        <section className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-emerald-700">Our learning programmes</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 md:text-4xl">Build knowledge that lasts</h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            Explore our learning areas. Course levels and class arrangements can be discussed with the centre so each child can be placed appropriately.
          </p>
        </section>

        <section id="programmes" className="scroll-mt-28 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {programmes.map(({ id, title, level, description, topics, icon: Icon, colour, tag }) => (
            <article key={id} className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className={`relative overflow-hidden bg-gradient-to-br ${colour} p-6 text-white`}>
                <div className="absolute -right-7 -top-8 h-32 w-32 rounded-full border border-white/20" />
                <div className="relative flex items-start justify-between gap-3">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/20 shadow-inner"><Icon className="h-7 w-7" /></span>
                  <span className="rounded-full bg-black/10 px-3 py-1 text-[10px] font-extrabold tracking-wider text-white/90">{tag}</span>
                </div>
                <h3 className="relative mt-6 text-2xl font-extrabold leading-tight">{title}</h3>
                <p className="relative mt-2 text-sm font-medium text-white/80">{level}</p>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="leading-relaxed text-slate-600">{description}</p>
                <div className="mt-5">
                  <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">What students explore</p>
                  <ul className="space-y-2.5">
                    {topics.map((topic) => (
                      <li key={topic} className="flex gap-2.5 text-sm leading-relaxed text-slate-700">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{topic}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-auto pt-7">
                  <Button asChild className="w-full rounded-full" variant="outline">
                    <Link to="/enrollment">Enquire about this course <ArrowRight className="ml-2 h-4 w-4" /></Link>
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </section>

        <section className="grid items-center gap-8 overflow-hidden rounded-[2rem] bg-slate-950 p-7 text-white md:grid-cols-[1.1fr_0.9fr] md:p-12">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-300">Featured learning pathway</p>
            <h2 className="mt-3 text-3xl font-black md:text-4xl">Tuhfatul Atfaal Tajweed Journey</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-slate-300">
              Help young reciters understand the rules behind beautiful Qur’an recitation. Start with Noon Sakinah and Tanween, then build towards the other core Tajweed topics with examples and practice.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="rounded-full bg-white/10 px-3 py-1.5 text-sm">4 rules of Noon Sakinah</span>
              <span className="rounded-full bg-white/10 px-3 py-1.5 text-sm">Meem Sakinah</span>
              <span className="rounded-full bg-white/10 px-3 py-1.5 text-sm">Madd</span>
              <span className="rounded-full bg-white/10 px-3 py-1.5 text-sm">Guided recitation</span>
            </div>
            <Button asChild className="mt-8 rounded-full bg-amber-400 px-7 font-bold text-slate-950 hover:bg-amber-300">
              <Link to="/enrollment">Ask about Tajweed classes <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { n: '01', title: 'Izhaar', sub: 'Clear pronunciation' },
              { n: '02', title: 'Idghaam', sub: 'Joining the sound' },
              { n: '03', title: 'Iqlaab', sub: 'Changing to a meem sound' },
              { n: '04', title: 'Ikhfaa', sub: 'A hidden, nasal sound' },
            ].map((item) => (
              <div key={item.n} className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
                <p className="text-xs font-black tracking-widest text-amber-300">{item.n}</p>
                <p className="mt-4 text-xl font-extrabold">{item.title}</p>
                <p className="mt-1 text-sm text-slate-400">{item.sub}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[1.75rem] border border-emerald-100 bg-white p-7 shadow-sm md:p-9">
            <GraduationCap className="h-9 w-9 text-emerald-700" />
            <h2 className="mt-4 text-2xl font-extrabold text-slate-900">Learning for every stage</h2>
            <p className="mt-3 leading-relaxed text-slate-600">We aim to make learning encouraging and accessible. Speak with the centre about your child’s age, current reading ability and learning goals so we can advise on a suitable starting point.</p>
          </div>
          <div className="rounded-[1.75rem] border border-amber-100 bg-white p-7 shadow-sm md:p-9">
            <Clock3 className="h-9 w-9 text-amber-600" />
            <h2 className="mt-4 text-2xl font-extrabold text-slate-900">Class details and availability</h2>
            <p className="mt-3 leading-relaxed text-slate-600">Timetables, age groups, fees and places may vary by programme. Contact the centre for current information before making arrangements.</p>
          </div>
        </section>

        <section className="rounded-[2rem] bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-800 px-6 py-10 text-center text-white shadow-xl md:px-12 md:py-14">
          <BookOpen className="mx-auto h-10 w-10 text-amber-300" />
          <h2 className="mt-4 text-3xl font-black md:text-4xl">Ready to begin learning?</h2>
          <p className="mx-auto mt-3 max-w-2xl text-white/85">Contact Oromo Resource Centre to ask about classes, course placement and enrolment.</p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="rounded-full bg-white px-8 font-bold text-emerald-800 hover:bg-emerald-50"><Link to="/enrollment">Enrolment enquiry <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            <Button asChild size="lg" variant="outline" className="rounded-full border-white/60 bg-white/10 px-8 text-white hover:bg-white/20 hover:text-white"><Link to="/students">Student Portal</Link></Button>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-500">
          <strong className="text-slate-700">About course information:</strong> This page introduces learning areas and example topics. It does not confirm current class availability, fees, schedules, accreditation or a specific teacher. Please contact the centre for the latest details. Qur’an and Tajweed teaching should be practised with a qualified teacher who can listen to and correct recitation.
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Academy;
