import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, ArrowLeft, AlertCircle, Info } from 'lucide-react';
import Logo from '../components/common/Logo';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { forgotPassword } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim()) {
      setError('Please enter your registered email address or mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await forgotPassword(identifier.trim());
      navigate('/reset-password', {
        state: {
          identifier: identifier.trim().toLowerCase(),
          otpInfo: res,
        },
      });
    } catch (err) {
      setError(err.message || 'Could not start password recovery.');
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
              Forgot Password
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Enter your registered email or mobile number to begin OTP password recovery.
            </p>
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#E6F6F3] p-3 text-xs leading-relaxed text-[#0B2A44]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#14A38B]" />
            <span>
              Flow: Registered Email/Mobile → OTP Verification → New Password → Login. SMS/Email delivery requires configured server provider env vars.
            </span>
          </div>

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
              <label htmlFor="forgot-contact" className="label-field">
                Email or Mobile Number
              </label>
              <input
                id="forgot-contact"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or 10-digit number"
                className="input-field"
              />
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
              {submitting ? 'Processing...' : 'Request Password Reset OTP'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B2A44] transition hover:text-[#14A38B]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
