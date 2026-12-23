const ORC_LOGO = '/lovable-uploads/b99f89fa-f302-4d77-8775-fb2f5e6a9ec1.png';

/** The centre's own logo in a cream circle, for the night-sky bands. */
export const OrcBadge = ({ size = 'md' }: { size?: 'md' | 'lg' }) => (
  <span className={`inline-flex items-center justify-center rounded-full bg-[#fffdf6] shadow-lg ring-4 ring-[#f2c46d]/60 ${size === 'lg' ? 'w-24 h-24' : 'w-16 h-16'}`}>
    <img src={ORC_LOGO} alt="Oromo Resource Centre" className={size === 'lg' ? 'w-[4.5rem] h-[4.5rem] object-contain' : 'w-12 h-12 object-contain'} />
  </span>
);
