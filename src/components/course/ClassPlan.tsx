import { ArrowRight, BookHeart, Home, ListChecks, Presentation, Printer, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CLASSES, CLASS_SHAPE, PARTS } from '@/content/course-plan';
import { printChart, printClassPlan } from '@/lib/course/print';
import { StarMedal } from './CourseArt';
import { CoursePanel } from './CoursePanel';
import type { Place } from './CourseHome';

// For teachers only: the January workshop, class by class.

const ROWS = [
  { key: 'teach', label: 'Teach', icon: Presentation },
  { key: 'memorise', label: 'Learn by heart', icon: BookHeart },
  { key: 'together', label: 'Do together', icon: Users },
  { key: 'home', label: 'At home', icon: Home },
] as const;

const ClassPlan = ({ onOpen }: { onOpen: (to: Place) => void }) => (
  <CoursePanel title="Class plan for the workshop" above={`For teachers: ${CLASSES.length} classes in 4 parts`}>
    <div className="space-y-6 p-5 md:p-8">
      <p className="text-slate-800">From 25 December to 20 January, at 5 to 6 days a week, you have about 20 to 23 classes. This plan uses {CLASSES.length}. Use any spare days to repeat a hard class or to teach the extra topic.</p>
      <div className="flex flex-wrap gap-3">
        <Button className="rounded-full bg-emerald-700 hover:bg-emerald-800" onClick={printClassPlan}><Printer className="mr-2 h-4 w-4" />Print the class plan</Button>
        <Button variant="outline" className="rounded-full" onClick={() => printChart()}><Printer className="mr-2 h-4 w-4" />Print the students’ memorising chart</Button>
      </div>
      <section aria-label="Every class" className="rounded-3xl bg-emerald-50 p-4">
        <h3 className="flex items-center gap-2 font-extrabold text-emerald-950"><ListChecks className="h-5 w-5" />Every class has the same shape</h3>
        <ol className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">{CLASS_SHAPE.map((s, i) => <li key={s} className="flex gap-2 text-slate-800"><b className="text-emerald-800">{i + 1}.</b>{s}</li>)}</ol>
      </section>
      {PARTS.map((part) => (
        <section key={part.number} aria-label={`Part ${part.number}`} className="space-y-2">
          <h3 className="flex items-center gap-3 font-marcellus text-2xl text-emerald-950"><StarMedal size="h-11 w-11"><b>{part.number}</b></StarMedal>{part.title}</h3>
          <div className="divide-y-2 divide-amber-100 rounded-3xl border-2 border-amber-200 bg-white">
            {CLASSES.map((c, i) => c.part === part.number && (
              <details key={c.title} className="group">
                <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 font-bold text-slate-900 hover:bg-amber-50 [&::-webkit-details-marker]:hidden">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-800 text-sm text-white">{i + 1}</span>
                  <span className="flex-1">{c.title}</span>
                  <ArrowRight aria-hidden className="h-5 w-5 text-emerald-700 transition group-open:rotate-90" />
                </summary>
                <div className="space-y-3 px-4 pb-4 pt-2 sm:pl-16">
                  <dl className="space-y-2">
                    {ROWS.map(({ key, label, icon: Icon }) => (
                      <div key={key} className="flex gap-2"><Icon aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" /><div><dt className="text-sm font-extrabold text-emerald-900">{label}</dt><dd className="text-slate-800">{c[key]}</dd></div></div>
                    ))}
                  </dl>
                  <Button size="sm" className="rounded-full" onClick={() => onOpen(c.open)}>Open it in the course<ArrowRight className="ml-1.5 h-4 w-4" /></Button>
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}
    </div>
  </CoursePanel>
);

export default ClassPlan;
