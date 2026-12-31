import { MapPinned, Handshake, ShieldCheck, CheckCircle2, Clock } from 'lucide-react';
import SectionHeading from '../components/common/SectionHeading';
import Button from '../components/common/Button';
import { useLanguage } from '../context/LanguageContext';

export default function AboutPage() {
  const { language } = useLanguage();

  return (
    <div className="py-12 lg:py-16">
      <div className="container-app max-w-5xl space-y-14">
        {/* Intro */}
        <section className="text-center">
          <SectionHeading
            eyebrow={language === 'hi' ? 'हमारे बारे में' : 'About APNA DERA'}
            title={
              language === 'hi'
                ? 'पटना के लिए एक साफ और समर्पित रूम रेंटल प्लेटफ़ॉर्म।'
                : 'Built strictly for finding and renting rooms in Patna.'
            }
            subtitle={
              language === 'hi'
                ? 'APNA DERA का उद्देश्य छात्रों, कामकाजी लोगों और परिवारों के लिए कमरा खोजने का अनुभव सरल, भरोसेमंद और बिना किसी बाज़ार-भीड़ के बनाना है।'
                : 'APNA DERA removes unnecessary buy/sell marketplace clutter so students, working professionals, and families in Patna can focus purely on room rentals.'
            }
            align="center"
          />
        </section>

        {/* Three Pillars */}
        <section className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: MapPinned,
              title: 'Location-Based Room Discovery',
              desc: 'Focused initially on key Patna localities including Boring Road, Kankarbagh, Bailey Road, Rajendra Nagar, and Patliputra Colony.',
            },
            {
              icon: Handshake,
              title: 'Direct Owner Connection',
              desc: 'Architected to connect genuine room seekers directly with property owners without distracting ads or unrelated products.',
            },
            {
              icon: ShieldCheck,
              title: 'Admin-Approved Listings',
              desc: 'Every live rental submitted in future phases will be reviewed before appearing on the platform to improve listing quality.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-[#E2E9F0] bg-white p-6 shadow-soft">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6F6F3] text-[#14A38B]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-extrabold text-[#0B2A44]">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
            </div>
          ))}
        </section>

        {/* Transparent Development Status */}
        <section className="rounded-3xl border border-[#E2E9F0] bg-white p-7 shadow-soft sm:p-10">
          <h2 className="text-2xl font-extrabold text-[#0B2A44]">
            {language === 'hi' ? 'पारदर्शी डेवलपमेंट स्थिति' : 'Transparent Development Roadmap'}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {language === 'hi'
              ? 'हम केवल वही सुविधाएँ सक्रिय बताते हैं जो वास्तव में बन चुकी हैं।'
              : 'We are honest about what is live in Step 01 and what comes in future development steps.'}
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-[#E6F6F3]/70 p-5">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#0B2A44]">
                <CheckCircle2 className="h-4 w-4 text-[#14A38B]" />
                {language === 'hi' ? 'Step 01 में तैयार (वेबसाइट फाउंडेशन)' : 'Ready in Step 01 (Website Foundation)'}
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                <li>• Responsive homepage, navbar, footer & brand UI</li>
                <li>• Patna locality search & filterable demo listings</li>
                <li>• Room detail views & owner listing draft preview</li>
                <li>• English / Hindi language toggle</li>
                <li>• Auth & Admin Login frontend templates</li>
              </ul>
            </div>

            <div className="rounded-2xl bg-[#F5F8FA] p-5">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#0B2A44]">
                <Clock className="h-4 w-4 text-[#0B2A44]" />
                {language === 'hi' ? 'आगामी चरणों में योजनाबद्ध' : 'Planned for Upcoming Steps'}
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                <li>• Live backend database & real image uploads</li>
                <li>• Secure authentication & OTP verification</li>
                <li>• Admin approval dashboard & moderation queue</li>
                <li>• Direct owner chat & contact release flow</li>
                <li>• Interactive GPS / map discovery</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/find-room" variant="primary">
              {language === 'hi' ? 'डेमो कमरे देखें' : 'Browse Demo Rooms'}
            </Button>
            <Button to="/contact" variant="secondary">
              {language === 'hi' ? 'संपर्क करें' : 'Contact Us'}
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
