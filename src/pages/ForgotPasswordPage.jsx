import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, ArrowLeft, Info } from 'lucide-react';
import Logo from '../components/common/Logo';
import Button from '../components/common/Button';
import { useLanguage } from '../context/LanguageContext';

export default function ForgotPasswordPage() {
  const { language } = useLanguage();
  const [contact, setContact] = useState('');
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!contact.trim()) {
      setFeedback({
        type: 'error',
        text: 'Please enter your registered email address or mobile number.',
      });
      return;
    }
    setFeedback({
      type: 'info',
      text: 'Step 01 Preview: OTP and email password-reset services are NOT connected yet. No message or OTP was sent.',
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
            <div className="mx-auto mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F6F3] text-[#14A38B]">
              <KeyRound className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-[#0B2A44]">
              {language === 'hi' ? 'पासवर्ड रीसेट करें' : 'Forgot Password'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              {language === 'hi'
                ? 'अपना रजिस्टर्ड ईमेल या मोबाइल नंबर दर्ज करें।'
                : 'Enter your registered email or mobile number to preview the recovery flow.'}
            </p>
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#E6F6F3] p-3 text-xs leading-relaxed text-[#0B2A44]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#14A38B]" />
            <span>
              {language === 'hi'
                ? 'Step 01 प्रीव्यू: OTP और ईमेल रीसेट अभी काम नहीं कर रहे हैं।'
                : 'Step 01 Preview: OTP & email password reset are planned for upcoming steps and are not active yet.'}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {feedback && (
              <div
                className={`rounded-xl px-4 py-3 text-xs font-semibold ${
                  feedback.type === 'error'
                    ? 'border border-red-200 bg-red-50 text-red-700'
                    : 'border border-[#14A38B]/30 bg-[#E6F6F3] text-[#0B2A44]'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <div>
              <label htmlFor="forgot-contact" className="label-field">
                {language === 'hi' ? 'ईमेल या मोबाइल नंबर' : 'Email or Mobile Number'}
              </label>
              <input
                id="forgot-contact"
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="you@example.com or 10-digit number"
                className="input-field"
              />
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth>
              {language === 'hi' ? 'रीसेट फ्लो प्रीव्यू करें' : 'Continue (Preview Only)'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B2A44] transition hover:text-[#14A38B]"
            >
              <ArrowLeft className="h-4 w-4" />
              {language === 'hi' ? 'लॉगिन पर वापस जाएँ' : 'Back to Login'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
