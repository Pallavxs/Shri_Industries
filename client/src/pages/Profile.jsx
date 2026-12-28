import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import {
  LayoutDashboard,
  User,
  MessageSquare,
  ShieldCheck,
  Bell,
  HelpCircle,
  LogOut,
  Save,
  Lock,
  Search,
  Eye,
  X,
  Clock,
  AlertTriangle,
  ArrowRight,
  Phone,
  Mail,
} from 'lucide-react';
import { authService } from '../services/authService';
import { userService } from '../services/userService';
import { setUser, logoutUser } from '../redux/slices/authSlice';
import PasswordStrengthBar from '../components/common/PasswordStrengthBar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import ProfilePictureManager from '../components/profile/ProfilePictureManager';
import usePageTitle from '../hooks/usePageTitle';

const statusBadgeClass = (status) => {
  switch (status) {
    case 'Completed':
      return 'bg-emerald-50 text-emerald-700';
    case 'In Progress':
      return 'bg-blue-50 text-[#087FC1]';
    case 'Contacted':
      return 'bg-amber-50 text-amber-700';
    default:
      return 'bg-slate-100 text-[#103765]';
  }
};

export default function Profile() {
  usePageTitle('My Account', 'Manage your Shri Industries profile, enquiries, and security.');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const mountUserRef = useRef(user);
  const latestUserRef = useRef(user);
  latestUserRef.current = user;
  const content = useSelector((state) => state.content.data);
  const contactInfo = content?.contact || {};
  const isAdmin = user?.role === 'admin';

  const navItems = useMemo(() => {
    const base = [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'personal', label: 'Personal Information', icon: User },
    ];
    if (!isAdmin) {
      base.push({ id: 'enquiries', label: 'My Enquiries', icon: MessageSquare });
    }
    base.push({ id: 'security', label: 'Security & Privacy', icon: ShieldCheck });
    if (!isAdmin) {
      base.push({ id: 'notifications', label: 'Notifications', icon: Bell });
    }
    base.push({ id: 'support', label: 'Help & Support', icon: HelpCircle });
    return base;
  }, [isAdmin]);

  const [activeTab, setActiveTab] = useState('overview');

  // Profile form state
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [businessName, setBusinessName] = useState(user?.businessName || '');
  const [businessAddress, setBusinessAddress] = useState(user?.businessAddress || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Activity state
  const [activities, setActivities] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(false);

  // Enquiries state (customers)
  const [enquiries, setEnquiries] = useState([]);
  const [enquiryPagination, setEnquiryPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [enquiriesError, setEnquiriesError] = useState('');
  const [enquirySearch, setEnquirySearch] = useState('');
  const [enquiryStatus, setEnquiryStatus] = useState('');
  const [enquiryPage, setEnquiryPage] = useState(1);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);

  // Security state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [deactivationReason, setDeactivationReason] = useState('');
  const [requestingDeactivation, setRequestingDeactivation] = useState(false);

  // Notification preferences
  const [prefs, setPrefs] = useState({
    enquiryUpdates: user?.notificationPreferences?.enquiryUpdates ?? true,
    productAnnouncements: user?.notificationPreferences?.productAnnouncements ?? false,
    newsletter: user?.notificationPreferences?.newsletter ?? false,
    businessUpdates: user?.notificationPreferences?.businessUpdates ?? false,
  });
  const [savingPrefs, setSavingPrefs] = useState(false);

  useEffect(() => {
    let cancelled = false;
    userService
      .getMyProfile()
      .then(({ data }) => {
        if (!cancelled && data?.user && latestUserRef.current === mountUserRef.current) {
          dispatch(setUser(data.user));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setBusinessName(user.businessName || '');
      setBusinessAddress(user.businessAddress || '');
      if (user.notificationPreferences) {
        setPrefs({
          enquiryUpdates: user.notificationPreferences.enquiryUpdates ?? true,
          productAnnouncements: user.notificationPreferences.productAnnouncements ?? false,
          newsletter: user.notificationPreferences.newsletter ?? false,
          businessUpdates: user.notificationPreferences.businessUpdates ?? false,
        });
      }
    }
  }, [user]);

  const loadActivity = useCallback(async () => {
    setLoadingActivity(true);
    try {
      const { data } = await userService.getMyActivity();
      setActivities(data.activities || []);
    } catch {
      setActivities([]);
    } finally {
      setLoadingActivity(false);
    }
  }, []);

  const loadEnquiries = useCallback(async () => {
    if (isAdmin) return;
    setLoadingEnquiries(true);
    setEnquiriesError('');
    try {
      const { data } = await userService.getMyEnquiries({
        search: enquirySearch,
        status: enquiryStatus,
        page: enquiryPage,
        limit: 8,
      });
      setEnquiries(data.enquiries || []);
      setEnquiryPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch (err) {
      setEnquiriesError(err.response?.data?.message || 'Unable to load your enquiries.');
    } finally {
      setLoadingEnquiries(false);
    }
  }, [isAdmin, enquirySearch, enquiryStatus, enquiryPage]);

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  useEffect(() => {
    if (!isAdmin) {
      loadEnquiries();
    }
  }, [isAdmin, loadEnquiries]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error('Full name must be at least 2 characters.');
      return;
    }
    setSavingProfile(true);
    try {
      const { data } = await userService.updateMyProfile({
        name: name.trim(),
        phone: phone.trim(),
        businessName: businessName.trim(),
        businessAddress: businessAddress.trim(),
      });
      dispatch(setUser(data.user));
      toast.success(data.message || 'Profile updated successfully.');
      loadActivity();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      const { data } = await authService.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      toast.success(data.message || 'Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      const { data } = await userService.updateMyPreferences(prefs);
      dispatch(setUser(data.user));
      toast.success(data.message || 'Notification preferences saved.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save preferences.');
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleDeactivationRequest = async (e) => {
    e.preventDefault();
    if (!window.confirm('Submit an account deactivation request to Shri Industries?')) return;
    setRequestingDeactivation(true);
    try {
      const { data } = await userService.requestDeactivation(deactivationReason);
      dispatch(setUser(data.user));
      toast.success(data.message);
      setDeactivationReason('');
      loadActivity();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to submit deactivation request.');
    } finally {
      setRequestingDeactivation(false);
    }
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F5F8FC] pb-16 pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Profile Header Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <ProfilePictureManager user={user} headerOnly />

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate font-heading text-xl font-extrabold text-[#103765] sm:text-2xl">
                    {user?.name || 'My Account'}
                  </h1>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold capitalize text-[#087FC1]">
                    {user?.role || 'customer'}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      user?.deactivationRequested
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {user?.deactivationRequested ? 'Deactivation Requested' : 'Active'}
                  </span>
                </div>
                <p className="mt-1 truncate text-sm text-[#64748B]">{user?.email}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 rounded-full bg-[#103765] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#087FC1]"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Admin Dashboard
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white px-4 py-2 text-xs font-bold text-[#D71920] transition-colors hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Section Selector */}
        <div className="mt-5 lg:hidden">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  activeTab === id
                    ? 'bg-[#103765] text-white'
                    : 'border border-slate-200 bg-white text-[#64748B]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Main 2-Column Account Portal */}
        <div className="mt-6 grid gap-6 lg:grid-cols-4">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block">
            <nav
              aria-label="Account sections"
              className="space-y-1 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-card"
            >
              {navItems.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                    activeTab === id
                      ? 'bg-[#087FC1] text-white shadow-sm'
                      : 'text-[#103765] hover:bg-[#F5F8FC]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </aside>

          {/* Main Content Area */}
          <div className="space-y-6 lg:col-span-3">
            {/* 1. OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
                    <p className="text-xs font-semibold uppercase text-[#64748B]">Account Role</p>
                    <p className="mt-1 font-heading text-lg font-extrabold capitalize text-[#103765]">
                      {user?.role || 'customer'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
                    <p className="text-xs font-semibold uppercase text-[#64748B]">Member Since</p>
                    <p className="mt-1 font-heading text-lg font-extrabold text-[#103765]">
                      {user?.createdAt
                        ? new Date(user.createdAt).toLocaleDateString('en-IN', {
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
                    <p className="text-xs font-semibold uppercase text-[#64748B]">
                      {isAdmin ? 'Admin Access' : 'Submitted Enquiries'}
                    </p>
                    <p className="mt-1 font-heading text-lg font-extrabold text-[#087FC1]">
                      {isAdmin ? 'Full Management' : enquiryPagination.total}
                    </p>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
                  <h2 className="font-heading text-base font-extrabold text-[#103765]">
                    Quick Actions
                  </h2>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('personal')}
                      className="btn-primary px-5 py-2.5 text-xs"
                    >
                      Edit Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('security')}
                      className="btn-outline px-5 py-2.5 text-xs"
                    >
                      Change Password
                    </button>
                    {!isAdmin && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('enquiries')}
                        className="btn-outline px-5 py-2.5 text-xs"
                      >
                        View My Enquiries
                      </button>
                    )}
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#103765] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#087FC1]"
                      >
                        Open Admin Dashboard
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
                  <h2 className="font-heading text-base font-extrabold text-[#103765]">
                    {isAdmin ? 'Recent Admin & Account Activity' : 'Recent Account Activity'}
                  </h2>
                  {loadingActivity ? (
                    <LoadingSpinner text="Loading activity..." />
                  ) : activities.length === 0 ? (
                    <p className="mt-3 text-sm text-[#64748B]">No recent activity recorded.</p>
                  ) : (
                    <div className="mt-4 divide-y divide-slate-100">
                      {activities.map((act) => (
                        <div key={act.id} className="flex items-start justify-between gap-4 py-3">
                          <div className="flex items-start gap-3">
                            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#087FC1]" />
                            <div>
                              <p className="text-sm font-bold text-[#103765]">{act.title}</p>
                              <p className="text-xs text-[#64748B]">{act.description}</p>
                            </div>
                          </div>
                          <span className="shrink-0 text-xs text-[#64748B]">
                            {new Date(act.date).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. PERSONAL INFORMATION */}
            {activeTab === 'personal' && (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
                <h2 className="font-heading text-lg font-extrabold text-[#103765]">
                  Personal Information
                </h2>
                <p className="mt-1 text-xs text-[#64748B]">
                  Update your contact details, optional business information, and profile photo.
                </p>

                {/* Profile Picture Upload, Crop & Remove */}
                <div className="mt-5">
                  <ProfilePictureManager user={user} />
                </div>

                <form onSubmit={handleProfileUpdate} className="mt-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#103765]">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#103765]">
                        Email Address (Read-only)
                      </label>
                      <input
                        type="email"
                        disabled
                        value={user?.email || ''}
                        className="input-field bg-slate-50 text-[#64748B]"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#103765]">
                        Phone Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#103765]">
                        Business Name (Optional)
                      </label>
                      <input
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="e.g. Sharma General Store"
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#103765]">
                      Business Address (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={businessAddress}
                      onChange={(e) => setBusinessAddress(e.target.value)}
                      placeholder="Shop / warehouse address"
                      className="input-field"
                    />
                  </div>

                  <button type="submit" disabled={savingProfile} className="btn-primary px-6 py-2.5">
                    <Save className="h-4 w-4" />
                    {savingProfile ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              </div>
            )}

            {/* 3. MY ENQUIRIES (Customers only) */}
            {activeTab === 'enquiries' && !isAdmin && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
                  <h2 className="font-heading text-lg font-extrabold text-[#103765]">
                    My Enquiries
                  </h2>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Track contact and distributor enquiries submitted with {user?.email}.
                  </p>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                      <input
                        type="search"
                        value={enquirySearch}
                        onChange={(e) => {
                          setEnquirySearch(e.target.value);
                          setEnquiryPage(1);
                        }}
                        placeholder="Search by subject, business, or message..."
                        className="input-field pl-10"
                      />
                    </div>
                    <select
                      aria-label="Filter enquiries by status"
                      value={enquiryStatus}
                      onChange={(e) => {
                        setEnquiryStatus(e.target.value);
                        setEnquiryPage(1);
                      }}
                      className="input-field sm:w-44"
                    >
                      <option value="">All Statuses</option>
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  <div className="mt-5">
                    {loadingEnquiries ? (
                      <LoadingSpinner text="Loading your enquiries..." />
                    ) : enquiriesError ? (
                      <ErrorState message={enquiriesError} onRetry={loadEnquiries} />
                    ) : enquiries.length === 0 ? (
                      <EmptyState
                        title="No enquiries found"
                        description="Any product, contact, or distributor enquiries you submit will appear here."
                        actionLabel="Send an Enquiry"
                        actionTo="/contact"
                      />
                    ) : (
                      <div className="space-y-3">
                        {enquiries.map((enq) => (
                          <div
                            key={`${enq.typeKey}-${enq._id}`}
                            className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-[#103765]">
                                  {enq.referenceId}
                                </span>
                                <span className="text-xs font-semibold text-[#087FC1]">
                                  {enq.type}
                                </span>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeClass(
                                    enq.status
                                  )}`}
                                >
                                  {enq.status}
                                </span>
                              </div>
                              <p className="mt-1.5 truncate font-heading text-sm font-extrabold text-[#103765]">
                                {enq.title}
                              </p>
                              <p className="mt-0.5 text-xs text-[#64748B]">
                                Submitted: {new Date(enq.createdAt).toLocaleDateString('en-IN')} •
                                Updated: {new Date(enq.updatedAt).toLocaleDateString('en-IN')}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedEnquiry(enq)}
                              className="btn-outline shrink-0 px-4 py-2 text-xs"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              View Details
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {enquiryPagination.pages > 1 && (
                    <div className="mt-4 flex items-center justify-between text-xs text-[#64748B]">
                      <span>
                        Page {enquiryPagination.page} of {enquiryPagination.pages}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={enquiryPage <= 1}
                          onClick={() => setEnquiryPage((p) => p - 1)}
                          className="btn-outline px-3 py-1.5 text-xs disabled:opacity-40"
                        >
                          Previous
                        </button>
                        <button
                          type="button"
                          disabled={enquiryPage >= enquiryPagination.pages}
                          onClick={() => setEnquiryPage((p) => p + 1)}
                          className="btn-outline px-3 py-1.5 text-xs disabled:opacity-40"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 4. SECURITY & PRIVACY */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-[#D71920]" />
                    <h2 className="font-heading text-lg font-extrabold text-[#103765]">
                      Change Password
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Your session is protected using HTTP-only JWT cookies.
                  </p>

                  <form onSubmit={handlePasswordChange} className="mt-4 max-w-md space-y-4">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#103765]">
                        Current Password
                      </label>
                      <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#103765]">
                        New Password
                      </label>
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="input-field"
                      />
                      <PasswordStrengthBar password={newPassword} />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#103765]">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="input-field"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingPassword}
                      className="btn-primary px-6 py-2.5"
                    >
                      {savingPassword ? 'Updating...' : 'Update Password'}
                    </button>
                  </form>
                </div>

                {!isAdmin && (
                  <div className="rounded-2xl border border-red-200/80 bg-white p-6 shadow-card">
                    <div className="flex items-center gap-2 text-[#D71920]">
                      <AlertTriangle className="h-4 w-4" />
                      <h3 className="font-heading text-base font-extrabold">
                        Account Deactivation Request
                      </h3>
                    </div>
                    {user?.deactivationRequested ? (
                      <p className="mt-2 text-sm text-amber-700">
                        You have already submitted a deactivation request on{' '}
                        {user.deactivationRequestedAt
                          ? new Date(user.deactivationRequestedAt).toLocaleDateString('en-IN')
                          : 'file'}
                        . Our team will process it shortly.
                      </p>
                    ) : (
                      <form onSubmit={handleDeactivationRequest} className="mt-3 space-y-3">
                        <p className="text-xs text-[#64748B]">
                          Need to close your account? Submit a deactivation request for
                          administrator review.
                        </p>
                        <textarea
                          rows={2}
                          value={deactivationReason}
                          onChange={(e) => setDeactivationReason(e.target.value)}
                          placeholder="Optional reason for deactivation..."
                          className="input-field"
                        />
                        <button
                          type="submit"
                          disabled={requestingDeactivation}
                          className="rounded-full border border-red-300 px-5 py-2 text-xs font-bold text-[#D71920] hover:bg-red-50"
                        >
                          {requestingDeactivation
                            ? 'Submitting...'
                            : 'Request Account Deactivation'}
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 5. NOTIFICATIONS (Customers only) */}
            {activeTab === 'notifications' && !isAdmin && (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
                <h2 className="font-heading text-lg font-extrabold text-[#103765]">
                  Notification Preferences
                </h2>
                <p className="mt-1 text-xs text-[#64748B]">
                  Control transactional updates separately from marketing communications.
                </p>

                <form onSubmit={handleSavePreferences} className="mt-5 space-y-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#087FC1]">
                      Transactional Notifications
                    </p>
                    <label className="mt-2 flex items-start gap-3 rounded-xl border border-slate-200 p-4">
                      <input
                        type="checkbox"
                        checked={prefs.enquiryUpdates}
                        onChange={(e) =>
                          setPrefs({ ...prefs, enquiryUpdates: e.target.checked })
                        }
                        className="mt-1"
                      />
                      <div>
                        <p className="text-sm font-bold text-[#103765]">Enquiry Status Updates</p>
                        <p className="text-xs text-[#64748B]">
                          Receive updates when Shri Industries reviews or responds to your
                          enquiries.
                        </p>
                      </div>
                    </label>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#087FC1]">
                      Marketing Communications
                    </p>
                    <div className="mt-2 space-y-3">
                      {[
                        [
                          'productAnnouncements',
                          'Product Announcements',
                          'New detergent formulations, pack sizes, and seasonal launches.',
                        ],
                        [
                          'newsletter',
                          'Newsletter Subscription',
                          'Company updates and product news synced with our newsletter list.',
                        ],
                        [
                          'businessUpdates',
                          'Business & Distribution Updates',
                          'Dealer opportunities and trade announcements.',
                        ],
                      ].map(([key, title, desc]) => (
                        <label
                          key={key}
                          className="flex items-start gap-3 rounded-xl border border-slate-200 p-4"
                        >
                          <input
                            type="checkbox"
                            checked={prefs[key]}
                            onChange={(e) => setPrefs({ ...prefs, [key]: e.target.checked })}
                            className="mt-1"
                          />
                          <div>
                            <p className="text-sm font-bold text-[#103765]">{title}</p>
                            <p className="text-xs text-[#64748B]">{desc}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <button type="submit" disabled={savingPrefs} className="btn-primary px-6 py-2.5">
                    <Save className="h-4 w-4" />
                    {savingPrefs ? 'Saving...' : 'Save Preferences'}
                  </button>
                </form>
              </div>
            )}

            {/* 6. HELP & SUPPORT */}
            {activeTab === 'support' && (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
                <h2 className="font-heading text-lg font-extrabold text-[#103765]">
                  Help &amp; Support
                </h2>
                <p className="mt-1 text-xs text-[#64748B]">
                  Need assistance with an order, enquiry, or distributor application?
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-[#F5F8FC] p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#103765]">
                      <Phone className="h-4 w-4 text-[#087FC1]" />
                      <span>Trade Support</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#17243A]">
                      {contactInfo.phone || '+91 98765 43210'}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {contactInfo.businessHours || 'Mon - Sat: 9:00 AM - 6:00 PM'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-[#F5F8FC] p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#103765]">
                      <Mail className="h-4 w-4 text-[#D71920]" />
                      <span>Email Support</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#17243A]">
                      {contactInfo.email || 'info@shriindustries.com'}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link to="/contact" className="btn-primary px-5 py-2.5 text-xs">
                    Contact Us
                  </Link>
                  <Link to="/become-a-distributor" className="btn-outline px-5 py-2.5 text-xs">
                    Distributor Enquiry
                  </Link>
                  <Link to="/#faq" className="btn-outline px-5 py-2.5 text-xs">
                    View FAQs
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Enquiry Details Modal */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#103765]/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold text-[#087FC1]">
                  {selectedEnquiry.referenceId} • {selectedEnquiry.type}
                </span>
                <h3 className="font-heading text-lg font-extrabold text-[#103765]">
                  {selectedEnquiry.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                aria-label="Close enquiry details"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Status</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusBadgeClass(
                    selectedEnquiry.status
                  )}`}
                >
                  {selectedEnquiry.status}
                </span>
              </div>
              {selectedEnquiry.productName && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#64748B]">Product / Business Type</span>
                  <span className="font-semibold text-[#103765]">
                    {selectedEnquiry.productName}
                  </span>
                </div>
              )}
              <div>
                <span className="text-xs font-bold uppercase text-[#64748B]">Message</span>
                <p className="mt-1 whitespace-pre-line rounded-xl bg-[#F5F8FC] p-3 text-xs leading-relaxed text-[#17243A]">
                  {selectedEnquiry.message}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
