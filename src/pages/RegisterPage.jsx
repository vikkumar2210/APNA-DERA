import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, Info, AlertCircle, WifiOff } from 'lucide-react';
import Logo from '../components/common/Logo';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import { validateUnifiedRegistration } from '../services/authService';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, backendStatus } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const validationErrors = validateUnifiedRegistration(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const res = await register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        acceptTerms: form.acceptTerms,
      });
      navigate('/verify-otp', {
        state: {
          target: form.email.trim().toLowerCase(),
          purpose: 'VERIFY_ACCOUNT',
          otpInfo: res.otp,
        },
      });
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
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
              Create Your Account
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              One unified account to both <strong>Find a Room</strong> and <strong>Rent Your Room</strong>.
            </p>
          </div>

          {backendStatus.checked && !backendStatus.online ? (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
              <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>Backend offline:</strong> Run <code className="rounded bg-amber-100 px-1 py-0.5">cd server &amp;&amp; npm start</code> to enable real account registration &amp; OTP verification.
              </span>
            </div>
          ) : (
            <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#E6F6F3] p-3 text-xs leading-relaxed text-[#0B2A44]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#14A38B]" />
              <span>
                Passwords are hashed with bcrypt (12 rounds). New accounts always receive the standard <strong>USER</strong> role.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{serverError}</span>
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
                  I accept APNA DERA’s Terms and Conditions and understand that room listings undergo Super Admin verification before public release.
                </span>
              </label>
              {errors.acceptTerms && (
                <p className="mt-1 text-xs font-semibold text-rose-600">{errors.acceptTerms}</p>
              )}
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
              <UserPlus className="h-4 w-4" />
              {submitting ? 'Creating Account...' : 'Create Account'}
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
