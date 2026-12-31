import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, LogIn, ShieldCheck, Info, LayoutDashboard } from 'lucide-react';
import Logo from '../components/common/Logo';
import Button from '../components/common/Button';
import { useLanguage } from '../context/LanguageContext';
import { validateLoginForm } from '../services/authService';

export default function LoginPage() {
  const { language } = useLanguage();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateLoginForm(identifier, password);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setFeedback(null);
      return;
    }
    setErrors({});
    setFeedback({
      type: 'info',
      text: 'Credentials validated on client side. Live backend authentication and secure session cookies connect in Step 04. No fake login session was created.',
    });
  };

  return (
    <div className="py-12 lg:py-16">
      <div className="container-app max-w-md">
        <div className="rounded-3xl border border-[#E2E9F0] bg-white p-7 shadow-card sm:p-9">
          <div className="text-center">
            <Link to="/" className="inline-flex">
              <Logo size="md" />
            </Link>
            <h1 className="mt-5 text-2xl font-extrabold text-[#0B2A44]">
              {language === 'hi' ? 'अपने अकाउंट में लॉगिन करें' : 'Welcome Back'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              One account to search rooms &amp; manage your Patna listings.
            </p>
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#E6F6F3] p-3 text-xs leading-relaxed text-[#0B2A44]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#14A38B]" />
            <span>
              <strong>Step 03 Preview:</strong> Backend auth is scheduled for Step 04. You can explore the demo Owner Dashboard directly below.
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {feedback && (
              <div className="space-y-3 rounded-xl border border-[#14A38B]/30 bg-[#E6F6F3] p-4 text-xs font-medium text-[#0B2A44]">
                <p>{feedback.text}</p>
                <Button to="/owner/dashboard" variant="navy" size="sm" fullWidth>
                  <LayoutDashboard className="h-4 w-4" />
                  Open Owner Dashboard Preview
                </Button>
              </div>
            )}

            <div>
              <label htmlFor="login-id" className="label-field">
                Email or Mobile Number
              </label>
              <input
                id="login-id"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (errors.identifier) setErrors((p) => ({ ...p, identifier: '' }));
                }}
                placeholder="you@example.com or 10-digit number"
                className="input-field"
              />
              {errors.identifier && (
                <p className="mt-1 text-xs font-semibold text-rose-600">{errors.identifier}</p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="login-password" className="text-sm font-semibold text-[#0B2A44]">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[#14A38B] hover:text-[#0B2A44]"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((p) => ({ ...p, password: '' }));
                  }}
                  placeholder="Enter your password"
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
              {errors.password && (
                <p className="mt-1 text-xs font-semibold text-rose-600">{errors.password}</p>
              )}
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth>
              <LogIn className="h-4 w-4" />
              Login (Backend Pending)
            </Button>
          </form>

          <div className="mt-4">
            <Button to="/owner/dashboard" variant="secondary" size="sm" fullWidth>
              <LayoutDashboard className="h-4 w-4 text-[#14A38B]" />
              Preview Owner Dashboard (Demo Data)
            </Button>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            New to APNA DERA?{' '}
            <Link to="/register" className="font-bold text-[#14A38B] hover:text-[#0B2A44]">
              Create an account
            </Link>
          </p>

          <div className="mt-5 border-t border-[#EDF2F7] pt-4 text-center">
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#0B2A44]"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#14A38B]" />
              Admin Login Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
