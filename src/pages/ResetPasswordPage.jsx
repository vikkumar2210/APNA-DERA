import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  KeyRound,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import Logo from '../components/common/Logo';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';

export default function ResetPasswordPage() {
  const location = useLocation();
  const { resetPassword } = useAuth();

  const otpInfo = location.state?.otpInfo || null;
  const [identifier, setIdentifier] = useState(location.state?.identifier || '');
  const [otpCode, setOtpCode] = useState(location.state?.otpCode || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !/^\d{6}$/.test(otpCode.trim())) {
      setError('Enter your registered email/mobile and 6-digit OTP code.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword({
        identifier: identifier.trim().toLowerCase(),
        otpCode: otpCode.trim(),
        newPassword,
        confirmPassword,
      });
      setDone(true);
    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-12 lg:py-16">
      <div className="container-app max-w-md">
        <div className="rounded-3xl border border-[#E2E9F0] bg-white p-7 shadow-card sm:p-9">
          <div className="text-center">
            <Link to="/" className="inline-flex">
              <Logo size="md" />
            </Link>
            <div className="mx-auto mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F6F3] text-[#14A38B]">
              <KeyRound className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-[#0B2A44]">
              Reset Password
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Complete OTP verification and set a new strong password.
            </p>
          </div>

          {otpInfo && !otpInfo.providerConfigured && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>{otpInfo.message}</span>
            </div>
          )}

          {done ? (
            <div className="mt-6 space-y-4 rounded-2xl bg-[#E6F6F3] p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#14A38B]" />
              <h2 className="text-lg font-extrabold text-[#0B2A44]">
                Password Updated
              </h2>
              <p className="text-xs text-slate-600">
                Your password was changed and previous sessions were revoked for safety.
              </p>
              <Button to="/login" variant="primary" fullWidth>
                Continue to Login
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label htmlFor="rst-id" className="label-field">
                  Email or Mobile Number
                </label>
                <input
                  id="rst-id"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="rst-otp" className="label-field">
                  6-Digit OTP Code
                </label>
                <input
                  id="rst-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="• • • • • •"
                  className="input-field text-center text-base font-extrabold tracking-[0.35em]"
                />
              </div>

              <div>
                <label htmlFor="rst-new" className="label-field">
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="rst-new"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="input-field pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B2A44]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="rst-confirm" className="label-field">
                  Confirm New Password
                </label>
                <input
                  id="rst-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="input-field"
                />
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
                {submitting ? 'Updating...' : 'Update Password'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
