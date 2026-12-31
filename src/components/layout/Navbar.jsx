import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, ShieldCheck, LogIn, UserPlus } from 'lucide-react';
import Logo from '../common/Logo';
import LanguageToggle from '../common/LanguageToggle';
import Button from '../common/Button';
import { useLanguage } from '../../context/LanguageContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useLanguage();

  const navLinks = [
    { to: '/', label: t.nav.home },
    { to: '/find-room', label: t.nav.findRoom },
    { to: '/rent-your-room', label: t.nav.rentRoom },
    { to: '/owner/dashboard', label: 'Owner Dashboard' },
    { to: '/about', label: t.nav.about },
    { to: '/contact', label: t.nav.contact },
  ];

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E9F0] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="container-app flex h-[72px] items-center justify-between gap-4">
        <Link to="/" onClick={closeMenu} className="shrink-0 focus-visible:outline-none">
          <Logo size="md" showTagline />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#E6F6F3] text-[#0E7A68]'
                    : 'text-[#0B2A44] hover:bg-[#F5F8FA] hover:text-[#14A38B]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <LanguageToggle />
          <Button to="/login" variant="ghost" size="sm">
            <LogIn className="h-4 w-4" />
            {t.nav.login}
          </Button>
          <Button to="/register" variant="navy" size="sm">
            <UserPlus className="h-4 w-4" />
            {t.nav.register}
          </Button>
        </div>

        {/* Mobile Right Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <LanguageToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E9F0] bg-white text-[#0B2A44] transition hover:bg-[#F5F8FA]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E2E9F0] bg-white lg:hidden">
          <div className="container-app space-y-1 py-4">
            <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-[#E6F6F3] text-[#0E7A68]'
                        : 'text-[#0B2A44] hover:bg-[#F5F8FA]'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#E2E9F0] pt-4">
              <Button to="/login" variant="secondary" size="sm" onClick={closeMenu} fullWidth>
                <LogIn className="h-4 w-4" />
                {t.nav.login}
              </Button>
              <Button to="/register" variant="navy" size="sm" onClick={closeMenu} fullWidth>
                <UserPlus className="h-4 w-4" />
                {t.nav.register}
              </Button>
            </div>

            <Link
              to="/admin/login"
              onClick={closeMenu}
              className="mt-2 flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-slate-500 transition hover:bg-[#F5F8FA] hover:text-[#0B2A44]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.nav.adminLogin}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
