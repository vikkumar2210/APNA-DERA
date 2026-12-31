import { PlusCircle, Search } from 'lucide-react';
import HeroSection from '../components/home/HeroSection';
import USPCards from '../components/home/USPCards';
import PopularLocalities from '../components/home/PopularLocalities';
import HowItWorks from '../components/home/HowItWorks';
import RecentlyAddedRooms from '../components/home/RecentlyAddedRooms';
import FAQSection from '../components/home/FAQSection';
import Button from '../components/common/Button';
import { useLanguage } from '../context/LanguageContext';

export default function HomePage() {
  const { language } = useLanguage();

  return (
    <>
      <HeroSection />
      <USPCards />
      <PopularLocalities />
      <HowItWorks />
      <RecentlyAddedRooms />
      <FAQSection />

      {/* Final Call-to-Action Strip */}
      <section className="pb-16 lg:pb-20">
        <div className="container-app">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0B2A44] to-[#133D61] px-6 py-12 text-center text-white shadow-elevated sm:px-12 lg:py-16">
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#14A38B]/20 blur-2xl"
              aria-hidden="true"
            />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
                {language === 'hi'
                  ? 'पटना में कमरा खोजना या किराये पर देना अब और आसान।'
                  : 'Ready to find or list a room in Patna?'}
              </h2>
              <p className="mt-3 text-sm text-slate-200 sm:text-base">
                {language === 'hi'
                  ? 'Step 01 प्रीव्यू में डेमो रूम ब्राउज़ करें या अपना रूम लिस्टिंग ड्राफ्ट फ़ॉर्म आज़माएँ।'
                  : 'Explore our Step 01 demo listings or try the owner room submission form preview.'}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <Button to="/find-room" variant="primary" size="lg">
                  <Search className="h-5 w-5" />
                  {language === 'hi' ? 'कमरा खोजें' : 'Find a Room'}
                </Button>
                <Button to="/rent-your-room" variant="outlineWhite" size="lg">
                  <PlusCircle className="h-5 w-5" />
                  {language === 'hi' ? 'कमरा किराये पर दें' : 'Rent Your Room'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
