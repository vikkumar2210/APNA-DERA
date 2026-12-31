import { Link } from 'react-router-dom';
import { Lock, LogIn, UserPlus, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from './Button';

export default function ProtectedRoute({ children, title = 'Sign in required', message }) {
  const { isAuthenticated, authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="container-app flex min-h-[50vh] items-center justify-center py-20">
        <div className="flex items-center gap-3 rounded-2xl border border-[#DCE6EE] bg-white px-6 py-4 text-sm font-semibold text-[#0B2A44] shadow-soft">
          <Loader2 className="h-5 w-5 animate-spin text-[#14A38B]" />
          Checking account session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container-app py-16 lg:py-24">
        <div className="mx-auto max-w-md rounded-3xl border border-[#E2E9F0] bg-white p-8 text-center shadow-card">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6F6F3] text-[#14A38B]">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold text-[#0B2A44]">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {message ||
              'Please sign in with your APNA DERA account to access this protected feature. Backend authorization verifies every request.'}
          </p>
          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Button to="/login" variant="primary" size="md">
              <LogIn className="h-4 w-4" />
              Login
            </Button>
            <Button to="/register" variant="secondary" size="md">
              <UserPlus className="h-4 w-4" />
              Create Account
            </Button>
          </div>
          <p className="mt-5 text-xs text-slate-500">
            <Link to="/find-room" className="font-semibold text-[#14A38B] hover:text-[#0B2A44]">
              Continue browsing public demo rooms →
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return children;
}
