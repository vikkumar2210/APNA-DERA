import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Eye, EyeOff, ArrowLeft, AlertCircle, Info } from 'lucide-react';
import Logo from '../components/common/Logo';
import Button from '../components/common/Button';
import { adminApi } from '../services/adminService';
import { setAccessToken } from '../services/apiClient';

/**
 * Private Super Admin Login Portal
 * Security: Zero hardcoded credentials or registration links exist here.
 * Every login is verified server-side with bcrypt, rate limiting, and audit logging.
 */
export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [adminEmail, setAdminEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!adminEmail.trim() || !password) {
      setError('Enter both administrator email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminApi.login(adminEmail.trim().toLowerCase(), password);
      setAccessToken(res.accessToken);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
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
              Super Admin Portal
            </div>
            <h1 className="mt-3 text-2xl font-extrabold text-[#0B2A44]">
              Administrator Sign In
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Restricted server-verified access for authorized Super Admins only.
            </p>
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#14A38B]/25 bg-[#E6F6F3] p-3 text-xs leading-relaxed text-[#0B2A44]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#14A38B]" />
            <span>
              No credentials are hardcoded. Provision the initial Super Admin securely using{' '}
              <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px]">npm run create-admin</code>{' '}
              in <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px]">server/</code> with environment variables.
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
              <label htmlFor="admin-email" className="label-field">
                Administrator Email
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
                Password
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

            <Button type="submit" variant="navy" size="lg" fullWidth disabled={submitting}>
              <Lock className="h-4 w-4" />
              {submitting ? 'Verifying Credentials...' : 'Sign In Securely'}
            </Button>
          </form>

          <p className="mt-5 text-center text-[11px] text-slate-500">
            Brute-force rate limiting and immutable audit logging are active on this endpoint.
          </p>

          <div className="mt-5 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 transition hover:text-[#0B2A44]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Return to APNA DERA Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
