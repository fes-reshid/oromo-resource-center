import type { ReactNode } from 'react';
import { GraduationCap } from 'lucide-react';

const HERO_PHOTO = '/lovable-uploads/gallery-1.jpg'; // real ORC photo, same as the enrollment page

/** The green photo banner used across oromorc.org, sized for the student portal pages. */
const PortalHero = ({ title, subtitle, compact = false, children }: { title: string; subtitle?: string; compact?: boolean; children?: ReactNode }) => (
  <section className={`relative overflow-hidden ${compact ? 'h-52 md:h-56' : 'h-72 md:h-80'}`}>
    <img src={HERO_PHOTO} alt="" className="w-full h-full object-cover" />
    <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-deep-forest/80" />
    <div className="absolute inset-0 flex items-center justify-center px-4">
      <div className="text-center text-primary-foreground">
        <GraduationCap className={`${compact ? 'h-10 w-10 mb-2' : 'h-14 w-14 mb-4'} mx-auto`} />
        <h1 className={`${compact ? 'text-3xl md:text-4xl' : 'text-4xl md:text-6xl'} font-bold mb-3`}>{title}</h1>
        {subtitle && <p className="text-lg md:text-xl max-w-2xl mx-auto opacity-95">{subtitle}</p>}
        {children}
      </div>
    </div>
  </section>
);

export default PortalHero;
