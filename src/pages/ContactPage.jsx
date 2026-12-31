import { useState } from 'react';
import { MapPin, Mail, Clock, Send, CheckCircle2 } from 'lucide-react';
import DemoNoticeBanner from '../components/common/DemoNoticeBanner';
import Button from '../components/common/Button';
import { useLanguage } from '../context/LanguageContext';

export default function ContactPage() {
  const { language } = useLanguage();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Please complete your name, email, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <div className="py-12 lg:py-16">
      <div className="container-app max-w-5xl">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-[#0B2A44] sm:text-4xl">
            {language === 'hi' ? 'संपर्क करें' : 'Contact APNA DERA'}
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 sm:text-base">
            {language === 'hi'
              ? 'पटना में APNA DERA से जुड़े किसी भी प्रश्न या सुझाव के लिए संदेश भेजें।'
              : 'Have feedback on our Patna Step 01 preview or questions about upcoming room rental features? Reach out below.'}
          </p>
        </div>

        <DemoNoticeBanner
          compact
          badge="STEP 01 PREVIEW"
          message={
            language === 'hi'
              ? 'संपर्क फ़ॉर्म अभी लाइव ईमेल/बैकएंड से जुड़ा नहीं है। सबमिट करने पर केवल UI पुष्टि दिखाई जाएगी।'
              : 'This contact form is not connected to an email server or backend in Step 01. Submitting displays a client-side confirmation only.'
          }
          className="mt-6"
        />

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Info Cards */}
          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-[#E2E9F0] bg-white p-5 shadow-soft">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F6F3] text-[#14A38B]">
                <MapPin className="h-5 w-5" />
              </div>
              <h2 className="mt-3 text-sm font-extrabold text-[#0B2A44]">
                {language === 'hi' ? 'प्रारंभिक क्षेत्र' : 'Initial Location'}
              </h2>
              <p className="mt-1 text-sm text-slate-600">Patna, Bihar, India</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Room finding & room renting platform
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E9F0] bg-white p-5 shadow-soft">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F6F3] text-[#14A38B]">
                <Mail className="h-5 w-5" />
              </div>
              <h2 className="mt-3 text-sm font-extrabold text-[#0B2A44]">
                {language === 'hi' ? 'ईमेल (सैंपल)' : 'Support Email (Placeholder)'}
              </h2>
              <p className="mt-1 text-sm text-slate-600">hello@apnadera.in (placeholder)</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Official email inbox to be configured after Step 01
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E9F0] bg-white p-5 shadow-soft">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F6F3] text-[#14A38B]">
                <Clock className="h-5 w-5" />
              </div>
              <h2 className="mt-3 text-sm font-extrabold text-[#0B2A44]">
                {language === 'hi' ? 'सहायता समय' : 'Support Hours'}
              </h2>
              <p className="mt-1 text-sm text-slate-600">Mon – Sat · 10:00 AM – 6:00 PM IST</p>
              <p className="mt-0.5 text-xs text-slate-500">Planned for live launch</p>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-8">
            <div className="rounded-2xl border border-[#E2E9F0] bg-white p-6 shadow-soft sm:p-8">
              {sent ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-[#14A38B]" />
                  <h2 className="mt-4 text-xl font-extrabold text-[#0B2A44]">
                    {language === 'hi' ? 'संदेश प्रीव्यू प्राप्त हुआ' : 'Message Preview Confirmed'}
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                    {language === 'hi'
                      ? 'धन्यवाद! Step 01 में कोई लाइव मेल सर्वर नहीं जुड़ा है, इसलिए यह संदेश भेजा नहीं गया है।'
                      : 'Thank you! No backend mail server is connected in Step 01, so your message was validated locally and not transmitted.'}
                  </p>
                  <Button
                    variant="primary"
                    className="mt-6"
                    onClick={() => {
                      setSent(false);
                      setForm({ name: '', email: '', subject: '', message: '' });
                    }}
                  >
                    {language === 'hi' ? 'दूसरा संदेश लिखें' : 'Send Another Message'}
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <h2 className="text-lg font-extrabold text-[#0B2A44]">
                    {language === 'hi' ? 'हमें संदेश भेजें' : 'Send a Message'}
                  </h2>

                  {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                      {error}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="label-field">
                        {language === 'hi' ? 'आपका नाम *' : 'Your Name *'}
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Enter your name"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="label-field">
                        {language === 'hi' ? 'ईमेल पता *' : 'Email Address *'}
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.com"
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="label-field">
                      {language === 'hi' ? 'विषय' : 'Subject'}
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="Question about room renting in Patna..."
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="label-field">
                      {language === 'hi' ? 'संदेश *' : 'Message *'}
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Write your message here..."
                      className="input-field"
                    />
                  </div>

                  <Button type="submit" variant="primary" size="lg">
                    <Send className="h-4 w-4" />
                    {language === 'hi' ? 'संदेश भेजें (प्रीव्यू)' : 'Submit Preview Message'}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
