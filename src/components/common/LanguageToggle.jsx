import { Languages } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function LanguageToggle({ className = '' }) {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      className={`inline-flex items-center rounded-xl border border-[#D4DFE8] bg-[#F5F8FA] p-0.5 text-xs font-semibold ${className}`}
      role="group"
      aria-label="Language switcher"
    >
      <span className="hidden pl-2 pr-1 text-slate-500 sm:inline-flex" aria-hidden="true">
        <Languages className="h-3.5 w-3.5" />
      </span>
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
        className={`rounded-lg px-2.5 py-1.5 transition ${
          language === 'en'
            ? 'bg-[#0B2A44] text-white shadow-sm'
            : 'text-[#0B2A44] hover:bg-white'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage('hi')}
        aria-pressed={language === 'hi'}
        className={`rounded-lg px-2.5 py-1.5 transition ${
          language === 'hi'
            ? 'bg-[#0B2A44] text-white shadow-sm'
            : 'text-[#0B2A44] hover:bg-white'
        }`}
      >
        हिंदी
      </button>
    </div>
  );
}
