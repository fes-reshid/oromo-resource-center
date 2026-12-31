import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Headphones } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { PostureMark, StarMedal } from '@/components/course/CourseArt';
import { CoursePanel } from '@/components/course/CoursePanel';
import { ArabicLine, Words } from '@/components/course/Ayah';
import { Listen as ListenButton, ListenAll, Reading, Watch } from '@/components/course/Listen';
import { CONDITIONS_VIDEO, type MatnLine } from '@/content/course-topics';
import { DUAS_ID, LISTEN_PARTS, VIDEO_ID, type ListenPart } from '@/content/listen';
import { DUAS, PLACES, type Dua } from '@/content/salah-duas';

// Anyone can open this page: it holds the words of the salah, and nothing about any student.

const SALAH = LISTEN_PARTS.slice(1).flatMap((p) => p.lines); // without the du‘as of wudu

const Lines = ({ id, lines, source }: { id: string; lines: MatnLine[]; source?: string }) => (
  <div className="p-4 md:p-6">
    <ListenAll id={id} lines={lines} />
    <div className="divide-y-2 divide-amber-100">
      {lines.map((line) => (
        <Reading key={line.audio ?? line.ar} line={line} className="flex items-center gap-3 py-4">
          {lines.length > 1 && <ListenButton small line={line} />}
          <div className="min-w-0 flex-1 space-y-1 text-center">
            {line.times && <p><span className="rounded-full bg-amber-400 px-3 py-1 text-sm font-extrabold text-amber-950">Say it {line.times} times</span></p>}
            <ArabicLine line={line} tap />
            <p className="italic text-slate-600"><Words line={line} of="tr" /></p>
            <p className="text-slate-900"><Words line={line} of="en" /></p>
            {!source && <p className="text-xs text-slate-600">{line.source}</p>}
            {lines.length === 1 && (line.audio ? <div className="pt-3"><ListenButton line={line} /></div> : <p className="pt-2 text-sm font-semibold text-amber-800">This one has no recording yet. Ask your teacher to say it with you.</p>)}
          </div>
        </Reading>
      ))}
    </div>
    {source && <p className="pt-2 text-center text-xs text-slate-600">{source}</p>}
  </div>
);

const Part = ({ part: { id, title, when, lines } }: { part: ListenPart }) => <CoursePanel title={title} above={when}><Lines id={id} lines={lines} /></CoursePanel>;

