import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Menu, Loader2, ShieldAlert, Lock } from 'lucide-react';
import { adminApi } from '../services/adminService';
import { setAccessToken } from '../services/apiClient';
import AdminSidebar, { ADMIN_NAV_ITEMS } from '../components/admin/AdminSidebar';
import AdminOverviewView from '../components/admin/AdminOverviewView';
import AdminListingsView from '../components/admin/AdminListingsView';
import AdminPeopleView from '../components/admin/AdminPeopleView';
import AdminLocalitiesView from '../components/admin/AdminLocalitiesView';
import AdminOperationsView from '../components/admin/AdminOperationsView';
import AdminCmsView from '../components/admin/AdminCmsView';
import Button from '../components/common/Button';

const VALID_IDS = ADMIN_NAV_ITEMS.map((i) => i.id);

export default function AdminDashboardPage() {
  const { section } = useParams();
  const navigate = useNavigate();

  const activeSection = VALID_IDS.includes(section) ? section : 'overview';
  const [admin, setAdmin] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authError, setAuthError] = useState('');
  const [overviewData, setOverviewData] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const loadOverview = useCallback(async () => {
    try {
      const data = await adminApi.overview();
      setOverviewData(data);
    } catch {
      // handled silently on refresh
    }
  }, []);

  useEffect(() => {
    let active = true;
    setCheckingAuth(true);
    adminApi
      .me()
      .then((res) => {
        if (!active) return;
        setAdmin(res.admin);
        setAuthError('');
        loadOverview();
      })
      .catch((err) => {
        if (!active) return;
        setAdmin(null);
        setAuthError(err.message || 'Super Admin authorization required.');
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });
    return () => {
      active = false;
    };
  }, [loadOverview]);

  const handleSelect = (id) => {
    navigate(id === 'overview' ? '/admin/dashboard' : `/admin/dashboard/${id}`);
  };

  const handleLogout = async () => {
    try {
      await adminApi.logout();
    } catch {
      // ignore
    }
    setAccessToken(null);
    setAdmin(null);
    navigate('/admin/login', { replace: true });
  };

  if (checkingAuth) {
    return (
      <div className="container-app flex min-h-[60vh] items-center justify-center py-20">
        <div className="flex items-center gap-3 rounded-2xl border border-[#DCE6EE] bg-white px-6 py-4 text-sm font-bold text-[#0B2A44] shadow-soft">
          <Loader2 className="h-5 w-5 animate-spin text-[#14A38B]" />
          Verifying Super Admin session on server...
        </div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="container-app py-16 lg:py-24">
        <div className="mx-auto max-w-md rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-card">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-[#0B2A44]">
            Restricted Super Admin Area
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {authError || 'Server-side Super Admin authentication is required to access this dashboard.'}
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Button to="/admin/login" variant="navy" fullWidth>
              Go to Admin Login
            </Button>
            <Link to="/" className="text-xs font-bold text-slate-500 hover:text-[#0B2A44]">
              Return to Homepage
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentMeta = ADMIN_NAV_ITEMS.find((i) => i.id === activeSection) || ADMIN_NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#F5F8FA] py-6">
      <div className="container-app">
        {/* Mobile Top Bar */}
        <div className="mb-4 flex items-center justify-between gap-2 rounded-2xl border border-[#DCE6EE] bg-white p-3 shadow-soft lg:hidden">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-[#14A38B]" />
            <span className="text-sm font-extrabold text-[#0B2A44]">{currentMeta.label}</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2A44] px-3 py-1.5 text-xs font-bold text-white"
          >
            <Menu className="h-4 w-4" /> Menu
          </button>
        </div>

        <div className="flex gap-6">
          {/* Desktop Sidebar */}
          <aside className="hidden shrink-0 lg:block">
            <div className="sticky top-24 h-[calc(100vh-7.5rem)]">
              <AdminSidebar
                admin={admin}
                activeSection={activeSection}
                onSelect={handleSelect}
                onLogout={handleLogout}
                summary={overviewData?.summary}
                collapsed={collapsed}
                onToggleCollapse={() => setCollapsed((c) => !c)}
              />
            </div>
          </aside>

          {/* Main View */}
          <main className="min-w-0 flex-1">
            {activeSection === 'overview' && (
              <AdminOverviewView data={overviewData} onNavigate={handleSelect} />
            )}
            {activeSection === 'listings' && (
              <AdminListingsView onChanged={loadOverview} />
            )}
            {activeSection === 'pending' && (
              <AdminListingsView pendingOnly onChanged={loadOverview} />
            )}
            {activeSection === 'users' && (
              <AdminPeopleView mode="users" onChanged={loadOverview} />
            )}
            {activeSection === 'owners' && (
              <AdminPeopleView mode="owners" onChanged={loadOverview} />
            )}
            {activeSection === 'localities' && <AdminLocalitiesView />}
            {['reports', 'chat-reports', 'notifications', 'logs'].includes(activeSection) && (
              <AdminOperationsView section={activeSection} onChanged={loadOverview} />
            )}
            {['content', 'settings'].includes(activeSection) && (
              <AdminCmsView section={activeSection} />
            )}
          </main>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-[#0B2A44]/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 h-full">
            <AdminSidebar
              admin={admin}
              activeSection={activeSection}
              onSelect={handleSelect}
              onLogout={handleLogout}
              summary={overviewData?.summary}
              isMobile
              onCloseMobile={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
