import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Mail,
  Handshake,
  Users,
  FileEdit,
  Settings,
  MessageSquareQuote,
  HelpCircle,
  Send,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Bell,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import UserAvatar from '../components/common/UserAvatar';
import { logoutUser } from '../redux/slices/authSlice';

const adminNav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/enquiries/contact', label: 'Contact Enquiries', icon: Mail },
  { to: '/admin/enquiries/distributor', label: 'Distributor Enquiries', icon: Handshake },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { to: '/admin/faqs', label: 'FAQs', icon: HelpCircle },
  { to: '/admin/newsletter', label: 'Newsletter', icon: Send },
  { to: '/admin/content', label: 'Website Content', icon: FileEdit },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const getBreadcrumb = (pathname) => {
  if (pathname === '/admin') return ['Admin', 'Overview'];
  if (pathname === '/admin/products/new') return ['Admin', 'Products', 'Add Product'];
  if (/^\/admin\/products\/.+\/edit$/.test(pathname)) return ['Admin', 'Products', 'Edit Product'];
  if (pathname.startsWith('/admin/products')) return ['Admin', 'Products'];
  if (pathname.startsWith('/admin/categories')) return ['Admin', 'Categories'];
  if (pathname.includes('/contact')) return ['Admin', 'Contact Enquiries'];
  if (pathname.includes('/distributor')) return ['Admin', 'Distributor Enquiries'];
  if (pathname.startsWith('/admin/users')) return ['Admin', 'Users'];
  if (pathname.startsWith('/admin/testimonials')) return ['Admin', 'Testimonials'];
  if (pathname.startsWith('/admin/faqs')) return ['Admin', 'FAQs'];
  if (pathname.startsWith('/admin/newsletter')) return ['Admin', 'Newsletter'];
  if (pathname.startsWith('/admin/content')) return ['Admin', 'Website Content'];
  if (pathname.startsWith('/admin/settings')) return ['Admin', 'Settings'];
  return ['Admin'];
};

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const crumbs = getBreadcrumb(location.pathname);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [sidebarOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#103765] text-slate-200">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <Link to="/admin" onClick={() => setSidebarOpen(false)}>
          <BrandLogo light size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {adminNav.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-[#087FC1] text-white shadow-sm'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="space-y-1.5 border-t border-white/10 p-3">
        <div className="mb-2 flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2">
          <UserAvatar user={user} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">{user?.name}</p>
            <p className="truncate text-[10px] text-slate-300">{user?.email}</p>
          </div>
        </div>
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 hover:text-white"
        >
          <ExternalLink className="h-4 w-4" />
          View Public Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/20"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F8FC]">
      {/* Fixed Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 h-full w-64 max-w-[80vw]">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#E2E8F0] bg-white px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#E2E8F0] p-2 text-[#172B3A] lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <nav className="flex items-center gap-1.5 text-sm">
              {crumbs.map((crumb, idx) => (
                <React.Fragment key={crumb}>
                  {idx > 0 && <ChevronRight className="h-4 w-4 text-[#64748B]" />}
                  <span
                    className={
                      idx === crumbs.length - 1
                        ? 'font-bold text-[#103765]'
                        : 'font-medium text-[#64748B]'
                    }
                  >
                    {crumb}
                  </span>
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/enquiries/contact"
              className="relative rounded-lg border border-[#E2E8F0] p-2 text-[#64748B] hover:bg-[#F5F8FC]"
              title="Enquiries"
            >
              <Bell className="h-4 w-4" />
            </Link>
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold text-[#103765]">{user?.name}</p>
              <p className="text-[11px] text-[#64748B]">{user?.email}</p>
            </div>
            <Link
              to="/admin/settings"
              className="rounded-full transition-transform hover:scale-105"
              title="Admin Settings"
            >
              <UserAvatar user={user} size="md" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
