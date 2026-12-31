import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Eye, EyeOff, ArrowLeft, Info } from 'lucide-react';
import Logo from '../components/common/Logo';
import Button from '../components/common/Button';
import { useLanguage } from '../context/LanguageContext';

/**
 * Admin Login Portal (Step 01 Frontend Only)
 * Security note: NO credentials or passwords are hardcoded or checked client-side.
 * Real server-side admin authentication will be connected in a future step.
 */
export default function AdminLoginPage() {
  const { language } = useLanguage();
  const [adminEmail, setAdminEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!adminEmail.trim() || !password) {
      setNotice({
        type: 'error',
        text: 'Please enter both admin email and password.',
      });
      return;
    }
    setNotice({
      type: 'info',
      text: 'Admin authentication is not connected in Step 01. No passwords are stored in the frontend, and server-side RBAC will be implemented in a later phase.',
    });
  };

  return (
    <div className="bg-gradient-to-b from-[#0B2A44] to-[#071D30] py-14 lg:py-20">
      <div className="container-app max-w-md">
        <div className="rounded-3xl border border-white/15 bg-white p-7 shadow-elevated sm:p-9">
          <div className="text-center">
            <Link to="/" className="inline-flex">
              <Logo size="md" />
            </Link>
            <div className="mx-auto mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#0B2A44] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#5EEAD4]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Portal
            </div>
            <h1 className="mt-3 text-2xl font-extrabold text-[#0B2A44]">
              {language === 'hi' ? 'एडमिन लॉगिन' : 'Administrator Sign In'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              {language === 'hi'
                ? 'केवल अधिकृत APNA DERA रिव्यू टीम के लिए।'
                : 'Restricted to authorized APNA DERA listing reviewers.'}
            </p>
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#14A38B]/25 bg-[#E6F6F3] p-3 text-xs leading-relaxed text-[#0B2A44]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#14A38B]" />
            <span>
              {language === 'hi'
                ? 'Step 01 UI प्रीव्यू: कोई पासवर्ड हार्डकोड नहीं है। सर्वर-साइड एडमिन लॉगिन अगले चरणों में जुड़ेगा।'
                : 'Step 01 UI Preview: No admin password is hardcoded here. Real server-side authentication will be added in a later step.'}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {notice && (
              <div
                className={`rounded-xl px-4 py-3 text-xs font-semibold leading-relaxed ${
                  notice.type === 'error'
                    ? 'border border-red-200 bg-red-50 text-red-700'
                    : 'border border-[#0B2A44]/20 bg-[#F5F8FA] text-[#0B2A44]'
                }`}
              >
                {notice.text}
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="label-field">
                {language === 'hi' ? 'एडमिन ईमेल' : 'Admin Email'}
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@apnadera.in"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="label-field">
                {language === 'hi' ? 'पासवर्ड' : 'Password'}
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="input-field pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B2A44]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" variant="navy" size="lg" fullWidth>
              <Lock className="h-4 w-4" />
              {language === 'hi' ? 'सुरक्षित लॉगिन (आगामी)' : 'Sign In (Backend Pending)'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 transition hover:text-[#0B2A44]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {language === 'hi' ? 'होमपेज पर वापस जाएँ' : 'Return to APNA DERA Home'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
