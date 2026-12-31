import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  UserPlus,
  Info,
  CheckCircle2,
  LayoutDashboard,
} from 'lucide-react';
import Logo from '../components/common/Logo';
import Button from '../components/common/Button';
import { useLanguage } from '../context/LanguageContext';
import {
  IS_AUTH_BACKEND_CONNECTED,
  validateUnifiedRegistration,
} from '../services/authService';

export default function RegisterPage() {
  const { language } = useLanguage();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateUnifiedRegistration(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setFeedback(null);
      return;
    }

    setErrors({});
    setFeedback({
      type: 'info',
      text: IS_AUTH_BACKEND_CONNECTED
        ? 'Auth endpoint configured.'
        : 'All registration fields validated! Because the authentication backend is scheduled for Step 04, no real user account or password session was created here. You can explore the Owner Dashboard preview below.',
    });
  };

  return (
    <div className="py-12 lg:py-16">
      <div className="container-app max-w-lg">
        <div className="rounded-3xl border border-[#E2E9F0] bg-white p-7 shadow-card sm:p-9">
          <div className="text-center">
            <Link to="/" className="inline-flex">
              <Logo size="md" />
            </Link>
            <h1 className="mt-5 text-2xl font-extrabold text-[#0B2A44]">
              {language === 'hi' ? 'APNA DERA अकाउंट बनाएँ' : 'Create Your Account'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              {language === 'hi'
                ? 'एक ही अकाउंट से आप कमरा खोज भी सकते हैं और किराये पर भी दे सकते हैं।'
                : 'One unified account lets you both search rooms and list your rooms in Patna.'}
            </p>
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#E6F6F3] p-3 text-xs leading-relaxed text-[#0B2A44]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#14A38B]" />
            <span>
              <strong>Integration-ready form (Step 03):</strong> Backend authentication &amp; secure sessions connect in Step 04. This form does not simulate fake secure authentication.
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {feedback && (
              <div className="space-y-3 rounded-xl border border-[#14A38B]/30 bg-[#E6F6F3] p-4 text-xs font-medium text-[#0B2A44]">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#14A38B]" />
                  <span>{feedback.text}</span>
                </div>
                <Button to="/owner/dashboard" variant="navy" size="sm" fullWidth>
                  <LayoutDashboard className="h-4 w-4" />
                  Open Owner Dashboard Preview
                </Button>
              </div>
            )}

            <div>
              <label htmlFor="reg-name" className="label-field">
                Full Name *
              </label>
              <input
                id="reg-name"
                name="name"
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                className="input-field"
              />
              {errors.name && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.name}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-email" className="label-field">
                  Email Address *
                </label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="input-field"
                />
                {errors.email && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.email}</p>}
              </div>
              <div>
                <label htmlFor="reg-phone" className="label-field">
                  Mobile Number *
                </label>
                <input
                  id="reg-phone"
                  name="phone"
                  type="tel"
                  maxLength={10}
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="10-digit number"
                  className="input-field"
                />
                {errors.phone && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.phone}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="reg-password" className="label-field">
                Password *
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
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

            <div>
              <label htmlFor="reg-confirm" className="label-field">
                Confirm Password *
              </label>
              <input
                id="reg-confirm"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                className="input-field"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs font-semibold text-rose-600">{errors.confirmPassword}</p>
              )}
            </div>

            <div>
              <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-600">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={form.acceptTerms}
                  onChange={handleChange}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#14A38B] focus:ring-[#14A38B]"
                />
                <span>
                  I accept APNA DERA’s Terms and Conditions and understand that listings go through admin verification before going live.
                </span>
              </label>
              {errors.acceptTerms && (
                <p className="mt-1 text-xs font-semibold text-rose-600">{errors.acceptTerms}</p>
              )}
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth>
              <UserPlus className="h-4 w-4" />
              Create Account (Backend Pending)
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[#14A38B] hover:text-[#0B2A44]">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
