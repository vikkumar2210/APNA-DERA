import { useState } from 'react';
import { Search, FileCheck2, MessageSquareText, PlusCircle, ShieldCheck, Users } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { useLanguage } from '../../context/LanguageContext';

const SEEKER_ICONS = [Search, FileCheck2, MessageSquareText];
const OWNER_ICONS = [PlusCircle, ShieldCheck, Users];

export default function HowItWorks() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('seeker');

  const steps = activeTab === 'seeker' ? t.howItWorks.seekerSteps : t.howItWorks.ownerSteps;
  const icons = activeTab === 'seeker' ? SEEKER_ICONS : OWNER_ICONS;

  return (
    <section className="py-16 lg:py-20">
      <div className="container-app">
        <SectionHeading
          eyebrow={t.howItWorks.eyebrow}
          title={t.howItWorks.heading}
          subtitle={t.howItWorks.subheading}
          align="center"
        />

        {/* Role Switcher */}
        <div className="mt-8 flex justify-center">
          <div className="inline-flex rounded-2xl border border-[#DCE6EE] bg-white p-1.5 shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab('seeker')}
              className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                activeTab === 'seeker'
                  ? 'bg-[#0B2A44] text-white shadow-sm'
                  : 'text-[#0B2A44] hover:bg-[#F5F8FA]'
              }`}
            >
              {t.howItWorks.tabSeeker}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('owner')}
              className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                activeTab === 'owner'
                  ? 'bg-[#14A38B] text-white shadow-sm'
                  : 'text-[#0B2A44] hover:bg-[#F5F8FA]'
              }`}
            >
              {t.howItWorks.tabOwner}
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((item, idx) => {
            const Icon = icons[idx];
            return (
              <div
                key={item.step}
                className="relative flex flex-col rounded-2xl border border-[#E2E9F0] bg-white p-7 shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                      activeTab === 'seeker'
                        ? 'bg-[#0B2A44]/10 text-[#0B2A44]'
                        : 'bg-[#E6F6F3] text-[#14A38B]'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-3xl font-extrabold text-slate-200">{item.step}</span>
                </div>

                <h3 className="mt-5 text-lg font-extrabold text-[#0B2A44]">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
