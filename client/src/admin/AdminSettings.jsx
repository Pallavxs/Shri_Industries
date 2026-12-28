import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Save, Lock, ShieldCheck, LogOut, Eye, EyeOff, Bell } from 'lucide-react';
import { authService } from '../services/authService';
import { userService } from '../services/userService';
import { setUser, logoutUser } from '../redux/slices/authSlice';
import PasswordStrengthBar from '../components/common/PasswordStrengthBar';
import ProfilePictureManager from '../components/profile/ProfilePictureManager';

export default function AdminSettings() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [prefs, setPrefs] = useState({
    enquiryUpdates: user?.notificationPreferences?.enquiryUpdates ?? true,
    businessUpdates: user?.notificationPreferences?.businessUpdates ?? false,
  });
  const [savingPrefs, setSavingPrefs] = useState(false);

  useEffect(() => {
    let cancelled = false;
    userService
      .getMyProfile()
      .then(({ data }) => {
        if (!cancelled && data?.user) {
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
      if (user.notificationPreferences) {
        setPrefs({
          enquiryUpdates: user.notificationPreferences.enquiryUpdates ?? true,
          businessUpdates: user.notificationPreferences.businessUpdates ?? false,
        });
      }
    }
  }, [user]);

  const hasProfileChanges =
    name.trim() !== (user?.name || '').trim() || phone.trim() !== (user?.phone || '').trim();

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');

    if (name.trim().length < 2) {
      setProfileError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(phone.trim())) {
      setProfileError('Please enter a valid phone number.');
      return;
    }

    setSavingProfile(true);
    try {
      const { data } = await userService.updateMyProfile({
        name: name.trim(),
        phone: phone.trim(),
      });
      dispatch(setUser(data.user));
      toast.success(data.message || 'Admin profile updated.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update profile.';
      setProfileError(msg);
      toast.error(msg);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirm password do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      const { data } = await authService.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      toast.success(data.message || 'Password updated.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update password.';
      setPasswordError(msg);
      toast.error(msg);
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

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#103765]">Admin Settings</h2>
          <p className="text-sm text-[#64748B]">
            Manage your administrator profile picture, personal information, password, and security.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column: Administrator Profile & Account Info */}
        <div className="space-y-6">
          <div className="card-surface p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-heading text-lg font-extrabold text-[#103765]">{user?.name}</p>
                <p className="text-xs text-[#64748B]">{user?.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#ECFEFF] px-2.5 py-0.5 text-[11px] font-bold text-[#087FC1]">
                  Administrator
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    user?.isActive !== false
                      ? 'bg-[#ECFDF5] text-[#43B76A]'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {user?.isActive !== false ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            {/* Shared Profile Picture Manager */}
            <ProfilePictureManager user={user} />

            {/* Personal Information Form */}
            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              {profileError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  {profileError}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#64748B]">
                  Email Address (Read-only)
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="input-field bg-slate-50 text-[#64748B]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-name"
                  className="mb-1 block text-xs font-semibold uppercase text-[#64748B]"
                >
                  Full Name
                </label>
                <input
                  id="admin-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-phone"
                  className="mb-1 block text-xs font-semibold uppercase text-[#64748B]"
                >
                  Phone Number
                </label>
                <input
                  id="admin-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input-field"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile || !hasProfileChanges}
                className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {savingProfile ? 'Saving...' : 'Save Admin Profile'}
              </button>
            </form>
          </div>

          {/* Account Information */}
          <div className="card-surface p-6">
            <h3 className="text-base font-bold text-[#103765]">Account Information</h3>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Role</span>
                <span className="font-semibold capitalize text-[#103765]">{user?.role}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Account Status</span>
                <span className="font-semibold text-[#43B76A]">
                  {user?.isActive !== false ? 'Active' : 'Inactive'}
                </span>
              </div>
              {user?.createdAt && (
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Member Since</span>
                  <span className="font-semibold text-[#103765]">
                    {new Date(user.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Notification Preferences (Persisted in MongoDB) */}
          <div className="card-surface p-6">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#087FC1]" />
              <h3 className="text-base font-bold text-[#103765]">Notification Preferences</h3>
            </div>
            <form onSubmit={handleSavePreferences} className="mt-4 space-y-3">
              <label className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] p-3">
                <input
                  type="checkbox"
                  checked={prefs.enquiryUpdates}
                  onChange={(e) => setPrefs({ ...prefs, enquiryUpdates: e.target.checked })}
                  className="mt-0.5"
                />
                <div>
                  <p className="text-xs font-bold text-[#103765]">Enquiry Notifications</p>
                  <p className="text-[11px] text-[#64748B]">
                    Receive email alerts for incoming customer and distributor enquiries.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] p-3">
                <input
                  type="checkbox"
                  checked={prefs.businessUpdates}
                  onChange={(e) => setPrefs({ ...prefs, businessUpdates: e.target.checked })}
                  className="mt-0.5"
                />
                <div>
                  <p className="text-xs font-bold text-[#103765]">Account Activity Updates</p>
                  <p className="text-[11px] text-[#64748B]">
                    Notifications about administrative account updates and summaries.
                  </p>
                </div>
              </label>

              <button
                type="submit"
                disabled={savingPrefs}
                className="btn-outline w-full py-2 text-xs"
              >
                <Save className="h-3.5 w-3.5" />
                {savingPrefs ? 'Saving...' : 'Save Preferences'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Change Password & Account Security */}
        <div className="space-y-6">
          <div className="card-surface p-6">
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-[#087FC1]" />
              <h3 className="text-base font-bold text-[#103765]">Change Password</h3>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              Minimum 8 characters with uppercase, lowercase, and a number or symbol recommended.
            </p>

            <form onSubmit={handlePasswordChange} className="mt-5 space-y-4">
              {passwordError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  {passwordError}
                </div>
              )}

              <div>
                <label
                  htmlFor="current-password"
                  className="mb-1 block text-xs font-semibold uppercase text-[#64748B]"
                >
                  Current Password
                </label>
                <div className="relative">
                  <input
                    id="current-password"
                    type={showCurrent ? 'text' : 'password'}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="input-field pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((p) => !p)}
                    aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#103765]"
                  >
                    {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="new-password"
                  className="mb-1 block text-xs font-semibold uppercase text-[#64748B]"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={showNew ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="input-field pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((p) => !p)}
                    aria-label={showNew ? 'Hide new password' : 'Show new password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#103765]"
                  >
                    {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <PasswordStrengthBar password={newPassword} />
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="mb-1 block text-xs font-semibold uppercase text-[#64748B]"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    id="confirm-password"
                    type={showConfirm ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="input-field pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((p) => !p)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#103765]"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={savingPassword} className="btn-primary w-full">
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>

          <div className="card-surface p-6">
            <div className="flex items-center gap-2 text-base font-bold text-[#103765]">
              <ShieldCheck className="h-5 w-5 text-[#43B76A]" />
              Account Security
            </div>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Authentication</span>
                <span className="font-semibold text-[#103765]">HTTP-only JWT Cookie</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Role</span>
                <span className="font-semibold capitalize text-[#103765]">{user?.role}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Access Control</span>
                <span className="font-semibold text-[#43B76A]">RBAC Enforced</span>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#16B9D1]/30 bg-[#ECFEFF] p-4 text-xs text-[#172B3A]">
              <p className="font-bold text-[#103765]">Protected Administrator Session</p>
              <p className="mt-1 text-[#64748B]">
                Administrator routes are verified on the server using signed HTTP-only JWT cookies
                and strict role-based authorization middleware.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
