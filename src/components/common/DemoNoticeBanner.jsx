import { Info } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function DemoNoticeBanner({ message, badge, compact = false, className = '' }) {
  const { t } = useLanguage();
  const displayBadge = badge || t.demoBanner.badge;
  const displayText = message || t.demoBanner.text;

  if (compact) {
    return (
      <div
        className={`flex items-start gap-2.5 rounded-xl border border-[#14A38B]/25 bg-[#E6F6F3] px-4 py-3 text-xs leading-relaxed text-[#0B2A44] sm:text-sm ${className}`}
        role="status"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#14A38B]" />
        <p>
          <span className="mr-1.5 font-bold text-[#0B2A44]">{displayBadge}:</span>
          {displayText}
        </p>
      </div>
    );
  }

  return (
    <div className={`border-b border-white/10 bg-[#071D30] text-slate-200 ${className}`}>
      <div className="container-app flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center text-xs">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#14A38B]/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#5EEAD4]">
          <Info className="h-3 w-3" />
          {displayBadge}
        </span>
        <span className="text-slate-300">{displayText}</span>
      </div>
    </div>
  );
}
