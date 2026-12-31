import { useEffect, useState } from 'react';
import { FileText, Settings, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { adminApi } from '../../services/adminService';
import Button from '../common/Button';

export default function AdminCmsView({ section }) {
  const [content, setContent] = useState(null);
  const [settings, setSettings] = useState(null);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    setSavedMsg('');
    if (section === 'content') {
      adminApi.getContent().then((res) => setContent(res.content)).catch((e) => setError(e.message));
    } else {
      adminApi.getSettings().then((res) => setSettings(res.settings)).catch((e) => setError(e.message));
    }
  }, [section]);

  const handleSaveContent = async (e) => {
    e.preventDefault();
    setError('');
    setSavedMsg('');
    try {
      await adminApi.saveContent(content);
      setSavedMsg('Website content updated and logged.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setError('');
    setSavedMsg('');
    try {
      await adminApi.saveSettings(settings);
      setSavedMsg('Website settings saved and logged. APNA DERA remains a free platform.');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-5">
      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl bg-[#E6F6F3] px-4 py-2.5 text-xs font-semibold text-[#0E7A68]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {section === 'content' && content && (
        <form onSubmit={handleSaveContent} className="space-y-4 rounded-2xl border border-[#DCE6EE] bg-white p-6 shadow-soft">
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#0B2A44]">
            <FileText className="h-6 w-6 text-[#14A38B]" /> Website Content Management
          </h1>
          <div className="grid gap-4">
            <div>
              <label className="label-field">Homepage Hero Heading</label>
              <input
                className="input-field"
                value={content.heroHeading || ''}
                onChange={(e) => setContent({ ...content, heroHeading: e.target.value })}
              />
            </div>
            <div>
              <label className="label-field">Hero Description</label>
              <textarea
                rows={2}
                className="input-field"
                value={content.heroDescription || ''}
                onChange={(e) => setContent({ ...content, heroDescription: e.target.value })}
              />
            </div>
            <div>
              <label className="label-field">Homepage Banner Notice</label>
              <input
                className="input-field"
                value={content.bannerNotice || ''}
                onChange={(e) => setContent({ ...content, bannerNotice: e.target.value })}
              />
            </div>
            <div>
              <label className="label-field">About Us Content</label>
              <textarea
                rows={3}
                className="input-field"
                value={content.aboutContent || ''}
                onChange={(e) => setContent({ ...content, aboutContent: e.target.value })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-field">Contact Email</label>
                <input
                  className="input-field"
                  value={content.contactEmail || ''}
                  onChange={(e) => setContent({ ...content, contactEmail: e.target.value })}
                />
              </div>
              <div>
                <label className="label-field">Contact Phone</label>
                <input
                  className="input-field"
                  value={content.contactPhone || ''}
                  onChange={(e) => setContent({ ...content, contactPhone: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="label-field">Terms and Conditions</label>
              <textarea
                rows={2}
                className="input-field"
                value={content.termsContent || ''}
                onChange={(e) => setContent({ ...content, termsContent: e.target.value })}
              />
            </div>
            <div>
              <label className="label-field">Privacy Policy</label>
              <textarea
                rows={2}
                className="input-field"
                value={content.privacyContent || ''}
                onChange={(e) => setContent({ ...content, privacyContent: e.target.value })}
              />
            </div>
          </div>
          <Button type="submit" variant="primary">
            <Save className="h-4 w-4" /> Save Website Content
          </Button>
        </form>
      )}

      {section === 'settings' && settings && (
        <form onSubmit={handleSaveSettings} className="space-y-4 rounded-2xl border border-[#DCE6EE] bg-white p-6 shadow-soft">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#0B2A44]">
              <Settings className="h-6 w-6 text-[#14A38B]" /> Website Settings
            </h1>
            <p className="text-xs text-slate-600">
              Platform model: <strong>Free Platform</strong> (No payment or subscription modules).
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Website Name</label>
              <input
                className="input-field"
                value={settings.websiteName || ''}
                onChange={(e) => setSettings({ ...settings, websiteName: e.target.value })}
              />
            </div>
            <div>
              <label className="label-field">Logo URL (Optional)</label>
              <input
                className="input-field"
                value={settings.logoUrl || ''}
                onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
              />
            </div>
            <div>
              <label className="label-field">Brand Navy Color</label>
              <input
                className="input-field font-mono"
                value={settings.brandNavy || ''}
                onChange={(e) => setSettings({ ...settings, brandNavy: e.target.value })}
              />
            </div>
            <div>
              <label className="label-field">Brand Teal Color</label>
              <input
                className="input-field font-mono"
                value={settings.brandTeal || ''}
                onChange={(e) => setSettings({ ...settings, brandTeal: e.target.value })}
              />
            </div>
            <div>
              <label className="label-field">Default City</label>
              <input
                className="input-field"
                value={settings.defaultCity || ''}
                onChange={(e) => setSettings({ ...settings, defaultCity: e.target.value })}
              />
            </div>
            <div>
              <label className="label-field">Default State / Country</label>
              <input
                className="input-field bg-[#F5F8FA]"
                value={`${settings.defaultState}, ${settings.defaultCountry}`}
                readOnly
              />
            </div>
            <div>
              <label className="label-field">Support Email</label>
              <input
                className="input-field"
                value={settings.contactEmail || ''}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
              />
            </div>
            <div>
              <label className="label-field">Support Phone</label>
              <input
                className="input-field"
                value={settings.supportPhone || ''}
                onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-3 pt-2 sm:grid-cols-3">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#DCE6EE] bg-[#F5F8FA] p-3 text-xs font-bold text-[#0B2A44]">
              <input
                type="checkbox"
                checked={Boolean(settings.requireAdminApproval)}
                onChange={(e) => setSettings({ ...settings, requireAdminApproval: e.target.checked })}
              />
              Require Listing Approval
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#DCE6EE] bg-[#F5F8FA] p-3 text-xs font-bold text-[#0B2A44]">
              <input
                type="checkbox"
                checked={Boolean(settings.enablePlatformNotifications)}
                onChange={(e) => setSettings({ ...settings, enablePlatformNotifications: e.target.checked })}
              />
              Enable Notifications
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-bold text-amber-900">
              <input
                type="checkbox"
                checked={Boolean(settings.maintenanceMode)}
                onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
              />
              Maintenance Mode
            </label>
          </div>

          <Button type="submit" variant="primary">
            <Save className="h-4 w-4" /> Save Settings
          </Button>
        </form>
      )}
    </div>
  );
}
