import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { PATNA_LOCALITIES } from '../../data/localities';
import { useLanguage } from '../../context/LanguageContext';

export default function PopularLocalities() {
  const { language, t } = useLanguage();

  return (
    <section className="border-y border-[#E2E9F0] bg-white py-16 lg:py-20">
      <div className="container-app">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow={t.localities.eyebrow}
            title={t.localities.heading}
            subtitle={t.localities.subheading}
          />
          <Link
            to="/find-room"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-[#14A38B] transition hover:text-[#0B2A44]"
          >
            {t.localities.viewAll}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PATNA_LOCALITIES.map((loc) => (
            <Link
              key={loc.id}
              to={`/find-room?locality=${encodeURIComponent(loc.name)}`}
              className="group flex flex-col rounded-2xl border border-[#E2E9F0] bg-[#F5F8FA] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#14A38B] hover:bg-white hover:shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#14A38B] shadow-sm transition group-hover:bg-[#14A38B] group-hover:text-white">
                  <MapPin className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 shadow-sm">
                  {language === 'hi' ? loc.tagHi : loc.tag}
                </span>
              </div>

              <h3 className="mt-4 text-base font-extrabold text-[#0B2A44] group-hover:text-[#14A38B]">
                {language === 'hi' ? loc.nameHi : loc.name}
              </h3>
              <p className="mt-0.5 text-xs font-medium text-slate-500">
                {language === 'hi' ? loc.landmarkHi : loc.landmark}
              </p>
              <p className="mt-2.5 flex-1 text-xs leading-relaxed text-slate-600">
                {language === 'hi' ? loc.descriptionHi : loc.description}
              </p>

              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0B2A44] transition group-hover:text-[#14A38B]">
                {t.localities.viewRooms}
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
