import { Link } from 'react-router-dom';
import { MapPin, ShieldCheck, ArrowUpRight } from 'lucide-react';
import Logo from '../common/Logo';
import { PATNA_LOCALITIES } from '../../data/localities';
import { useLanguage } from '../../context/LanguageContext';

export default function Footer() {
  const { language, t } = useLanguage();

  return (
    <footer className="bg-[#0B2A44] text-slate-300">
      <div className="container-app py-14 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              <Logo variant="dark" size="md" showTagline />
            </Link>
            <p className="text-sm leading-relaxed text-slate-300">{t.footer.aboutText}</p>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#5EEAD4]">
              <MapPin className="h-3.5 w-3.5" />
              {t.brand.cityBadge}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              {t.footer.quickLinks}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="transition hover:text-[#5EEAD4]">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link to="/find-room" className="transition hover:text-[#5EEAD4]">
                  {t.nav.findRoom}
                </Link>
              </li>
              <li>
                <Link to="/rent-your-room" className="transition hover:text-[#5EEAD4]">
                  {t.nav.rentRoom}
                </Link>
              </li>
              <li>
                <Link to="/owner/dashboard" className="transition hover:text-[#5EEAD4]">
                  Owner Dashboard
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-[#5EEAD4]">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-[#5EEAD4]">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular Patna Localities */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              {t.footer.localitiesTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PATNA_LOCALITIES.slice(0, 6).map((loc) => (
                <li key={loc.id}>
                  <Link
                    to={`/find-room?locality=${encodeURIComponent(loc.name)}`}
                    className="inline-flex items-center gap-1 transition hover:text-[#5EEAD4]"
                  >
                    {language === 'hi' ? loc.nameHi : loc.name}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account & Status */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              {t.footer.accountLinks}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="transition hover:text-[#5EEAD4]">
                  {t.nav.login}
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-[#5EEAD4]">
                  {t.nav.register}
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="transition hover:text-[#5EEAD4]">
                  {language === 'hi' ? 'पासवर्ड भूल गए?' : 'Forgot Password'}
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 transition hover:text-[#5EEAD4]"
                >
                  <ShieldCheck className="h-4 w-4 text-[#14A38B]" />
                  {t.nav.adminLogin}
                </Link>
              </li>
            </ul>

            <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-3.5 text-xs leading-relaxed text-slate-300">
              {t.footer.stepNote}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>{t.footer.copyright}</p>
          <p className="font-medium text-slate-300">{t.footer.roomsOnly}</p>
        </div>
      </div>
    </footer>
  );
}
