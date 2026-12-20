import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight, BookOpen, BookOpenCheck, CalendarDays, Check, Compass,
  GraduationCap, HeartHandshake, Languages, Laptop, MapPin, ScrollText,
  ShieldCheck, Sparkles, Star, Users, type LucideIcon,
} from 'lucide-react';
import Reveal from '@/components/Reveal';
import courses from '@/content/featured-courses.json';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import contact from '@/content/contact.json';

// A real photo of ORC families and children at the centre (not a stock image).
const schoolHero = '/lovable-uploads/gallery-1.jpg';

type Program = {
  id: string;
  icon: LucideIcon;
  title: string;
  category: string;
  description: string;
  features: string[];
};

const School = () => {
  const { language } = useLanguage();
  const om = language === 'om';
  const { hash } = useLocation();

  useEffect(() => {
    document.title = om
      ? 'Mana Barumsaa Sanbataa | Oromo Resource Centre'
      : 'Saturday School | Oromo Resource Centre';
  }, [om]);

  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  const programs: Program[] = [
    ...courses.map((course) => ({
      id: course.id,
      icon: course.id === 'tuhfatul-atfaal' ? BookOpenCheck : ScrollText,
      title: course.title,
      category: om ? course.categoryOm : course.category,
      description: om ? course.descriptionOm : course.description,
      features: om ? course.featuresOm : course.features,
    })),
    {
      id: 'quran',
      icon: BookOpen,
      title: om ? 'Barnoota Qur’aanaa' : 'Qur’an & Iqra',
      category: om ? 'QARAATII FI HIFZII' : 'RECITATION & MEMORISATION',
      description: om
        ? 'Bu’uura qubee irraa kaasee hanga qaraatii sirrii fi hifziitti baradhaa.'
        : 'Build a strong foundation in Arabic letters, reading, recitation and memorisation with steady guidance.',
      features: om
        ? ['Qubee Arabiffaa fi dubbisuu', 'Qaraatii Qur’aanaa', 'Shaakala hifzii', 'Sirreessa qaraatii']
        : ['Arabic letters and reading', 'Qur’an recitation practice', 'Memorisation support', 'Guided recitation feedback'],
    },
    {
      id: 'oromo-language',
      icon: Languages,
      title: om ? 'Afaan Oromoo' : 'Afaan Oromoo',
      category: om ? 'AFAAN FI AADAA' : 'LANGUAGE & IDENTITY',
      description: om
        ? 'Ijoolleen afaan isaanii dubbachuu, dubbisuu fi barreessuu akka cimsatan gargaaruu.'
        : 'Help children connect with their heritage while developing confidence in speaking, reading and writing Oromo.',
      features: om
        ? ['Dubbachuu fi dhaggeeffachuu', 'Dubbisuu fi barreessuu', 'Jechoota fi himoota', 'Aadaa fi seenaa']
        : ['Speaking and listening', 'Reading and writing', 'Vocabulary and sentences', 'Culture and storytelling'],
    },
    {
      id: 'islamic-studies',
      icon: Star,
      title: om ? 'Barnoota Islaamaa' : 'Islamic Studies & Adab',
      category: om ? 'IIMAANA FI AMALA' : 'FAITH & CHARACTER',
      description: om
        ? 'Bu’uura Islaamaa, ibaadaa, du’aa fi amala gaarii jireenya guyyaa guyyaa keessatti shaakaluu.'
        : 'Explore the foundations of Islam, worship, daily duas and good character in an age-appropriate way.',
      features: om
        ? ['Bu’uura Iimaanaa', 'Ibaadaa fi du’aa', 'Seenaa Nabiyyootaa', 'Kabaja maatii fi barsiisotaa']
        : ['Foundations of faith', 'Worship and daily duas', 'Stories of the Prophets', 'Respect, kindness and responsibility'],
    },
    {
      id: 'homework',
      icon: GraduationCap,
      title: om ? 'Deeggarsa Barnoota Manaa' : 'Homework & Learning Support',
      category: om ? 'GARGAARSA BARNOOTAA' : 'CONFIDENCE AT SCHOOL',
      description: om
        ? 'Ijoollee hojii manaa, dubbisuu fi dandeettii barnootaa keessatti deeggaruu.'
        : 'A supportive space for children to ask questions, strengthen core skills and grow as independent learners.',
      features: om
        ? ['Deeggarsa hojii manaa', 'Dubbisuu shaakaluu', 'Herrega bu’uuraa', 'Mala barachuu']
        : ['Homework guidance', 'Reading practice', 'Foundational numeracy', 'Study habits and confidence'],
    },
    {
      id: 'digital-skills',
      icon: Laptop,
      title: om ? 'Dandeettii Teeknooloojii' : 'Digital Skills',
      category: om ? 'BARNOOTA AMMAYYAA' : 'LEARNING FOR TODAY',
      description: om
        ? 'Meeshaalee dijitaalaa karaa nageenya qabuun fayyadamuu fi dandeettii bu’uuraa barachuu.'
        : 'Introduce practical technology skills and responsible, safe use of digital tools.',
      features: om
        ? ['Bu’uura kompiitaraa', 'Intarneetii fi imeelii', 'Nageenya dijitaalaa', 'Meeshaalee hojii']
        : ['Computer foundations', 'Internet and email basics', 'Online safety', 'Everyday productivity tools'],
    },
  ];

  const pillars = [
    {
      icon: BookOpen,
      title: om ? 'Barnoota bu’a qabeessa' : 'Meaningful learning',
      text: om ? 'Afaan, Qur’aana, amantii fi aadaa walitti fiduu.' : 'A thoughtful blend of language, Qur’an, faith and culture.',
    },
    {
      icon: HeartHandshake,
      title: om ? 'Naannoo simannaa qabu' : 'A welcoming community',
      text: om ? 'Ijoolleen akka ofitti amananii fi wal kabajan jajjabeessuu.' : 'A caring environment where children feel seen, included and encouraged.',
    },
    {
      icon: Users,
      title: om ? 'Maatii waliin hojjechuu' : 'Learning with families',
      text: om ? 'Maatii fi barsiisota gidduutti hariiroo cimaa ijaaruu.' : 'Parents and teachers working together to support each learner.',
    },
    {
      icon: ShieldCheck,
      title: om ? 'Amala gaarii fi nageenya' : 'Character and care',
      text: om ? 'Kabaja, amanamummaa, obsa fi itti gaafatamummaa guddisuu.' : 'Encouraging respect, honesty, patience and responsibility.',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main id="main-content" className="orc-school-page overflow-hidden">
        <section className="relative isolate min-h-[600px] flex items-center overflow-hidden bg-slate-950">
          <img
            src={schoolHero}
            alt={om ? 'Maatii fi ijoolleen Mana Barumsaa Sanbataa keenya' : 'Families and children at our Saturday School'}
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/90 via-slate-950/70 to-emerald-950/35" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent" />
          <div className="container mx-auto px-4 py-24 md:py-32">
            <div className="max-w-4xl text-white">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">
                <Sparkles className="h-4 w-4 text-amber-300" />
                {om ? 'Mana Barumsaa Sanbataa' : 'Oromo Resource Centre · Saturday School'}
              </div>
              <p className="mt-8 text-sm font-bold uppercase tracking-[0.24em] text-emerald-200">
                {om ? 'Afaan · Qur’aana · Amala · Aadaa' : 'Language · Qur’an · Character · Culture'}
              </p>
              <h1 className="mt-4 max-w-4xl text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl md:text-7xl">
                {om ? <>Afaan isaanii haa guddifnu.<br /><span className="text-amber-300">Egaa boruu haa ijaarru.</span></> : <>A place to belong.<br /><span className="text-amber-300">A foundation for life.</span></>}
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85 md:text-xl">
                {om
                  ? 'Ijoollee keenya Afaan Oromoo, Qur’aana, barnoota Islaamaa fi aadaa isaanii keessatti akka guddatan waliin haa deeggaru.'
                  : 'A joyful Saturday learning community where children strengthen their Oromo language, grow in Qur’an and Islamic learning, and build confidence, identity and character.'}
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/enrollment"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-400 px-7 py-4 font-extrabold text-slate-950 shadow-lg shadow-amber-950/20 transition hover:-translate-y-0.5 hover:bg-amber-300"
                >
                  {om ? 'Amma galmaa’i' : 'Enrol your child'} <ArrowRight className="h-5 w-5" />
                </Link>
                <a
                  href="#programs"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-7 py-4 font-bold text-white backdrop-blur transition hover:bg-white/20"
                >
                  {om ? 'Sagantaalee ilaali' : 'Explore our programs'} <ArrowRight className="h-5 w-5" />
                </a>
              </div>
              <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm font-medium text-white/80">
                <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-amber-300" />{om ? 'Sanbata, 9:00 AM – 3:00 PM' : 'Saturdays, 9:00 AM – 3:00 PM'}</span>
                <a
                  href={contact.location.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-white"
                >
                  <MapPin className="h-4 w-4 text-amber-300" />{contact.location.address}
                </a>
                <span className="inline-flex items-center gap-2"><Users className="h-4 w-4 text-amber-300" />{om ? 'Maatii fi ijoollee' : 'Children and families'}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-border bg-card">
          <div className="container mx-auto grid gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary"><Icon className="h-6 w-6" /></div>
                <div><h2 className="font-bold text-foreground">{title}</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p></div>
              </div>
            ))}
          </div>
        </section>

        <section id="programs" className="scroll-mt-24 bg-background py-20 md:py-28">
          <div className="container mx-auto px-4">
            <Reveal className="mx-auto mb-14 max-w-3xl text-center">
              <p className="mb-3 text-sm font-extrabold uppercase tracking-[0.22em] text-primary">{om ? 'Sagantaalee keenya' : 'What children can learn'}</p>
              <h2 className="text-3xl font-black tracking-tight text-foreground md:text-5xl">
                {om ? 'Barnoota jireenyaaf.' : 'Learning that lasts.'}
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
                {om ? 'Sagantaalee keenya ijoollee akka afaan isaanii beekan, amantii isaanii hubatan, fi hawaasa keessatti ofitti amanamoo ta’an gargaaru.' : 'Our programs bring together faith, language, culture and practical learning—helping children grow in knowledge and confidence.'}
              </p>
            </Reveal>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {programs.map((program, index) => {
                const Icon = program.icon;
                return (
                  <Reveal key={program.id} delayMs={(index % 3) * 90} className="h-full">
                    <article id={program.id} className="group relative flex h-full scroll-mt-28 flex-col overflow-hidden rounded-[1.75rem] border border-border bg-card p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl">
                      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-emerald-400 to-amber-400" />
                      <div className="flex items-start justify-between gap-4">
                        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary transition group-hover:scale-105"><Icon className="h-7 w-7" /></div>
                        <span className="rounded-full bg-muted px-3 py-1 text-xs font-extrabold tracking-wide text-muted-foreground">{String(index + 1).padStart(2, '0')}</span>
                      </div>
                      <p className="mt-7 text-[11px] font-extrabold tracking-[0.18em] text-primary">{program.category}</p>
                      <h3 className="mt-2 text-2xl font-extrabold text-foreground">{program.title}</h3>
                      <p className="mt-3 leading-relaxed text-muted-foreground">{program.description}</p>
                      <ul className="mt-6 space-y-3 border-t border-border pt-5">
                        {program.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-3 text-sm text-foreground/90">
                            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/10 text-emerald-700"><Check className="h-3.5 w-3.5" /></span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <Link to="/enrollment" className="mt-auto inline-flex items-center gap-2 pt-7 font-bold text-primary transition group-hover:gap-3">
                        {om ? 'Galmee irratti odeeffannoo' : 'Enquire about enrolment'} <ArrowRight className="h-4 w-4" />
                      </Link>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section className="bg-emerald-950 py-20 text-white md:py-24">
          <div className="container mx-auto grid items-center gap-12 px-4 lg:grid-cols-[0.9fr_1.1fr]">
            <Reveal>
              <p className="text-sm font-extrabold uppercase tracking-[0.22em] text-amber-300">{om ? 'Maalif mana barumsaa keenya?' : 'Why families choose our school'}</p>
              <h2 className="mt-4 text-3xl font-black leading-tight md:text-5xl">{om ? 'Ijoollee keenya waliin guddisna.' : 'More than a class. A community.'}</h2>
              <p className="mt-5 text-lg leading-relaxed text-white/75">
                {om ? 'Barnoonni gaariin beekumsa qofa miti. Eenyummaa, amala, walitti dhufeenya fi jaalala barachuu ijaara.' : 'Great learning is about more than lessons. It is about belonging, positive role models, cultural connection and the confidence to keep learning.'}
              </p>
              <Link to="/enrollment" className="mt-8 inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3.5 font-extrabold text-emerald-950 transition hover:bg-amber-300">
                {om ? 'Maatii keenya ta’aa' : 'Join our school community'} <ArrowRight className="h-5 w-5" />
              </Link>
            </Reveal>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { icon: Languages, title: om ? 'Eenyummaa' : 'Identity', text: om ? 'Afaan Oromoo fi aadaa dhaloota itti aanuuf dabarsuu.' : 'Keeping language and heritage alive for the next generation.' },
                { icon: BookOpenCheck, title: om ? 'Bu’uura cimaa' : 'Strong foundations', text: om ? 'Qur’aana, dubbisuu fi barnoota bu’uuraa cimsuu.' : 'Building steady skills through practice and encouragement.' },
                { icon: HeartHandshake, title: om ? 'Wal kabajuu' : 'Good character', text: om ? 'Kabaja, gaarummaa fi itti gaafatamummaa guddisuu.' : 'Practising kindness, respect and responsibility.' },
                { icon: Compass, title: om ? 'Karaa fuulduraa' : 'Future confidence', text: om ? 'Ijoollee akka kaayyoo isaanii hordofan jajjabeessuu.' : 'Helping young learners become curious and confident.' },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-3xl border border-white/10 bg-white/[0.07] p-6 backdrop-blur">
                  <Icon className="h-7 w-7 text-amber-300" />
                  <h3 className="mt-4 text-xl font-extrabold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-muted/40 py-20 md:py-24">
          <div className="container mx-auto px-4">
            <Reveal className="mx-auto max-w-3xl text-center">
              <p className="text-sm font-extrabold uppercase tracking-[0.22em] text-primary">{om ? 'Akkaataa itti jalqabdan' : 'Getting started'}</p>
              <h2 className="mt-3 text-3xl font-black text-foreground md:text-5xl">{om ? 'Tarkaanfii sadii salphaa.' : 'Three simple steps.'}</h2>
              <p className="mt-4 text-lg text-muted-foreground">{om ? 'Ijoollee keessaniif imala barnootaa jalqabsiisuuf.' : 'We make it easy to take the first step toward joining our learning community.'}</p>
            </Reveal>
            <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-3">
              {[
                { n: '01', title: om ? 'Sagantaa ilaalaa' : 'Explore the programs', text: om ? 'Barnoota ijoollee keessaniif mijatu filadhaa.' : 'Find the learning areas that interest your child.' },
                { n: '02', title: om ? 'Unka guutaa' : 'Send an enquiry', text: om ? 'Unka galmee guutuun odeeffannoo nuuf ergaa.' : 'Complete the enrolment form so our team can follow up.' },
                { n: '03', title: om ? 'Nu waliin jalqabaa' : 'Hear from our team', text: om ? 'Odeeffannoo yeroo fi bakka barnootaa mirkaneeffadhaa.' : 'Our team can confirm current class arrangements and next steps.' },
              ].map((step) => (
                <div key={step.n} className="rounded-3xl border border-border bg-card p-7 shadow-sm">
                  <span className="text-sm font-black tracking-[0.2em] text-primary">{step.n}</span>
                  <h3 className="mt-4 text-xl font-extrabold text-foreground">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-20 md:py-24">
          <div className="container mx-auto">
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-emerald-700 to-emerald-950 px-6 py-14 text-center text-white shadow-2xl md:px-12 md:py-20">
              <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-[40px] border-white/5" />
              <div className="pointer-events-none absolute -bottom-24 -left-12 h-64 w-64 rounded-full border-[35px] border-white/5" />
              <div className="relative mx-auto max-w-3xl">
                <GraduationCap className="mx-auto h-14 w-14 text-amber-300" />
                <h2 className="mt-5 text-3xl font-black md:text-5xl">{om ? 'Imala barnootaa isaanii har’a jalqabaa.' : 'Give your child a place to grow.'}</h2>
                <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-white/80">
                  {om ? 'Gaaffii qabduu? Unka galmee ergaa; gareen keenya tarkaanfii itti aanu irratti isin qunnama.' : 'Interested in joining? Send an enrolment enquiry and our team can help you with the next steps and current class details.'}
                </p>
                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link to="/enrollment" className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-400 px-8 py-4 font-extrabold text-slate-950 transition hover:bg-amber-300">
                    {om ? 'Galmaa’i' : 'Start enrolment'} <ArrowRight className="h-5 w-5" />
                  </Link>
                  <Link to="/#contact" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/35 bg-white/10 px-8 py-4 font-bold text-white transition hover:bg-white/20">
                    {om ? 'Nu qunnamaa' : 'Contact the centre'}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default School;
