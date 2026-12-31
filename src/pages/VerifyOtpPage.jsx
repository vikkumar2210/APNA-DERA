import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
} from 'lucide-react';
import Logo from '../components/common/Logo';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';

export default function VerifyOtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { sendOtp, verifyOtp, user } = useAuth();

  const initialTarget = location.state?.target || user?.email || '';
  const purpose = location.state?.purpose || 'VERIFY_ACCOUNT';
  const initialOtpInfo = location.state?.otpInfo || null;

  const [target, setTarget] = useState(initialTarget);
  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState(initialOtpInfo?.resendAfterSeconds || 0);
  const [statusMsg, setStatusMsg] = useState(initialOtpInfo?.message || '');
  const [providerUnconfigured, setProviderUnconfigured] = useState(
    initialOtpInfo ? !initialOtpInfo.providerConfigured : false
  );
  const [error, setError] = useState('');
  const [verified, setVerified] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleResend = async () => {
    setError('');
    if (!target.trim()) {
      setError('Enter your registered email or mobile number first.');
      return;
    }
    try {
      const res = await sendOtp(target.trim(), purpose);
      setCooldown(res.resendAfterSeconds || 60);
      setProviderUnconfigured(!res.providerConfigured);
      setStatusMsg(res.message || 'OTP request processed.');
    } catch (err) {
      setError(err.message || 'Unable to resend OTP.');
      if (err.data?.retryAfterSeconds) {
        setCooldown(err.data.retryAfterSeconds);
      }
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    if (!target.trim() || !/^\d{6}$/.test(otpCode.trim())) {
      setError('Enter your email/mobile and the 6-digit OTP code.');
      return;
    }

    setSubmitting(true);
    try {
      await verifyOtp(target.trim(), otpCode.trim(), purpose);
      setVerified(true);
      if (purpose === 'RESET_PASSWORD') {
        navigate('/reset-password', {
          state: { identifier: target.trim(), otpCode: otpCode.trim(), otpVerified: true },
        });
      }
    } catch (err) {
      setError(err.message || 'OTP verification failed.');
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
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-[#0B2A44]">
              OTP Verification
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              {purpose === 'RESET_PASSWORD'
                ? 'Verify your identity to reset your password.'
                : 'Verify your APNA DERA account with a 6-digit one-time passcode.'}
            </p>
          </div>

          {providerUnconfigured && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>Provider not configured:</strong> {statusMsg || 'SMTP/SMS OTP provider env variables are missing on the server. OTP hashes are stored securely, but no external email/SMS was sent.'}
              </span>
            </div>
          )}

          {!providerUnconfigured && statusMsg && (
            <div className="mt-5 rounded-xl bg-[#E6F6F3] p-3 text-xs font-medium text-[#0B2A44]">
              {statusMsg}
            </div>
          )}

          {verified ? (
            <div className="mt-6 space-y-4 rounded-2xl bg-[#E6F6F3] p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#14A38B]" />
              <h2 className="text-lg font-extrabold text-[#0B2A44]">
                Account Verified
              </h2>
              <p className="text-xs text-slate-600">
                Your verification status has been updated securely on the server.
              </p>
              <Button to="/profile" variant="primary" fullWidth>
                Go to My Profile
              </Button>
            </div>
          ) : (
            <form onSubmit={handleVerify} className="mt-6 space-y-4" noValidate>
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
                <label htmlFor="otp-target" className="label-field">
                  Registered Email or Mobile
                </label>
                <input
                  id="otp-target"
                  type="text"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder="you@example.com or 10-digit mobile"
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="otp-code" className="label-field">
                  6-Digit OTP Code
                </label>
                <input
                  id="otp-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="• • • • • •"
                  className="input-field text-center text-lg font-extrabold tracking-[0.4em]"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  OTP expires in 10 minutes · Max 5 verification attempts.
                </p>
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
                {submitting ? 'Verifying...' : 'Verify OTP'}
              </Button>

              <button
                type="button"
                onClick={handleResend}
                disabled={cooldown > 0}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#DCE6EE] bg-[#F5F8FA] px-4 py-2.5 text-xs font-bold text-[#0B2A44] transition hover:border-[#14A38B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Send / Resend OTP'}
              </button>
            </form>
          )}

          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0B2A44]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
