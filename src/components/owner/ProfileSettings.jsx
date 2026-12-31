import { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Info,
  RotateCcw,
} from 'lucide-react';
import { useOwnerDashboard } from '../../context/OwnerDashboardContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  EMAIL_REGEX,
  INDIAN_MOBILE_REGEX,
} from '../../services/authService';
import { validateRoomImageFile } from '../../services/roomService';
import Button from '../common/Button';

export default function ProfileSettings() {
  const { profile, updateProfile, resetDemoData } = useOwnerDashboard();
  const { language, setLanguage } = useLanguage();
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    preferredLanguage: language,
    profilePhoto: profile.profilePhoto || '',
  });
  const [profileMsg, setProfileMsg] = useState(null);
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [pwMsg, setPwMsg] = useState(null);

  const handlePhotoChange = (file) => {
    if (!file) return;
    const err = validateRoomImageFile(file);
    if (err) {
      setProfileMsg({ type: 'error', text: err });
      return;
    }
    const url = URL.createObjectURL(file);
    setForm((prev) => ({ ...prev, profilePhoto: url }));
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setProfileMsg({ type: 'error', text: 'Full name is required.' });
      return;
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      setProfileMsg({ type: 'error', text: 'Enter a valid email address.' });
      return;
    }
    if (!INDIAN_MOBILE_REGEX.test(form.phone.trim())) {
      setProfileMsg({ type: 'error', text: 'Enter a valid 10-digit Indian mobile number.' });
      return;
    }
    updateProfile(form);
    setLanguage(form.preferredLanguage);
    setProfileMsg({
      type: 'success',
      text: 'Profile updated in local Step 03 preview state.',
    });
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (!pwForm.current || pwForm.next.length < 8 || pwForm.next !== pwForm.confirm) {
      setPwMsg({
        type: 'error',
        text: 'Enter current password and matching new passwords (min 8 chars).',
      });
      return;
    }
    setPwMsg({
      type: 'info',
      text: 'Step 03 notice: Password changes require the live auth backend (Step 04). No password was stored.',
    });
    setPwForm({ current: '', next: '', confirm: '' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#0B2A44]">
          Profile Settings
        </h2>
        <p className="mt-0.5 text-sm text-slate-600">
          One unified APNA DERA account lets you both search rooms and manage your room listings.
        </p>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleProfileSave}
        className="space-y-5 rounded-2xl border border-[#DCE6EE] bg-white p-6 shadow-soft"
      >
        <div className="flex flex-wrap items-center gap-5">
          <div className="relative h-20 w-20 overflow-hidden rounded-2xl border border-[#DCE6EE] bg-[#0B2A44] text-2xl font-extrabold text-white flex items-center justify-center">
            {form.profilePhoto ? (
              <img
                src={form.profilePhoto}
                alt={form.name}
                className="h-full w-full object-cover"
              />
            ) : (
              (form.name || 'A').charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <p className="text-sm font-extrabold text-[#0B2A44]">Profile Photo</p>
            <p className="mt-0.5 text-xs text-slate-500">JPG, PNG, or WebP · Max 5 MB</p>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-[#DCE6EE] bg-[#F5F8FA] px-3 py-1.5 text-xs font-bold text-[#0B2A44] hover:border-[#14A38B]"
            >
              <Camera className="h-3.5 w-3.5 text-[#14A38B]" />
              Upload Photo (Preview)
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handlePhotoChange(e.target.files?.[0])}
              className="hidden"
            />
          </div>
        </div>

        {profileMsg && (
          <div
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${
              profileMsg.type === 'success'
                ? 'bg-[#E6F6F3] text-[#0E7A68]'
                : 'bg-rose-50 text-rose-700'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{profileMsg.text}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="p-name" className="label-field">
              Full Name
            </label>
            <input
              id="p-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="p-email" className="label-field">
              Email Address
            </label>
            <input
              id="p-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="p-phone" className="label-field">
              Mobile Number
            </label>
            <input
              id="p-phone"
              type="tel"
              maxLength={10}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="p-lang" className="label-field">
              Preferred Language
            </label>
            <select
              id="p-lang"
              value={form.preferredLanguage}
              onChange={(e) =>
                setForm({ ...form, preferredLanguage: e.target.value })
              }
              className="input-field"
            >
              <option value="en">English (EN)</option>
              <option value="hi">हिंदी (Hindi)</option>
            </select>
          </div>
        </div>

        <Button type="submit" variant="primary" size="md">
          Save Profile Changes
        </Button>
      </form>

      {/* Change Password */}
      <form
        onSubmit={handlePasswordSubmit}
        className="space-y-4 rounded-2xl border border-[#DCE6EE] bg-white p-6 shadow-soft"
      >
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-[#14A38B]" />
          <h3 className="text-base font-extrabold text-[#0B2A44]">
            Change Password
          </h3>
        </div>

        {pwMsg && (
          <div
            className={`flex items-start gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${
              pwMsg.type === 'error'
                ? 'bg-rose-50 text-rose-700'
                : 'bg-[#E6F6F3] text-[#0B2A44]'
            }`}
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{pwMsg.text}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="pw-cur" className="label-field">
              Current Password
            </label>
            <input
              id="pw-cur"
              type="password"
              autoComplete="current-password"
              value={pwForm.current}
              onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="pw-new" className="label-field">
              New Password
            </label>
            <input
              id="pw-new"
              type="password"
              autoComplete="new-password"
              value={pwForm.next}
              onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="pw-confirm" className="label-field">
              Confirm Password
            </label>
            <input
              id="pw-confirm"
              type="password"
              autoComplete="new-password"
              value={pwForm.confirm}
              onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <Button type="submit" variant="navy" size="sm">
          Update Password (Backend Pending)
        </Button>
      </form>

      {/* Account Settings */}
      <div className="rounded-2xl border border-[#DCE6EE] bg-white p-6 shadow-soft">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#14A38B]" />
          <h3 className="text-base font-extrabold text-[#0B2A44]">
            Account Settings
          </h3>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          Account Type: <strong className="text-[#0B2A44]">{profile.accountType}</strong>. Server-side session security, RBAC authorization, and password hashing will be enforced in STEP 04 backend integration.
        </p>
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={resetDemoData}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Workspace Data
          </Button>
        </div>
      </div>
    </div>
  );
}
