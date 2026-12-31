import { useLanguage } from '@/contexts/LanguageContext';

const LANGUAGES = [['en', 'English'], ['om', 'Oromo']] as const;

/** English or Afaan Oromo, for a page that has both. It is the same choice as the one at the top of the site. */
const LanguageSwitch = () => {
  const { language, setLanguage } = useLanguage();
  return (
    <div role="group" aria-label="Language" className="inline-flex rounded-full bg-white p-1 text-sm font-bold text-emerald-900 shadow">
      {LANGUAGES.map(([id, name]) => (
        <button key={id} type="button" aria-pressed={language === id} onClick={() => setLanguage(id)} className={`rounded-full px-3.5 py-1.5 transition ${language === id ? 'bg-emerald-800 text-white' : 'hover:bg-emerald-50'}`}>{name}</button>
      ))}
    </div>
  );
};

export default LanguageSwitch;
