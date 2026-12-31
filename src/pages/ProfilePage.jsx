import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserCheck,
  ShieldAlert,
  LogOut,
  Lock,
  CheckCircle2,
  AlertCircle,
  Search,
  LayoutDashboard,
  Heart,
  MessageSquare,
  Bell,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useNotifications } from '../context/NotificationsContext';
import { useFavourites } from '../context/FavouritesContext';
import ProtectedRoute from '../components/common/ProtectedRoute';
import Button from '../components/common/Button';

export default function ProfilePage() {
  return (
    <ProtectedRoute
      title="Sign in to view your profile"
      message="One unified APNA DERA account lets you search rooms, save favourites, chat with owners, and manage your own listings."
    >
      <ProfileContent />
    </ProtectedRoute>
  );
}

function ProfileContent() {
  const navigate = useNavigate();
  const { user, updateProfile, changePassword, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { unreadCount } = useNotifications();
  const { favouriteIds } = useFavourites();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    preferredLanguage: user?.preferredLanguage || language,
    profileImage: user?.profileImage || '',
  });
  const [profileMsg, setProfileMsg] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwMsg, setPwMsg] = useState(null);
  const [savingPw, setSavingPw] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    setSavingProfile(true);
    try {
      const updated = await updateProfile(form);
      if (updated.preferredLanguage) {
        setLanguage(updated.preferredLanguage);
      }
      setProfileMsg({ type: 'success', text: 'Profile saved successfully.' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg(null);
    if (pwForm.newPassword.length < 8) {
      setPwMsg({ type: 'error', text: 'New password must be at least 8 characters.' });
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    setSavingPw(true);
    try {
      await changePassword(pwForm);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwMsg({ type: 'success', text: 'Password updated and older sessions signed out.' });
    } catch (err) {
      setPwMsg({ type: 'error', text: err.message });
    } finally {
      setSavingPw(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const createdDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';

  return (
    <div className="py-10 lg:py-14">
      <div className="container-app max-w-4xl space-y-6">
        {/* Header Card */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#0B2A44] to-[#133D61] p-6 text-white shadow-card sm:p-8">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#14A38B] text-2xl font-extrabold text-white">
              {user?.profileImage ? (
                <img src={user.profileImage} alt={user.name} className="h-full w-full object-cover" />
              ) : (
                (user?.name || 'U').charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold">{user?.name}</h1>
              <p className="text-sm text-slate-200">{user?.email}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-bold text-[#5EEAD4]">
                  Role: {user?.role}
                </span>
                {user?.isVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#14A38B] px-2.5 py-0.5 font-bold text-white">
                    <UserCheck className="h-3 w-3" /> Verified
                  </span>
                ) : (
                  <Link
                    to="/verify-otp"
                    state={{ target: user?.email, purpose: 'VERIFY_ACCOUNT' }}
                    className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 font-bold text-[#0B2A44]"
                  >
                    <ShieldAlert className="h-3 w-3" /> Verify Account (OTP)
                  </Link>
                )}
                <span className="inline-flex items-center gap-1 text-slate-300">
                  <Calendar className="h-3 w-3" /> Joined {createdDate}
                </span>
              </div>
            </div>
          </div>

          <Button variant="outlineWhite" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>

        {/* Unified Account Quick Shortcuts */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { to: '/find-room', label: 'Find a Room', icon: Search },
            { to: '/owner/dashboard', label: 'Rent Your Room', icon: LayoutDashboard },
            { to: '/saved-rooms', label: `Saved (${favouriteIds.length})`, icon: Heart },
            { to: '/chat', label: 'Messages', icon: MessageSquare },
            { to: '/notifications', label: `Alerts (${unreadCount})`, icon: Bell },
          ].map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center justify-center gap-2 rounded-2xl border border-[#DCE6EE] bg-white px-4 py-3 text-xs font-bold text-[#0B2A44] shadow-soft transition hover:border-[#14A38B] hover:text-[#14A38B]"
            >
              <Icon className="h-4 w-4 text-[#14A38B]" />
              {label}
            </Link>
          ))}
        </div>

        {/* Profile Edit Form */}
        <form
          onSubmit={handleSaveProfile}
          className="space-y-4 rounded-2xl border border-[#DCE6EE] bg-white p-6 shadow-soft"
        >
          <h2 className="text-lg font-extrabold text-[#0B2A44]">Account Details</h2>

          {profileMsg && (
            <div
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${
                profileMsg.type === 'success'
                  ? 'bg-[#E6F6F3] text-[#0E7A68]'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {profileMsg.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              <span>{profileMsg.text}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="label-field">Full Name</label>
              <input
                id="prof-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="prof-email" className="label-field">Email Address</label>
              <input
                id="prof-email"
                type="email"
                value={user?.email || ''}
                readOnly
                className="input-field bg-[#F5F8FA] text-slate-500"
              />
            </div>
            <div>
              <label htmlFor="prof-phone" className="label-field">Mobile Number</label>
              <input
                id="prof-phone"
                type="tel"
                maxLength={10}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="prof-lang" className="label-field">Preferred Language</label>
              <select
                id="prof-lang"
                value={form.preferredLanguage}
                onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
                className="input-field"
              >
                <option value="en">English (EN)</option>
                <option value="hi">हिंदी (Hindi)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="prof-img" className="label-field">Profile Image URL (Optional)</label>
              <input
                id="prof-img"
                type="url"
                value={form.profileImage}
                onChange={(e) => setForm({ ...form, profileImage: e.target.value })}
                placeholder="https://..."
                className="input-field"
              />
            </div>
          </div>

          <Button type="submit" variant="primary" disabled={savingProfile}>
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handleChangePassword}
          className="space-y-4 rounded-2xl border border-[#DCE6EE] bg-white p-6 shadow-soft"
        >
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#14A38B]" />
            <h2 className="text-lg font-extrabold text-[#0B2A44]">Change Password</h2>
          </div>

          {pwMsg && (
            <div
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${
                pwMsg.type === 'success'
                  ? 'bg-[#E6F6F3] text-[#0E7A68]'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {pwMsg.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              <span>{pwMsg.text}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="cp-cur" className="label-field">Current Password</label>
              <input
                id="cp-cur"
                type="password"
                autoComplete="current-password"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="cp-new" className="label-field">New Password</label>
              <input
                id="cp-new"
                type="password"
                autoComplete="new-password"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="cp-cnf" className="label-field">Confirm Password</label>
              <input
                id="cp-cnf"
                type="password"
                autoComplete="new-password"
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <Button type="submit" variant="navy" disabled={savingPw}>
            {savingPw ? 'Updating...' : 'Update Password'}
          </Button>
        </form>
      </div>
    </div>
  );
}
