import { Search, PlusCircle, MapPin, ShieldCheck, Building2 } from 'lucide-react';
import Button from '../common/Button';
import SearchBar from './SearchBar';
import heroRoom from '../../assets/images/hero-room.jpg';
import { useLanguage } from '../../context/LanguageContext';

export default function HeroSection() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#0B2A44] via-[#0E3352] to-[#0B2A44] pb-16 pt-12 text-white lg:pb-20 lg:pt-16">
      {/* Subtle decorative radial glow */}
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#14A38B]/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-[#14A38B]/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-app relative">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Content */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#14A38B]/40 bg-[#14A38B]/15 px-3.5 py-1.5 text-xs font-semibold text-[#6EE7D4]">
              <MapPin className="h-3.5 w-3.5" />
              {t.hero.eyebrow}
            </div>

            <h1 className="mt-5 text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
              {t.hero.heading}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {t.hero.subheading}
            </p>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Button to="/find-room" variant="primary" size="lg">
                <Search className="h-5 w-5" />
                {t.hero.ctaFind}
              </Button>
              <Button to="/rent-your-room" variant="outlineWhite" size="lg">
                <PlusCircle className="h-5 w-5" />
                {t.hero.ctaRent}
              </Button>
            </div>

            {/* Honest Scope Highlights (NO fake metrics) */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-slate-300 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#14A38B]" />
                {t.hero.trust1}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-[#14A38B]" />
                {t.hero.trust2}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#14A38B]" />
                {t.hero.trust3}
              </span>
            </div>
          </div>

          {/* Right Visual Showcase */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/5 p-2 shadow-elevated backdrop-blur-sm">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                  <img
                    src={heroRoom}
                    alt="Modern bright furnished room interior preview for APNA DERA Patna"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B2A44]/90 via-[#0B2A44]/40 to-transparent p-4 pt-12">
                    <span className="inline-block rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0B2A44]">
                      {t.hero.previewCardLabel}
                    </span>
                    <p className="mt-1.5 text-sm font-bold text-white sm:text-base">
                      {t.hero.previewCardTitle}
                    </p>
                    <p className="text-xs text-slate-200">{t.hero.previewCardSub}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Functional Patna Room Search Bar */}
        <div className="mt-10 lg:mt-12">
          <SearchBar />
        </div>
      </div>
    </section>
  );
}
