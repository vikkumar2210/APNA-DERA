import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { FAQS } from '../../data/faqs';
import { useLanguage } from '../../context/LanguageContext';

export default function FAQSection() {
  const { language, t } = useLanguage();
  const [openId, setOpenId] = useState(FAQS[0].id);

  const toggle = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="py-16 lg:py-20">
      <div className="container-app max-w-4xl">
        <SectionHeading
          eyebrow={t.faq.eyebrow}
          title={t.faq.heading}
          subtitle={t.faq.subheading}
          align="center"
        />

        <div className="mt-10 space-y-3">
          {FAQS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={`overflow-hidden rounded-2xl border bg-white transition ${
                  isOpen
                    ? 'border-[#14A38B]/50 shadow-soft'
                    : 'border-[#E2E9F0] hover:border-[#CBD6E2]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggle(item.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                >
                  <span className="text-sm font-bold text-[#0B2A44] sm:text-base">
                    {language === 'hi' ? item.questionHi : item.question}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#14A38B] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#EDF2F7] px-5 pb-5 pt-3 text-sm leading-relaxed text-slate-600 sm:px-6">
                    {language === 'hi' ? item.answerHi : item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