/** One of the other du‘as. It opens when it is tapped, and the one from a printed paper is open from the start. */
const DuaRow = ({ dua, wanted }: { dua: Dua; wanted: boolean }) => {
  const [open, setOpen] = useState(wanted);
  useEffect(() => { if (wanted) setOpen(true); }, [wanted]);
  return (
    <li id={dua.id} className={`scroll-mt-24 overflow-hidden rounded-2xl border-[3px] bg-white ${wanted ? 'border-amber-400' : 'border-emerald-100'}`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-emerald-50">
        <span className="min-w-0 flex-1"><span className="block text-lg font-bold leading-tight text-slate-900">{dua.title}</span><span dir="rtl" lang="ar" className="block truncate text-right font-arabic text-xl leading-[1.9] text-emerald-800">{dua.lines[0].ar}</span></span>
        <ChevronDown aria-hidden className={`h-6 w-6 shrink-0 text-amber-600 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="border-t-2 border-amber-100">
          <Lines id={dua.id} lines={dua.lines} source={dua.lines[0].source} />
          {dua.note && <p className="mx-4 mb-4 rounded-2xl bg-sky-50 px-4 py-3 text-sky-950">{dua.note}</p>}
        </div>
      )}
    </li>
  );
};

const Listen = () => {
  const { hash } = useLocation();
  const wanted = hash.slice(1);

  useEffect(() => {
    document.title = 'Listen and learn: the words of salah | Oromo Resource Centre Inc';
  }, []);

  // The page is built after the browser has looked for the address’s #part, so go to it here.
  // Letters that arrive a moment later move everything down: then go again, until the reader moves the page.
  useEffect(() => {
    if (!wanted) return;
    const go = () => document.getElementById(wanted)?.scrollIntoView({ behavior: 'instant' });
    const moved = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    const leave = () => {
      document.fonts?.removeEventListener('loadingdone', go);
      moved.forEach((e) => window.removeEventListener(e, leave));
    };
    go();
    document.fonts?.addEventListener('loadingdone', go);
    moved.forEach((e) => window.addEventListener(e, leave, { passive: true }));
    return leave;
  }, [wanted]);

  const glow = (id: string) => `rounded-[1.6rem] ${id === wanted ? 'ring-4 ring-amber-400 ring-offset-4 ring-offset-emerald-50' : ''}`;

  return (
    <div className="min-h-screen bg-emerald-50">
      <Header />
      <main id="main-content" className="mx-auto max-w-3xl space-y-8 px-4 py-8 md:py-12">
        <section className="overflow-hidden rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] shadow-xl">
          <header className="relative bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 px-5 py-8 text-center text-white">
            <span aria-hidden className="orc-pattern absolute inset-0" />
            <div className="relative">
              <StarMedal size="h-20 w-20 mx-auto"><Headphones className="h-7 w-7" /></StarMedal>
              <h1 className="mt-3 font-marcellus text-4xl md:text-5xl">Listen and learn</h1>
              <p className="mt-1 text-lg text-amber-100">Every word of the salah, from wudu to the salam</p>
            </div>
          </header>
          <div className="space-y-5 p-5 text-center md:p-8">
            <p className="text-lg text-slate-800">Tap the speaker beside a line to hear it, then say it yourself. Or hear the whole salah, from the takbir on:</p>
            <ListenAll id="whole-salah" lines={SALAH} />
            <nav aria-label="Go to a part" className="flex flex-wrap justify-center gap-2 border-t-2 border-amber-100 pt-5">
              {[{ id: VIDEO_ID, title: 'Video: the 9 conditions' }, ...LISTEN_PARTS, { id: DUAS_ID, title: `${DUAS.length} more du‘as` }].map(({ id, title }) => (
                <a key={id} href={`#${id}`} className="rounded-full border-2 border-emerald-200 bg-white px-4 py-2 text-sm font-bold text-emerald-900 transition hover:border-emerald-400">{title}</a>
              ))}
            </nav>
          </div>
        </section>

        <section id={VIDEO_ID} aria-label="Video" className={glow(VIDEO_ID)}>
          <CoursePanel title={CONDITIONS_VIDEO.title} above="What must be ready before we pray">
            <div className="space-y-4 p-4 md:p-6">
              <p className="text-center text-lg text-slate-800">Watch it together, and say each name out loud.</p>
              <Watch video={CONDITIONS_VIDEO} />
            </div>
          </CoursePanel>
        </section>

        {LISTEN_PARTS.map((part) => <section key={part.id} id={part.id} aria-label={part.title} className={glow(part.id)}><Part part={part} /></section>)}

        <section id={DUAS_ID} aria-label="More du‘as of the salah" className={glow(DUAS_ID)}>
          <CoursePanel title="More du‘as of the salah" above="From the opening takbir until after the salam">
            <div className="space-y-6 p-4 md:p-6">
              <p className="text-center text-lg text-slate-800">The Prophet ﷺ taught us these too. You do not have to know them all. Tap one to hear it.</p>
              {PLACES.filter((p) => DUAS.some((d) => d.place === p.id)).map((p) => (
                <section key={p.id} aria-label={p.title} className="space-y-3">
                  <h3 className="flex items-center gap-3 font-marcellus text-2xl text-emerald-950"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-100"><PostureMark posture={p.posture} className="h-6 w-6" /></span>{p.title}</h3>
                  <ul className="space-y-2.5">{DUAS.filter((d) => d.place === p.id).map((d) => <DuaRow key={d.id} dua={d} wanted={d.id === wanted} />)}</ul>
                </section>
              ))}
            </div>
          </CoursePanel>
        </section>

        <section className="space-y-4 rounded-[1.6rem] border-[3px] border-amber-300 bg-[#fffdf6] p-6 text-center shadow-xl">
          <h2 className="font-marcellus text-2xl text-emerald-950 md:text-3xl">Learn it by heart with games and stars</h2>
          <p className="text-slate-800">Students of the January workshop have their own Salah Course.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" className="rounded-full bg-emerald-700 hover:bg-emerald-800" asChild><Link to="/students?next=course">Student sign-in<ArrowRight className="ml-2 h-5 w-5" /></Link></Button>
            <Button size="lg" variant="outline" className="rounded-full" asChild><Link to="/parents">For parents</Link></Button>
          </div>
        </section>
        <p className="text-center text-sm text-slate-700">The du‘as are from Hisnul Muslim. Al-Fatihah, al-Ikhlas, al-Falaq, an-Nas and Ayat al-Kursi are read by Shaykh Abdul Rashid Ali Sufi (Hafs from ‘Asim, mp3quran.net), and their meanings are from Saheeh International. Say each line to your teacher too, so they can check how you say it.</p>
      </main>
      <Footer />
    </div>
  );
};

export default Listen;
