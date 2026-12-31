import { MapPinned, Handshake, ShieldCheck } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { useLanguage } from '../../context/LanguageContext';

const USP_ICONS = [MapPinned, Handshake, ShieldCheck];

export default function USPCards() {
  const { t } = useLanguage();

  return (
    <section className="py-16 lg:py-20">
      <div className="container-app">
        <SectionHeading
          eyebrow={t.usp.eyebrow}
          title={t.usp.heading}
          subtitle={t.usp.subheading}
          align="center"
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {t.usp.items.map((item, idx) => {
            const Icon = USP_ICONS[idx];
            return (
              <div
                key={item.title}
                className="flex flex-col rounded-2xl border border-[#E2E9F0] bg-white p-7 shadow-soft transition duration-200 hover:-translate-y-1 hover:border-[#14A38B]/40 hover:shadow-card"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F6F3] text-[#14A38B]">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-extrabold text-[#0B2A44]">
                  {item.title}
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
                <div className="mt-5 border-t border-[#EDF2F7] pt-3.5">
                  <span className="inline-flex items-center rounded-full bg-[#F5F8FA] px-3 py-1 text-xs font-semibold text-[#0B2A44]">
                    {item.tag}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
